export type LedgerExpense = {
  id: string;
  amountCents: number;
  currency: string;
  paidById: string;
  splits: { memberId: string; shareCents: number }[];
};

export type LedgerSettlement = {
  id: string;
  amountCents: number;
  currency: string;
  fromId: string;
  toId: string;
};

export type PairBalance = {
  fromId: string;
  toId: string;
  /** Amount fromId owes toId, in display currency minor units */
  amountCents: number;
};

export type MemberNet = {
  memberId: string;
  /** Positive = others owe this member; negative = this member owes others */
  netCents: number;
};

function pairKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

/**
 * Build simplified pairwise balances in a single display currency.
 * convert(amountCents, currency) must return minor units in the display currency.
 */
export function computeBalances(
  expenses: LedgerExpense[],
  settlements: LedgerSettlement[],
  convert: (amountCents: number, currency: string) => number,
): { nets: MemberNet[]; pairs: PairBalance[] } {
  // signed[a|b]: if a < b lexicographically, positive means a is owed by b
  // i.e. balance of the lower-id member relative to the higher-id member.
  const signed = new Map<string, number>();

  const adjust = (debtorId: string, creditorId: string, amount: number) => {
    if (debtorId === creditorId || amount === 0) return;
    const key = pairKey(debtorId, creditorId);
    const current = signed.get(key) ?? 0;
    // Store from the perspective of the lexicographically smaller id:
    // positive => smaller id is owed by larger id (larger owes smaller)
    // negative => smaller id owes larger id
    if (debtorId < creditorId) {
      // debtor (smaller) owes creditor (larger) => smaller's balance decreases
      signed.set(key, current - amount);
    } else {
      // debtor (larger) owes creditor (smaller) => smaller is owed more
      signed.set(key, current + amount);
    }
  };

  for (const expense of expenses) {
    const paidBy = expense.paidById;
    for (const split of expense.splits) {
      const share = convert(split.shareCents, expense.currency);
      adjust(split.memberId, paidBy, share);
    }
  }

  for (const settlement of settlements) {
    // from paid to => reduces what from owes to
    const amount = convert(settlement.amountCents, settlement.currency);
    adjust(settlement.toId, settlement.fromId, amount);
  }

  const netsMap = new Map<string, number>();
  const bump = (id: string, delta: number) => {
    netsMap.set(id, (netsMap.get(id) ?? 0) + delta);
  };

  const pairs: PairBalance[] = [];
  for (const [key, value] of signed) {
    if (Math.abs(value) < 1) continue;
    const [a, b] = key.split("|");
    if (value > 0) {
      // b owes a
      pairs.push({ fromId: b, toId: a, amountCents: value });
      bump(a, value);
      bump(b, -value);
    } else {
      // a owes b
      pairs.push({ fromId: a, toId: b, amountCents: -value });
      bump(b, -value);
      bump(a, value);
    }
  }

  const nets: MemberNet[] = [...netsMap.entries()]
    .map(([memberId, netCents]) => ({ memberId, netCents }))
    .sort((x, y) => y.netCents - x.netCents);

  pairs.sort((x, y) => y.amountCents - x.amountCents);
  return { nets, pairs };
}

/** Split an amount into nearly equal integer shares that sum exactly. */
export function equalSplit(amountCents: number, memberIds: string[]): { memberId: string; shareCents: number }[] {
  if (memberIds.length === 0) throw new Error("At least one participant is required");
  if (amountCents <= 0) throw new Error("Amount must be positive");
  const base = Math.floor(amountCents / memberIds.length);
  let remainder = amountCents - base * memberIds.length;
  return memberIds.map((memberId) => {
    const extra = remainder > 0 ? 1 : 0;
    if (remainder > 0) remainder -= 1;
    return { memberId, shareCents: base + extra };
  });
}

import { addSettlementAction } from "@/lib/actions";
import { SUPPORTED_CURRENCIES } from "@/lib/currencies";

type Member = { id: string; name: string };

export function SettlementForm({
  tripId,
  members,
  defaultCurrency,
  currentMemberId,
}: {
  tripId: string;
  members: Member[];
  defaultCurrency: string;
  currentMemberId: string;
}) {
  const other = members.find((m) => m.id !== currentMemberId)?.id ?? members[0]?.id ?? "";

  return (
    <form action={addSettlementAction} className="panel space-y-4 p-7">
      <div>
        <h2 className="display text-2xl">Record a settlement</h2>
        <p className="mt-1 text-sm text-muted">
          Payments can happen outside the app — log them here so balances update.
        </p>
      </div>
      <input type="hidden" name="tripId" value={tripId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="field">
          <label htmlFor="fromId">Who paid</label>
          <select id="fromId" name="fromId" defaultValue={currentMemberId}>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="toId">Who received</label>
          <select id="toId" name="toId" defaultValue={other}>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="field">
          <label htmlFor="amount">Amount</label>
          <input id="amount" name="amount" inputMode="decimal" placeholder="40.00" required />
        </div>
        <div className="field">
          <label htmlFor="settle-currency">Currency</label>
          <select id="settle-currency" name="currency" defaultValue={defaultCurrency}>
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="note">Note (optional)</label>
        <input id="note" name="note" placeholder="Venmo / cash / bank transfer" maxLength={120} />
      </div>
      <button type="submit" className="btn btn-primary">
        Log settlement
      </button>
    </form>
  );
}

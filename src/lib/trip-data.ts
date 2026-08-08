import { prisma } from "./db";
import { computeBalances } from "./balances";
import { convertCents, DEFAULT_RATES_PER_USD } from "./currencies";

export async function getTripRates(tripId: string): Promise<Record<string, number>> {
  const rows = await prisma.exchangeRate.findMany({ where: { tripId } });
  const rates: Record<string, number> = { ...DEFAULT_RATES_PER_USD };
  for (const row of rows) {
    rates[row.currency] = row.rate;
  }
  rates.USD = 1;
  return rates;
}

export async function getTripBundle(tripId: string, displayCurrency?: string) {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: {
      members: { include: { user: true }, orderBy: { joinedAt: "asc" } },
      expenses: {
        include: {
          paidBy: { include: { user: true } },
          createdBy: true,
          splits: { include: { member: { include: { user: true } } } },
        },
        orderBy: { occurredAt: "desc" },
      },
      settlements: {
        include: {
          from: { include: { user: true } },
          to: { include: { user: true } },
          createdBy: true,
        },
        orderBy: { occurredAt: "desc" },
      },
      exchangeRates: true,
    },
  });

  if (!trip) return null;

  const currency = displayCurrency ?? trip.baseCurrency;
  const rates = await getTripRates(tripId);
  const convert = (amountCents: number, from: string) =>
    convertCents(amountCents, from, currency, rates);

  const { nets, pairs } = computeBalances(
    trip.expenses.map((e) => ({
      id: e.id,
      amountCents: e.amountCents,
      currency: e.currency,
      paidById: e.paidById,
      splits: e.splits.map((s) => ({ memberId: s.memberId, shareCents: s.shareCents })),
    })),
    trip.settlements.map((s) => ({
      id: s.id,
      amountCents: s.amountCents,
      currency: s.currency,
      fromId: s.fromId,
      toId: s.toId,
    })),
    convert,
  );

  const timeline = [
    ...trip.expenses.map((e) => ({
      kind: "expense" as const,
      id: e.id,
      occurredAt: e.occurredAt,
      expense: e,
    })),
    ...trip.settlements.map((s) => ({
      kind: "settlement" as const,
      id: s.id,
      occurredAt: s.occurredAt,
      settlement: s,
    })),
  ].sort((a, b) => b.occurredAt.getTime() - a.occurredAt.getTime());

  return {
    trip,
    displayCurrency: currency,
    rates,
    nets,
    pairs,
    timeline,
  };
}

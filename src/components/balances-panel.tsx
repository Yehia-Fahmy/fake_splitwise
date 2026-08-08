import Link from "next/link";
import { formatMoney } from "@/lib/currencies";
import { updateDisplayCurrencyAction } from "@/lib/actions";
import { SUPPORTED_CURRENCIES } from "@/lib/currencies";

type Member = { id: string; name: string };
type Pair = { fromId: string; toId: string; amountCents: number };
type Net = { memberId: string; netCents: number };

export function BalancesPanel({
  tripId,
  members,
  pairs,
  nets,
  displayCurrency,
  currentMemberId,
}: {
  tripId: string;
  members: Member[];
  pairs: Pair[];
  nets: Net[];
  displayCurrency: string;
  currentMemberId: string;
}) {
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? "Someone";
  const myNet = nets.find((n) => n.memberId === currentMemberId)?.netCents ?? 0;
  const involvingMe = pairs.filter(
    (p) => p.fromId === currentMemberId || p.toId === currentMemberId,
  );

  return (
    <div className="space-y-6">
      <section className="panel p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="display text-2xl">Balances</h2>
            <p className="mt-1 text-sm text-muted">See who owes whom, converted to your view currency.</p>
          </div>
          <form action={updateDisplayCurrencyAction} className="flex items-end gap-2">
            <input type="hidden" name="tripId" value={tripId} />
            <div className="field">
              <label htmlFor="view-currency">View in</label>
              <select id="view-currency" name="currency" defaultValue={displayCurrency}>
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-secondary">
              Update
            </button>
          </form>
        </div>

        <div className="mt-6 rounded-2xl bg-sand/60 px-5 py-4">
          <p className="text-sm font-semibold text-muted">Your position</p>
          <p className="display mt-1 text-3xl text-sea-deep">
            {myNet === 0
              ? "Settled up"
              : myNet > 0
                ? `You are owed ${formatMoney(myNet, displayCurrency)}`
                : `You owe ${formatMoney(-myNet, displayCurrency)}`}
          </p>
        </div>
      </section>

      <section className="panel p-7">
        <h3 className="display text-xl">Who owes whom</h3>
        {pairs.length === 0 ? (
          <p className="mt-4 text-sm text-muted">Everyone is even — nice work.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {pairs.map((pair) => (
              <li
                key={`${pair.fromId}-${pair.toId}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/60 px-4 py-3"
              >
                <p>
                  <strong>{nameOf(pair.fromId)}</strong> owes <strong>{nameOf(pair.toId)}</strong>
                </p>
                <span className="chip">{formatMoney(pair.amountCents, displayCurrency)}</span>
              </li>
            ))}
          </ul>
        )}
        {involvingMe.length > 0 ? (
          <p className="mt-4 text-sm text-muted">
            Ready to clear a balance?{" "}
            <Link href={`/trips/${tripId}?tab=settle&currency=${displayCurrency}`} className="text-sea underline">
              Record a settlement
            </Link>
            .
          </p>
        ) : null}
      </section>

      <section className="panel p-7">
        <h3 className="display text-xl">Net by person</h3>
        <ul className="mt-4 space-y-2">
          {members.map((member) => {
            const net = nets.find((n) => n.memberId === member.id)?.netCents ?? 0;
            return (
              <li
                key={member.id}
                className="flex items-center justify-between rounded-xl px-2 py-2 text-sm"
              >
                <span>{member.name}</span>
                <span className={net >= 0 ? "text-sea-deep font-semibold" : "text-coral font-semibold"}>
                  {net === 0
                    ? formatMoney(0, displayCurrency)
                    : net > 0
                      ? `+${formatMoney(net, displayCurrency)}`
                      : `-${formatMoney(-net, displayCurrency)}`}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

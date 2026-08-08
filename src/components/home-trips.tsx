import Link from "next/link";
import { createTripAction, joinTripAction } from "@/lib/actions";
import { SUPPORTED_CURRENCIES } from "@/lib/currencies";

type TripCard = {
  id: string;
  name: string;
  joinCode: string;
  baseCurrency: string;
  memberCount: number;
};

export function HomeTrips({ trips }: { trips: TripCard[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="panel p-5 sm:p-7 fade-up">
        <h2 className="display mb-2 text-3xl">Your trips</h2>
        <p className="mb-6 text-muted">
          Open a trip to add expenses, settle up, and share the invite link.
        </p>
        {trips.length === 0 ? (
          <p className="rounded-2xl bg-sand/50 px-4 py-6 text-sm text-muted">
            No trips yet. Create one or join with a link or code.
          </p>
        ) : (
          <ul className="space-y-3">
            {trips.map((trip) => (
              <li key={trip.id}>
                <Link
                  href={`/trips/${trip.id}`}
                  className="block rounded-2xl border border-line bg-white/70 px-4 py-4 transition hover:-translate-y-0.5 hover:border-sea/30 active:bg-white"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="display text-xl">{trip.name}</h3>
                      <p className="mt-1 text-sm text-muted">
                        {trip.memberCount} people · base {trip.baseCurrency}
                      </p>
                    </div>
                    <span className="chip shrink-0">Code {trip.joinCode}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="space-y-6">
        <section className="panel p-5 sm:p-7 fade-up-delay">
          <h2 className="display mb-4 text-2xl">Start a trip</h2>
          <form action={createTripAction} className="space-y-4">
            <div className="field">
              <label htmlFor="trip-name">Trip name</label>
              <input id="trip-name" name="name" placeholder="Lisbon long weekend" required maxLength={80} />
            </div>
            <div className="field">
              <label htmlFor="baseCurrency">Base currency</label>
              <select id="baseCurrency" name="baseCurrency" defaultValue="USD">
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary w-full min-h-12">
              Create trip
            </button>
          </form>
        </section>

        <section className="panel p-5 sm:p-7 fade-up-delay-2">
          <h2 className="display mb-4 text-2xl">Join a trip</h2>
          <p className="mb-4 text-sm text-muted">
            Have a link like <span className="font-semibold text-ink">/join/AB12CD</span>? Open it
            directly, or type the code here.
          </p>
          <form action={joinTripAction} className="space-y-4">
            <div className="field">
              <label htmlFor="joinCode">Join code</label>
              <input
                id="joinCode"
                name="joinCode"
                placeholder="AB12CD"
                required
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                className="uppercase tracking-[0.2em]"
              />
            </div>
            <button type="submit" className="btn btn-secondary w-full min-h-12">
              Join trip
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

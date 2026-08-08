import { updateRatesAction } from "@/lib/actions";
import { SUPPORTED_CURRENCIES } from "@/lib/currencies";

export function RatesForm({
  tripId,
  rates,
}: {
  tripId: string;
  rates: Record<string, number>;
}) {
  return (
    <form action={updateRatesAction} className="panel space-y-4 p-7">
      <div>
        <h2 className="display text-2xl">Exchange rates</h2>
        <p className="mt-1 text-sm text-muted">
          Rates are units of each currency per 1 USD. Expenses keep their original currency; balances
          convert using these rates.
        </p>
      </div>
      <input type="hidden" name="tripId" value={tripId} />
      <div className="grid gap-3 sm:grid-cols-2">
        {SUPPORTED_CURRENCIES.map((c) => (
          <div key={c.code} className="field">
            <label htmlFor={`rate_${c.code}`}>
              {c.code} <span className="font-normal">({c.name})</span>
            </label>
            <input
              id={`rate_${c.code}`}
              name={`rate_${c.code}`}
              type="number"
              step="any"
              min="0.0001"
              defaultValue={rates[c.code] ?? 1}
              disabled={c.code === "USD"}
            />
          </div>
        ))}
      </div>
      <button type="submit" className="btn btn-primary">
        Save rates
      </button>
    </form>
  );
}

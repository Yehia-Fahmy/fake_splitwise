import { addExpenseAction } from "@/lib/actions";
import { SUPPORTED_CURRENCIES } from "@/lib/currencies";

type Member = { id: string; name: string };

export function ExpenseForm({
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
  return (
    <form action={addExpenseAction} className="panel space-y-4 p-7">
      <div>
        <h2 className="display text-2xl">Add an expense</h2>
        <p className="mt-1 text-sm text-muted">
          Log what was paid, who paid, and who should split it.
        </p>
      </div>
      <input type="hidden" name="tripId" value={tripId} />
      <div className="field">
        <label htmlFor="description">Description</label>
        <input id="description" name="description" placeholder="Dinner at Alfama" required maxLength={120} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="field">
          <label htmlFor="amount">Amount</label>
          <input id="amount" name="amount" inputMode="decimal" placeholder="84.50" required />
        </div>
        <div className="field">
          <label htmlFor="currency">Currency</label>
          <select id="currency" name="currency" defaultValue={defaultCurrency}>
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="paidById">Paid by</label>
        <select id="paidById" name="paidById" defaultValue={currentMemberId}>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-muted">Split equally between</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {members.map((m) => (
            <label
              key={m.id}
              className="flex items-center gap-2 rounded-xl border border-line bg-white/60 px-3 py-2"
            >
              <input type="checkbox" name="participantIds" value={m.id} defaultChecked />
              <span>{m.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" className="btn btn-primary">
        Save expense
      </button>
    </form>
  );
}

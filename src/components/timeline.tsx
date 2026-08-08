import { format } from "date-fns";
import { formatMoney } from "@/lib/currencies";

type MemberUser = { user: { name: string } };

type ExpenseItem = {
  kind: "expense";
  id: string;
  occurredAt: Date;
  expense: {
    description: string;
    amountCents: number;
    currency: string;
    paidBy: MemberUser;
    splits: { member: MemberUser; shareCents: number }[];
  };
};

type SettlementItem = {
  kind: "settlement";
  id: string;
  occurredAt: Date;
  settlement: {
    amountCents: number;
    currency: string;
    note: string | null;
    from: MemberUser;
    to: MemberUser;
  };
};

export function Timeline({ items }: { items: Array<ExpenseItem | SettlementItem> }) {
  if (items.length === 0) {
    return (
      <div className="panel p-8 text-center">
        <h2 className="display text-2xl">Trip timeline</h2>
        <p className="mt-2 text-muted">Expenses and settlements will show up here as they happen.</p>
      </div>
    );
  }

  return (
    <section className="panel p-7">
      <h2 className="display text-2xl">Trip timeline</h2>
      <p className="mt-1 text-sm text-muted">Every expense and settlement, newest first.</p>
      <ol className="relative mt-8 space-y-5 border-l border-line pl-6">
        {items.map((item, index) => (
          <li
            key={`${item.kind}-${item.id}`}
            className="timeline-item relative"
            style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
          >
            <span
              className="absolute -left-[1.9rem] top-2 h-3 w-3 rounded-full border-2 border-white"
              style={{ background: item.kind === "expense" ? "var(--sea)" : "var(--coral)" }}
            />
            <div className="rounded-2xl border border-line bg-white/65 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="chip">{item.kind === "expense" ? "Expense" : "Settlement"}</span>
                <time className="text-xs text-muted">
                  {format(item.occurredAt, "MMM d, yyyy · h:mm a")}
                </time>
              </div>
              {item.kind === "expense" ? (
                <>
                  <h3 className="display mt-2 text-xl">{item.expense.description}</h3>
                  <p className="mt-1 text-sm text-muted">
                    {item.expense.paidBy.user.name} paid{" "}
                    <strong className="text-ink">
                      {formatMoney(item.expense.amountCents, item.expense.currency)}
                    </strong>{" "}
                    · split with{" "}
                    {item.expense.splits.map((s) => s.member.user.name).join(", ")}
                  </p>
                </>
              ) : (
                <>
                  <h3 className="display mt-2 text-xl">
                    {item.settlement.from.user.name} paid {item.settlement.to.user.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    <strong className="text-ink">
                      {formatMoney(item.settlement.amountCents, item.settlement.currency)}
                    </strong>
                    {item.settlement.note ? ` · ${item.settlement.note}` : " · settlement"}
                  </p>
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

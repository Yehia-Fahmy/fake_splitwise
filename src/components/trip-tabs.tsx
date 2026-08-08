import Link from "next/link";

const TABS = [
  { id: "timeline", label: "Timeline" },
  { id: "balances", label: "Balances" },
  { id: "add", label: "Add expense" },
  { id: "settle", label: "Settle up" },
  { id: "rates", label: "Rates" },
] as const;

export function TripTabs({
  tripId,
  active,
  currency,
}: {
  tripId: string;
  active: string;
  currency: string;
}) {
  return (
    <nav className="flex flex-wrap gap-2">
      {TABS.map((tab) => (
        <Link
          key={tab.id}
          href={`/trips/${tripId}?tab=${tab.id}&currency=${currency}`}
          className="tab"
          data-active={active === tab.id}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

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
    <nav className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {TABS.map((tab) => (
        <Link
          key={tab.id}
          href={`/trips/${tripId}?tab=${tab.id}&currency=${currency}`}
          className="tab shrink-0 whitespace-nowrap"
          data-active={active === tab.id}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

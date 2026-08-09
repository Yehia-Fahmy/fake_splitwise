import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BalancesPanel } from "@/components/balances-panel";
import { ExpenseForm } from "@/components/expense-form";
import { RatesForm } from "@/components/rates-form";
import { SettlementForm } from "@/components/settlement-form";
import { ShareInvite } from "@/components/share-invite";
import { SiteHeader } from "@/components/site-header";
import { Timeline } from "@/components/timeline";
import { TripTabs } from "@/components/trip-tabs";
import { getCurrentUser } from "@/lib/session";
import { getTripBundle } from "@/lib/trip-data";

type Props = {
  params: Promise<{ tripId: string }>;
  searchParams: Promise<{ tab?: string; currency?: string }>;
};

export default async function TripPage({ params, searchParams }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/");

  const { tripId } = await params;
  const query = await searchParams;
  const tab = query.tab ?? "timeline";
  const bundle = await getTripBundle(tripId, query.currency);

  if (!bundle) notFound();

  const me = bundle.trip.members.find((m) => m.userId === user.id);
  if (!me) redirect("/");

  const members = bundle.trip.members.map((m) => ({
    id: m.id,
    name: m.user.name,
  }));

  return (
    <main>
      <SiteHeader userName={user.name} />
      <section className="shell pb-16 pt-2">
        <div className="mb-6 fade-up">
          <Link href="/" className="text-sm font-semibold text-muted hover:text-ink">
            ← All trips
          </Link>
          <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="display text-4xl sm:text-5xl">{bundle.trip.name}</h1>
              <p className="mt-2 text-muted">
                {members.length} people · base {bundle.trip.baseCurrency}
              </p>
            </div>
            <ShareInvite
              tripName={bundle.trip.name}
              joinCode={bundle.trip.joinCode}
              joinPath={`/join/${bundle.trip.joinCode}`}
            />
          </div>
        </div>

        <div className="mb-6 fade-up-delay">
          <TripTabs tripId={tripId} active={tab} currency={bundle.displayCurrency} />
        </div>

        <div className="fade-up-delay-2">
          {tab === "balances" ? (
            <BalancesPanel
              tripId={tripId}
              members={members}
              pairs={bundle.pairs}
              nets={bundle.nets}
              displayCurrency={bundle.displayCurrency}
              currentMemberId={me.id}
            />
          ) : null}

          {tab === "add" ? (
            <ExpenseForm
              tripId={tripId}
              members={members}
              defaultCurrency={bundle.trip.baseCurrency}
              currentMemberId={me.id}
            />
          ) : null}

          {tab === "settle" ? (
            <SettlementForm
              tripId={tripId}
              members={members}
              defaultCurrency={bundle.displayCurrency}
              currentMemberId={me.id}
            />
          ) : null}

          {tab === "rates" ? <RatesForm tripId={tripId} rates={bundle.rates} /> : null}

          {tab === "timeline" || !["balances", "add", "settle", "rates"].includes(tab) ? (
            <Timeline items={bundle.timeline} />
          ) : null}
        </div>
      </section>
    </main>
  );
}

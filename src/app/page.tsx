import { HomeTrips } from "@/components/home-trips";
import { SignInForm } from "@/components/sign-in-form";
import { SiteHeader } from "@/components/site-header";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export default async function HomePage() {
  const user = await getCurrentUser();

  if (!user) {
    const recentUsers = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      select: { id: true, name: true },
    });

    return (
      <main>
        <SiteHeader />
        <section className="shell pb-16 pt-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="fade-up chip mx-auto mb-5 w-fit">Friends · family · trips</p>
            <h1 className="display fade-up text-5xl leading-tight sm:text-6xl">
              Divvy
            </h1>
            <p className="fade-up-delay mx-auto mt-4 max-w-xl text-lg text-muted">
              Split trip expenses, see who owes whom, settle up when you&apos;re ready, and view
              balances in any currency.
            </p>
          </div>
          <div className="mt-10">
            <SignInForm recentUsers={recentUsers} />
          </div>
        </section>
      </main>
    );
  }

  const memberships = await prisma.tripMember.findMany({
    where: { userId: user.id },
    include: {
      trip: {
        include: { _count: { select: { members: true } } },
      },
    },
    orderBy: { joinedAt: "desc" },
  });

  const trips = memberships.map((m) => ({
    id: m.trip.id,
    name: m.trip.name,
    joinCode: m.trip.joinCode,
    baseCurrency: m.trip.baseCurrency,
    memberCount: m.trip._count.members,
  }));

  return (
    <main>
      <SiteHeader userName={user.name} />
      <section className="shell pb-16 pt-2">
        <div className="mb-8 fade-up">
          <h1 className="display text-4xl sm:text-5xl">Hey {user.name}</h1>
          <p className="mt-2 max-w-2xl text-muted">
            Create a trip, share the join code, and keep everyone&apos;s balances honest until
            you&apos;re home.
          </p>
        </div>
        <HomeTrips trips={trips} />
      </section>
    </main>
  );
}

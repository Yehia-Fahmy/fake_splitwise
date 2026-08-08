import { notFound, redirect } from "next/navigation";
import { SignInForm } from "@/components/sign-in-form";
import { SiteHeader } from "@/components/site-header";
import { joinTripAction, signOutAction } from "@/lib/actions";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

type Props = {
  params: Promise<{ code: string }>;
};

export default async function JoinTripPage({ params }: Props) {
  const { code: rawCode } = await params;
  const joinCode = rawCode.trim().toUpperCase();
  if (!joinCode) notFound();

  const trip = await prisma.trip.findUnique({
    where: { joinCode },
    select: {
      id: true,
      name: true,
      joinCode: true,
      _count: { select: { members: true } },
    },
  });
  if (!trip) notFound();

  const user = await getCurrentUser();

  if (user) {
    const existing = await prisma.tripMember.findUnique({
      where: { tripId_userId: { tripId: trip.id, userId: user.id } },
    });
    if (existing) {
      redirect(`/trips/${trip.id}`);
    }
  }

  return (
    <main>
      <SiteHeader userName={user?.name} />
      <section className="shell pb-16 pt-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="fade-up chip mx-auto mb-5 w-fit">You&apos;re invited</p>
          <h1 className="display fade-up text-4xl leading-tight sm:text-5xl">{trip.name}</h1>
          <p className="fade-up-delay mx-auto mt-3 max-w-xl text-muted">
            {trip._count.members} {trip._count.members === 1 ? "person" : "people"} already on
            this trip · code {trip.joinCode}
          </p>
        </div>

        <div className="mt-10">
          {user ? (
            <div className="panel mx-auto w-full max-w-md space-y-4 p-6 sm:p-7 fade-up-delay">
              <h2 className="display text-2xl">Join as {user.name}</h2>
              <p className="text-sm text-muted">
                You&apos;ll be added to this trip so you can log expenses and see balances.
              </p>
              <form action={joinTripAction} className="space-y-4">
                <input type="hidden" name="joinCode" value={trip.joinCode} />
                <button type="submit" className="btn btn-primary w-full min-h-12">
                  Join trip
                </button>
              </form>
              <div className="text-center text-sm text-muted">
                Not {user.name}?{" "}
                <form action={signOutAction} className="inline">
                  <button
                    type="submit"
                    className="font-semibold text-sea underline-offset-2 hover:underline"
                  >
                    Sign out
                  </button>
                </form>{" "}
                and join with a different name.
              </div>
            </div>
          ) : (
            <SignInForm
              joinCode={trip.joinCode}
              heading="Join with your name"
              description="Enter a name so friends know who you are on this trip. No password needed."
            />
          )}
        </div>
      </section>
    </main>
  );
}

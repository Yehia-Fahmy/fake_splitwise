import Link from "next/link";
import { signOutAction } from "@/lib/actions";

type Props = {
  userName?: string | null;
};

export function SiteHeader({ userName }: Props) {
  return (
    <header className="shell flex items-center justify-between gap-3 py-5 sm:py-6">
      <Link href="/" className="display text-2xl font-semibold tracking-tight text-sea-deep">
        Divvy
      </Link>
      {userName ? (
        <div className="flex items-center gap-2 text-sm sm:gap-3">
          <span className="chip max-w-[9rem] truncate sm:max-w-none">{userName}</span>
          <form action={signOutAction}>
            <button type="submit" className="btn btn-ghost min-h-10">
              Sign out
            </button>
          </form>
        </div>
      ) : null}
    </header>
  );
}

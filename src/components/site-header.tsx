import Link from "next/link";
import { signOutAction } from "@/lib/actions";

type Props = {
  userName?: string | null;
};

export function SiteHeader({ userName }: Props) {
  return (
    <header className="shell flex items-center justify-between py-6">
      <Link href="/" className="display text-2xl font-semibold tracking-tight text-sea-deep">
        Divvy
      </Link>
      {userName ? (
        <div className="flex items-center gap-3 text-sm">
          <span className="chip">{userName}</span>
          <form action={signOutAction}>
            <button type="submit" className="btn btn-ghost">
              Sign out
            </button>
          </form>
        </div>
      ) : null}
    </header>
  );
}

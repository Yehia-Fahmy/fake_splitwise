import { signInAction } from "@/lib/actions";

type RecentUser = { id: string; name: string };

export function SignInForm({ recentUsers }: { recentUsers: RecentUser[] }) {
  return (
    <div className="panel mx-auto w-full max-w-md p-7 fade-up-delay">
      <h2 className="display mb-2 text-2xl">Who are you?</h2>
      <p className="mb-6 text-sm text-muted">
        No passwords — just a name so your friends can find you on the trip.
      </p>
      <form action={signInAction} className="space-y-4">
        {recentUsers.length > 0 ? (
          <div className="field">
            <label htmlFor="existingUserId">Continue as</label>
            <select id="existingUserId" name="existingUserId" defaultValue="">
              <option value="">Create a new person…</option>
              {recentUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input id="name" name="name" placeholder="Alex" maxLength={40} />
        </div>
        <button type="submit" className="btn btn-primary w-full">
          Continue
        </button>
      </form>
    </div>
  );
}

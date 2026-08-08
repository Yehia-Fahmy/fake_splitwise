import { signInAction } from "@/lib/actions";

type Props = {
  joinCode?: string;
  heading?: string;
  description?: string;
};

export function SignInForm({
  joinCode,
  heading = "Who are you?",
  description = "No passwords — just a name for this trip. Your browser will remember you.",
}: Props) {
  return (
    <div className="panel mx-auto w-full max-w-md p-6 sm:p-7 fade-up-delay">
      <h2 className="display mb-2 text-2xl">{heading}</h2>
      <p className="mb-6 text-sm text-muted">{description}</p>
      <form action={signInAction} className="space-y-4">
        {joinCode ? <input type="hidden" name="joinCode" value={joinCode} /> : null}
        <div className="field">
          <label htmlFor="name">Your name</label>
          <input
            id="name"
            name="name"
            placeholder="Alex"
            maxLength={40}
            required
            autoComplete="nickname"
            autoCapitalize="words"
          />
        </div>
        <button type="submit" className="btn btn-primary w-full min-h-12">
          {joinCode ? "Join trip" : "Continue"}
        </button>
      </form>
    </div>
  );
}

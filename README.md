# Divvy

A lightweight Splitwise-style app for trips with friends and family.

Friends open the hosted URL on any phone or laptop — no install or local build required. Invite people with a join link or code. No passwords: just a display name.

## What it does

- Create a trip and share a join link (`/join/ABC123`) or join code
- Add people to the trip (each person enters a name; the browser remembers them)
- Log expenses paid by anyone, split equally among selected people
- View who owes whom, including your ongoing position
- Record settlements (payments made outside the app) to update balances
- Browse a trip timeline of expenses and settlements
- Submit expenses in multiple currencies and view balances in any supported currency

## Stack

- Next.js (App Router) + TypeScript
- Prisma + PostgreSQL (Neon recommended in production)
- Tailwind CSS
- Vitest for balance/currency unit tests

## Data & sessions

| Question | Answer |
| --- | --- |
| Where is data stored? | PostgreSQL (local or Neon in the cloud) |
| Persist between sessions? | Yes — trips and expenses stay in the database. A cookie remembers your name for about a year on that browser. |
| How to invite friends? | Share the trip’s `/join/CODE` link or the 6-character code |

## Local development

1. Run PostgreSQL locally (or use a Neon database).
2. Copy env and point both URLs at your database:

```bash
cp .env.example .env
# Edit DATABASE_URL and DIRECT_URL (locally they can be the same)
npm install
npm run db:migrate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Useful scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local app |
| `npm test` | Run unit tests |
| `npm run build` | Apply migrations and create a production build |
| `npm run db:migrate` | Create/apply migrations in development |
| `npm run db:deploy` | Apply migrations (production / CI) |

## Deploy (Vercel + Neon)

Friends only need the live URL. You deploy once; they never run `npm`.

1. **Create a Neon project** at [neon.tech](https://neon.tech) and copy:
   - the **pooled** connection string → `DATABASE_URL`
   - the **direct** connection string → `DIRECT_URL`
2. **Import the GitHub repo into Vercel** and add those two environment variables (Production + Preview).
3. Deploy. The `build` script runs `prisma migrate deploy` then `next build`, so the schema is applied automatically.
4. Open the Vercel URL on your phone, create a trip, and share the **Share invite** link with friends.

Optional: turn on Vercel Deployment Protection if you want the whole site gated behind a shared password.

## How balances work

Each expense creates equal shares for the selected participants. Shares owed to the payer increase that payer’s net. Settlements move money between people and reduce those debts. Multi-currency amounts are converted through USD using per-trip exchange rates (editable on the Rates tab).

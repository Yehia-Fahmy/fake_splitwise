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
| Auth? | Friends-trust only: display name + cookie. Anyone with a join link can join under any name. Use Vercel Deployment Protection if you want the whole site private. |

**Breaking change from earlier SQLite builds:** local `prisma/dev.db` (or any `.db` file) does not carry over. You need PostgreSQL and a fresh migrate.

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

### Troubleshooting

- **`Cannot find module '../lightningcss.darwin-arm64.node'`** (or similar platform binary): optional native deps were not installed for this machine (common after copying `node_modules` or switching OS/arch). Fix with a clean install:

```bash
rm -rf node_modules .next
npm install
npm run db:migrate
npm run dev
```

- **Old SQLite `.env`**: if `DATABASE_URL` is still `file:./dev.db`, replace it with Postgres URLs from `.env.example`. SQLite is no longer supported.
- **Database connection errors**: ensure Postgres (or Neon) is running and both `DATABASE_URL` and `DIRECT_URL` point at it.

### Useful scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local app |
| `npm test` | Run unit tests |
| `npm run build` | Production build (`prisma generate` + `next build`) |
| `npm run db:migrate` | Create/apply migrations in development |
| `npm run db:deploy` | Apply migrations (production / one-shot deploy) |

## Deploy (Vercel + Neon)

Friends only need the live URL. You deploy once; they never run `npm`.

1. **Create a Neon project** at [neon.tech](https://neon.tech) and copy:
   - the **pooled** connection string → `DATABASE_URL`, with `sslmode=require&pgbouncer=true` (e.g. `...?sslmode=require&pgbouncer=true`)
   - the **direct** (non-pooled) connection string → `DIRECT_URL` (no `pgbouncer`)
2. **Import the GitHub repo into Vercel** and add those two environment variables.
   - Prefer a **separate Neon database or branch for Preview** so preview deploys do not migrate or share production data.
3. **Apply migrations once** against the production database with `npm run db:deploy` (locally with Production env, or as a Vercel **Production-only** command). Do not rely on `npm run build` to migrate — builds no longer run `prisma migrate deploy`.
4. Deploy. Open the Vercel URL on your phone, create a trip, and share the **Share invite** link with friends.

Optional: turn on Vercel Deployment Protection if you want the whole site gated behind a shared password.

## How balances work

Each expense creates equal shares for the selected participants. Shares owed to the payer increase that payer’s net. Settlements move money between people and reduce those debts. Multi-currency amounts are converted through USD using per-trip exchange rates (editable on the Rates tab).

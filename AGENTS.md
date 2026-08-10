# AGENTS.md

## Cursor Cloud specific instructions

Divvy is a single Next.js (App Router) + TypeScript app using Prisma with **PostgreSQL** (local Postgres or Neon). There is no SQLite fallback.

### Environment
- Copy `.env.example` → `.env` and set `DATABASE_URL` and `DIRECT_URL` (locally they can be the same Postgres URL).
- On Neon, use the pooled URL for `DATABASE_URL` with `sslmode=require&pgbouncer=true`, and the direct URL for `DIRECT_URL`.
- `npm install` runs `prisma generate` via `postinstall`. Apply schema with `npm run db:migrate` (dev) or `npm run db:deploy` (prod).
- `.env` is gitignored. The DB starts empty (no seed); sign in by name to create the first user.

### Running / testing (see `package.json` scripts and `README.md`)
- Dev server: `npm run dev` (http://localhost:3000).
- Tests: `npm test` (Vitest unit tests under `src/lib/*.test.ts`). A harmless Vite CJS config warning may print; tests still pass.
- Lint: `npm run lint`.
- Build: `npm run build` (`prisma generate` then `next build`). Migrations are **not** applied during build — use `db:deploy` separately.

### Local install gotchas
- If Next fails with `Cannot find module '../lightningcss.darwin-arm64.node'` (or another platform binary), wipe and reinstall native deps: `rm -rf node_modules .next && npm install`.
- Do not use an old SQLite `DATABASE_URL` (`file:./dev.db`); Postgres is required after the hosting migration.

### App flow gotchas
- Auth is name-only: `signInAction` creates a `User` from a typed name and sets a session cookie (`secure` in production). There are no passwords.
- Invite via `/join/[code]` or the 6-character `joinCode`. Expenses split equally among selected members; balances/settlements are computed in `src/lib/balances.ts`. Multi-currency amounts convert through USD via per-trip `ExchangeRate` rows seeded on trip creation.

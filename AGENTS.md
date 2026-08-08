# AGENTS.md

## Cursor Cloud specific instructions

Divvy is a single Next.js (App Router) + TypeScript app using Prisma with a local SQLite database (`prisma/dev.db`). There are no external services, containers, or network dependencies.

### Environment
- The startup update script installs npm dependencies (which runs `prisma generate` via `postinstall`) and applies Prisma migrations (`prisma migrate deploy`) against the SQLite file.
- `DATABASE_URL` comes from `.env` (`file:./dev.db`). Copy it from `.env.example` if `.env` is missing; the update script does this.
- The SQLite DB and `.env` are gitignored, so they are recreated per VM. The DB starts empty (no seed data); sign in by name to create the first user.

### Running / testing (see `package.json` scripts and `README.md`)
- Dev server: `npm run dev` (http://localhost:3000). Uses Turbopack-free `next dev`.
- Tests: `npm test` (Vitest, unit tests for balances/currencies under `src/lib/*.test.ts`). A harmless Vite CJS config warning is printed; tests still pass.
- Lint: `npm run lint` (`next lint`; prints a deprecation notice but works).
- Build: `npm run build` (runs `prisma generate` then `next build`).

### App flow gotchas
- Auth is name-only: `signInAction` creates a `User` from a typed name and sets a session cookie. There are no passwords.
- Trips use a generated `joinCode` to add other members. Expenses split equally among selected members; balances/settlements are computed in `src/lib/balances.ts`. Multi-currency amounts convert through USD via per-trip `ExchangeRate` rows seeded on trip creation.

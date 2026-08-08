# Divvy

A lightweight Splitwise-style app for trips with friends and family.

## What it does

- Create a trip and share a join code
- Add people to the trip (each person signs in by name)
- Log expenses paid by anyone, split equally among selected people
- View who owes whom, including your ongoing position
- Record settlements (payments made outside the app) to update balances
- Browse a trip timeline of expenses and settlements
- Submit expenses in multiple currencies and view balances in any supported currency

## Stack

- Next.js (App Router) + TypeScript
- Prisma + SQLite
- Tailwind CSS
- Vitest for balance/currency unit tests

## Getting started

```bash
npm install
cp .env.example .env
npx prisma migrate dev
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Useful scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local app |
| `npm test` | Run unit tests |
| `npm run build` | Production build |
| `npm run db:migrate` | Apply Prisma migrations |

## How balances work

Each expense creates equal shares for the selected participants. Shares owed to the payer increase that payer’s net. Settlements move money between people and reduce those debts. Multi-currency amounts are converted through USD using per-trip exchange rates (editable on the Rates tab).

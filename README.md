# Payment Reconciliation Dashboard

Reconcile incoming bank transactions against company contracts: auto-match payments
to companies by tax ID (INN), review matched/unmatched activity, and compare
**expected** (contracted) vs **actual** (received) amounts month by month.

## Stack

- **Next.js** (App Router) + **TypeScript** (strict)
- **Supabase** (Postgres + Auth, RLS)
- **TanStack Query** (data fetching, cache invalidation, optimistic updates)
- **Zod** (request validation)
- **Tailwind CSS** + **shadcn/ui**

## Setup

### 1. Install

```bash
npm install
```

### 2. Environment

```bash
cp .env.example .env.local
```

Fill in from your Supabase project (**Project Settings → API**):

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable key>   # sb_publishable_… (the new "anon" key)
```

The service-role/secret key is **not required** — the app uses cookie-based auth + RLS.

### 3. Database

Run the migrations **in order** in the Supabase **SQL Editor**:

| File                                              | What it does                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------ |
| `supabase/migrations/0001_schema.sql`             | Tables, indexes, `updated_at` trigger; seeds 15 companies + 18 contracts |
| `supabase/migrations/0002_seed_transactions.sql`  | 89 bank transactions (Apr/May/Jun 2026), all `unmatched`                 |
| `supabase/migrations/0003_rls_policies.sql`       | Enables RLS + authenticated-only policies                                |
| `supabase/migrations/0004_matching_rpc.sql`       | `match_transactions_by_inn()` auto-matching function                     |
| `supabase/migrations/0005_reconciliation_rpc.sql` | `get_monthly_stats()` + `get_monthly_reconciliation()`                   |
| `supabase/migrations/0006_fuzzy_search.sql`       | `pg_trgm` + `suggest_companies()` for fuzzy assignment                   |

> The Georgian labels in the seed were reconstructed cleanly; every tax ID, amount,
> date, `doc_key`, and account matches the original assignment data exactly.

### 4. Run

```bash
npm run dev
```

Open http://localhost:3000. Auth is required — sign up, or use the seeded demo login:

- **demo@reconcile.app** / **Reconcile#2026**

Click **Run matching** to auto-match by INN (**77 of 89** match; 12 have unknown INNs).

## Architecture

**Data flow:** Client components → **TanStack Query hooks** → **Next.js Route Handlers**
(`src/app/api/*`) → **server-side service layer** (`src/server/services/*`) → Supabase.
Components never touch the database directly; every list/aggregate is a typed service call.

- **Auth & RLS** — `@supabase/ssr` with `src/middleware.ts` refreshing the session and
  gating pages. RLS restricts all tables to authenticated users; the anon key alone sees
  nothing.
- **Validation** — every route parses its params/body with Zod (`src/lib/schemas/*`).
- **Heavy work runs in Postgres** (RPCs) for efficiency and to keep round-trips to one.

### Matching logic (where & how)

Auto-matching is a **Postgres function** (`match_transactions_by_inn`, `SECURITY INVOKER`)
called via `supabase.rpc()` from the service layer, exposed at `POST /api/match`, and
triggered by the **Run matching** button (a TanStack mutation that invalidates the cache).

It's a single set-based statement — `UPDATE bank_transactions … FROM companies WHERE
sender_inn = tax_id AND status = 'unmatched'` — chosen over a fetch-loop-in-JS approach
because it's one atomic round-trip that uses indexes.

- Matches on **exact tax ID**; `tax_id` is `UNIQUE`, so a match is deterministic
  (`match_method = 'inn_exact'`, `match_confidence = 1.00`).
- **Company name is display-only, never a matching key** — handles noisy sender names
  (individual owner, word-order, missing "შპს"/"სს") that share one INN.
- **Edge cases:** null/unknown INN → stays `unmatched`; idempotent (only touches
  `unmatched` rows, never re-touches manual/ignored); `ignored` rows untouched.
- Unmatched rows can be **manually assigned** (`match_method = 'manual'`) with **pg_trgm
  fuzzy name suggestions** — deterministic auto-match vs. human-in-the-loop fuzzy assist.

### Expected vs actual ("active in month" rule)

`get_monthly_reconciliation(month)` computes, per company: **expected** = sum of
`monthly_amount` for contracts **active during that month**, **actual** = sum of matched
transactions that month, the **difference**, and a **status**
(`paid` / `underpaid` / `overpaid` / `unexpected` / `missing`).

A contract counts toward month _M_ when
`start_date <= last_day(M) AND (end_date IS NULL OR end_date >= first_day(M))` — a
**date-overlap rule, not the status enum**. So a contract paused mid-May still counts for
April (and May), but not June; an ended contract's later payments surface as `unexpected`.

## Routes

| Route                                               | Purpose                                          |
| --------------------------------------------------- | ------------------------------------------------ |
| `GET /api/transactions`                             | Filtered/sorted transactions (+ matched company) |
| `GET /api/stats`                                    | Monthly stats (`?month=YYYY-MM` or `all`)        |
| `GET /api/reconciliation`                           | Expected-vs-actual (`?month=YYYY-MM`)            |
| `GET /api/reconciliation/export`                    | Same, as a CSV download                          |
| `GET /api/companies` · `GET /api/companies/suggest` | Company list · fuzzy suggestions                 |
| `GET /api/meta/months`                              | Months present in the data                       |
| `POST /api/match`                                   | Run INN auto-matching                            |
| `PATCH /api/transactions/[id]`                      | Manual assign / ignore / unmatch                 |

## Scripts

| Script              | Description      |
| ------------------- | ---------------- |
| `npm run dev`       | Dev server       |
| `npm run build`     | Production build |
| `npm run lint`      | ESLint           |
| `npm run typecheck` | `tsc --noEmit`   |
| `npm run format`    | Prettier         |

## Deploy (Vercel)

Import the repo on Vercel (free tier) and set the two env vars
(`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`). No other config needed.

> Note: on Next.js 16, `src/middleware.ts` logs a harmless deprecation notice suggesting
> the newer `proxy` file convention; middleware still works as-is.

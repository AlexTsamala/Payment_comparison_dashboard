# Payment Reconciliation Dashboard

Reconcile incoming bank transactions against company contracts: auto-match payments
to companies by tax ID, review matched/unmatched activity, and compare **expected**
(contracted) vs **actual** (received) amounts month by month.

> Work in progress — this README is expanded (setup, SQL, architecture notes) in a later commit.

## Stack

- Next.js (App Router) + TypeScript
- Supabase (Postgres + Auth)
- TanStack Query
- Zod
- Tailwind CSS + shadcn/ui

## Local development

```bash
npm install
cp .env.example .env.local   # fill in Supabase URL + anon key
npm run dev
```

## Scripts

| Script              | Description          |
| ------------------- | -------------------- |
| `npm run dev`       | Start the dev server |
| `npm run build`     | Production build     |
| `npm run lint`      | ESLint               |
| `npm run typecheck` | `tsc --noEmit`       |
| `npm run format`    | Prettier write       |

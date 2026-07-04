import type {
  BankTransaction,
  Company,
  Database,
} from "@/lib/types/database.types";

/** Minimal company shape embedded alongside a matched transaction. */
export type MatchedCompany = Pick<Company, "id" | "name" | "tax_id">;

/** A company ranked by name similarity (fuzzy suggestion for manual assign). */
export type CompanySuggestion =
  Database["public"]["Functions"]["suggest_companies"]["Returns"][number];

/** A transaction with its matched company (null when unmatched). */
export type TransactionWithCompany = BankTransaction & {
  matched_company: MatchedCompany | null;
};

/** A page of transactions plus the total row count (for pagination). */
export type PaginatedTransactions = {
  rows: TransactionWithCompany[];
  total: number;
};

/** One row returned by the `get_monthly_stats` RPC. */
export type MonthlyStats =
  Database["public"]["Functions"]["get_monthly_stats"]["Returns"][number];

/** One company's expected-vs-actual row from `get_monthly_reconciliation`. */
export type ReconciliationRow =
  Database["public"]["Functions"]["get_monthly_reconciliation"]["Returns"][number];

export type ReconciliationStatus =
  "paid" | "underpaid" | "overpaid" | "unexpected" | "missing";

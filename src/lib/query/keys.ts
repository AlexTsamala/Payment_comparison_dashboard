import type { TransactionFilters } from "@/lib/schemas/filters";

/** Centralized query-key factory. All keys share the "reconciliation" root so
 *  a single invalidation can refresh every derived view after a mutation. */
export const queryKeys = {
  all: ["reconciliation"] as const,
  transactions: (filters: TransactionFilters) =>
    [...queryKeys.all, "transactions", filters] as const,
  stats: (month: string) => [...queryKeys.all, "stats", month] as const,
  reconciliation: (month: string) =>
    [...queryKeys.all, "report", month] as const,
  companies: () => [...queryKeys.all, "companies"] as const,
  months: () => [...queryKeys.all, "months"] as const,
};

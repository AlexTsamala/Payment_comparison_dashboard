import type { TransactionFilters } from "@/lib/schemas/filters";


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

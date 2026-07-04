import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { fetchJson } from "@/lib/query/api";
import { queryKeys } from "@/lib/query/keys";
import type { TransactionFilters } from "@/lib/schemas/filters";
import type { PaginatedTransactions } from "@/lib/types/domain";

function toSearchParams(filters: TransactionFilters): string {
  const params = new URLSearchParams({
    status: filters.status,
    month: filters.month,
    sortBy: filters.sortBy,
    sortDir: filters.sortDir,
    page: String(filters.page),
  });
  if (filters.search) params.set("search", filters.search);
  return params.toString();
}

export function useTransactions(filters: TransactionFilters) {
  return useQuery({
    queryKey: queryKeys.transactions(filters),
    queryFn: () =>
      fetchJson<PaginatedTransactions>(
        `/api/transactions?${toSearchParams(filters)}`,
      ),
    placeholderData: keepPreviousData, // avoid flicker when changing pages
  });
}

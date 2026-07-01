import { useQuery } from "@tanstack/react-query";

import { fetchJson } from "@/lib/query/api";
import { queryKeys } from "@/lib/query/keys";
import type { TransactionFilters } from "@/lib/schemas/filters";
import type { TransactionWithCompany } from "@/lib/types/domain";

function toSearchParams(filters: TransactionFilters): string {
  const params = new URLSearchParams({
    status: filters.status,
    month: filters.month,
    sortBy: filters.sortBy,
    sortDir: filters.sortDir,
  });
  if (filters.search) params.set("search", filters.search);
  return params.toString();
}

export function useTransactions(filters: TransactionFilters) {
  return useQuery({
    queryKey: queryKeys.transactions(filters),
    queryFn: () =>
      fetchJson<TransactionWithCompany[]>(
        `/api/transactions?${toSearchParams(filters)}`,
      ),
  });
}

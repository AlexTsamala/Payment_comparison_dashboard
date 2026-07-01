import { useQuery } from "@tanstack/react-query";

import { fetchJson } from "@/lib/query/api";
import { queryKeys } from "@/lib/query/keys";
import type { MonthlyStats } from "@/lib/types/domain";

export function useStats(month: string) {
  return useQuery({
    queryKey: queryKeys.stats(month),
    queryFn: () =>
      fetchJson<MonthlyStats>(`/api/stats?month=${encodeURIComponent(month)}`),
  });
}

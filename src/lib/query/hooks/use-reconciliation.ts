import { useQuery } from "@tanstack/react-query";

import { fetchJson } from "@/lib/query/api";
import { queryKeys } from "@/lib/query/keys";
import type { ReconciliationRow } from "@/lib/types/domain";

/** Expected-vs-actual for a specific month. Disabled for the "all" view since
 *  the report is inherently per-month. */
export function useReconciliation(month: string) {
  return useQuery({
    queryKey: queryKeys.reconciliation(month),
    queryFn: () =>
      fetchJson<ReconciliationRow[]>(
        `/api/reconciliation?month=${encodeURIComponent(month)}`,
      ),
    enabled: month !== "all",
  });
}

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { fetchJson } from "@/lib/query/api";
import { queryKeys } from "@/lib/query/keys";

/** Runs INN auto-matching, then invalidates every reconciliation-derived query. */
export function useRunMatching() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      fetchJson<{ matched: number }>("/api/match", { method: "POST" }),
    onSuccess: ({ matched }) => {
      toast.success(
        matched > 0
          ? `Matched ${matched} transaction${matched === 1 ? "" : "s"}.`
          : "No new matches found.",
      );
      // Single root invalidation refreshes transactions, stats, and report.
      void queryClient.invalidateQueries({ queryKey: queryKeys.all });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Matching failed.");
    },
  });
}

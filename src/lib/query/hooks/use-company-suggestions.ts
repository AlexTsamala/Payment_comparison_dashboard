import { useQuery } from "@tanstack/react-query";

import { fetchJson } from "@/lib/query/api";
import { queryKeys } from "@/lib/query/keys";
import type { CompanySuggestion } from "@/lib/types/domain";

/** Fuzzy company suggestions for a query string (e.g. a sender name). */
export function useCompanySuggestions(query: string, enabled: boolean) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: [...queryKeys.all, "suggest", trimmed] as const,
    queryFn: () =>
      fetchJson<CompanySuggestion[]>(
        `/api/companies/suggest?q=${encodeURIComponent(trimmed)}`,
      ),
    enabled: enabled && trimmed.length > 0,
    staleTime: 60_000,
  });
}

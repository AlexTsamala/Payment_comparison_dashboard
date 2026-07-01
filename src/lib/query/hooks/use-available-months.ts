import { useQuery } from "@tanstack/react-query";

import { fetchJson } from "@/lib/query/api";
import { queryKeys } from "@/lib/query/keys";

export function useAvailableMonths() {
  return useQuery({
    queryKey: queryKeys.months(),
    queryFn: () => fetchJson<string[]>("/api/meta/months"),
    staleTime: Infinity,
  });
}

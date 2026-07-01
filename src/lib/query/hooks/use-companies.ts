import { useQuery } from "@tanstack/react-query";

import { fetchJson } from "@/lib/query/api";
import { queryKeys } from "@/lib/query/keys";
import type { MatchedCompany } from "@/lib/types/domain";

export function useCompanies() {
  return useQuery({
    queryKey: queryKeys.companies(),
    queryFn: () => fetchJson<MatchedCompany[]>("/api/companies"),
    staleTime: Infinity, // company list rarely changes within a session
  });
}

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { fetchJson } from "@/lib/query/api";
import { queryKeys } from "@/lib/query/keys";
import type { UpdateTransactionInput } from "@/lib/schemas/mutations";
import type {
  MatchedCompany,
  PaginatedTransactions,
  TransactionWithCompany,
} from "@/lib/types/domain";

type Vars = { id: string; input: UpdateTransactionInput };
type Snapshot = [readonly unknown[], PaginatedTransactions | undefined][];

const TX_PREFIX = [...queryKeys.all, "transactions"] as const;

/** Assign/ignore/unmatch a transaction with an optimistic list update. */
export function useUpdateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: Vars) =>
      fetchJson<{ ok: true }>(`/api/transactions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),

    onMutate: async ({ id, input }): Promise<{ snapshots: Snapshot }> => {
      await queryClient.cancelQueries({ queryKey: TX_PREFIX });
      const snapshots = queryClient.getQueriesData<PaginatedTransactions>({
        queryKey: TX_PREFIX,
      });
      const companies = queryClient.getQueryData<MatchedCompany[]>(
        queryKeys.companies(),
      );

      const patch = (tx: TransactionWithCompany): TransactionWithCompany => {
        if (tx.id !== id) return tx;
        if (input.action === "assign") {
          return {
            ...tx,
            status: "matched",
            match_method: "manual",
            match_confidence: null,
            matched_company_id: input.companyId,
            matched_company:
              companies?.find((c) => c.id === input.companyId) ?? null,
          };
        }
        const status = input.action === "ignore" ? "ignored" : "unmatched";
        return {
          ...tx,
          status,
          match_method: null,
          match_confidence: null,
          matched_company_id: null,
          matched_company: null,
        };
      };

      for (const [key, page] of snapshots) {
        if (page) {
          queryClient.setQueryData(key, {
            ...page,
            rows: page.rows.map(patch),
          });
        }
      }
      return { snapshots };
    },

    onError: (error, _vars, context) => {
      context?.snapshots.forEach(([key, page]) =>
        queryClient.setQueryData(key, page),
      );
      toast.error(
        error instanceof Error ? error.message : "განახლება ვერ მოხერხდა.",
      );
    },

    onSuccess: () => toast.success("ტრანზაქცია განახლდა."),

    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.all });
    },
  });
}

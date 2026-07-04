import "server-only";

import { createClient } from "@/lib/supabase/server";
import { monthRange } from "@/lib/utils/date";
import { PAGE_SIZE, type TransactionFilters } from "@/lib/schemas/filters";
import type { UpdateTransactionInput } from "@/lib/schemas/mutations";
import type {
  PaginatedTransactions,
  TransactionWithCompany,
} from "@/lib/types/domain";
import type { TablesUpdate } from "@/lib/types/database.types";

const EMBED =
  "*, matched_company:companies!bank_transactions_matched_company_id_fkey(id, name, tax_id)";

function sanitizeSearch(term: string): string {
  return term.replace(/[,()*]/g, " ").trim();
}

export async function getTransactions(
  filters: TransactionFilters,
): Promise<PaginatedTransactions> {
  const supabase = await createClient();
  let query = supabase
    .from("bank_transactions")
    .select(EMBED, { count: "exact" });

  if (filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  if (filters.month !== "all") {
    const { start, endExclusive } = monthRange(filters.month);
    query = query.gte("entry_date", start).lt("entry_date", endExclusive);
  }

  const search = filters.search ? sanitizeSearch(filters.search) : "";
  if (search) {
    query = query.or(
      `sender_name.ilike.%${search}%,purpose.ilike.%${search}%,sender_inn.ilike.%${search}%`,
    );
  }

  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  query = query
    .order(filters.sortBy, { ascending: filters.sortDir === "asc" })
    .order("doc_key", { ascending: true }) // stable tie-breaker
    .range(from, to);

  const { data, error, count } =
    await query.returns<TransactionWithCompany[]>();
  if (error) throw new Error(`Failed to load transactions: ${error.message}`);
  return { rows: data ?? [], total: count ?? 0 };
}

function updatePatch(
  input: UpdateTransactionInput,
): TablesUpdate<"bank_transactions"> {
  switch (input.action) {
    case "assign":
      return {
        matched_company_id: input.companyId,
        match_method: "manual",
        match_confidence: null,
        status: "matched",
      };
    case "ignore":
      return {
        status: "ignored",
        matched_company_id: null,
        match_method: null,
        match_confidence: null,
      };
    case "unmatch":
      return {
        status: "unmatched",
        matched_company_id: null,
        match_method: null,
        match_confidence: null,
      };
  }
}

export async function updateTransaction(
  id: string,
  input: UpdateTransactionInput,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("bank_transactions")
    .update(updatePatch(input))
    .eq("id", id);
  if (error) throw new Error(`Failed to update transaction: ${error.message}`);
}

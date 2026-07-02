import "server-only";

import { createClient } from "@/lib/supabase/server";
import { monthRange } from "@/lib/utils/date";
import type { TransactionFilters } from "@/lib/schemas/filters";
import type { UpdateTransactionInput } from "@/lib/schemas/mutations";
import type { TransactionWithCompany } from "@/lib/types/domain";
import type { TablesUpdate } from "@/lib/types/database.types";

const EMBED =
  "*, matched_company:companies!bank_transactions_matched_company_id_fkey(id, name, tax_id)";

// PostgREST `or()` treats commas/parentheses as syntax — strip them from search.
function sanitizeSearch(term: string): string {
  return term.replace(/[,()*]/g, " ").trim();
}

/** List transactions (with matched company) applying status/month/search + sort. */
export async function getTransactions(
  filters: TransactionFilters,
): Promise<TransactionWithCompany[]> {
  const supabase = await createClient();
  let query = supabase.from("bank_transactions").select(EMBED);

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

  query = query
    .order(filters.sortBy, { ascending: filters.sortDir === "asc" })
    .order("doc_key", { ascending: true }); // stable tie-breaker

  const { data, error } = await query.returns<TransactionWithCompany[]>();
  if (error) throw new Error(`Failed to load transactions: ${error.message}`);
  return data ?? [];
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

/** Manually assign a company, ignore, or reset a single transaction. */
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

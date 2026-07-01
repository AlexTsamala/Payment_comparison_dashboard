import "server-only";

import { createClient } from "@/lib/supabase/server";
import { listMonths } from "@/lib/utils/date";

/** The list of `YYYY-MM` months that have transactions, ascending. */
export async function getAvailableMonths(): Promise<string[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("bank_transactions")
    .select("entry_date")
    .order("entry_date", { ascending: true });
  if (error) throw new Error(`Failed to load months: ${error.message}`);
  if (!data || data.length === 0) return [];

  return listMonths(data[0].entry_date, data[data.length - 1].entry_date);
}

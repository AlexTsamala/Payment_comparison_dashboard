import "server-only";

import { createClient } from "@/lib/supabase/server";
import { monthToDateString } from "@/lib/utils/date";
import type { ReconciliationRow } from "@/lib/types/domain";

/** Expected-vs-actual per company for the given month (`YYYY-MM`). */
export async function getMonthlyReconciliation(
  month: string,
): Promise<ReconciliationRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_monthly_reconciliation", {
    p_month: monthToDateString(month),
  });
  if (error) throw new Error(`Failed to load reconciliation: ${error.message}`);

  return data ?? [];
}

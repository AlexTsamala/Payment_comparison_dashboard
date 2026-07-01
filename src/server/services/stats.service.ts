import "server-only";

import { createClient } from "@/lib/supabase/server";
import { monthToDateString } from "@/lib/utils/date";
import type { MonthlyStats } from "@/lib/types/domain";

const EMPTY_STATS: MonthlyStats = {
  total_count: 0,
  total_amount: 0,
  matched_count: 0,
  matched_amount: 0,
  unmatched_count: 0,
  unmatched_amount: 0,
  ignored_count: 0,
  ignored_amount: 0,
  match_rate: 0,
};

/** Reconciliation stats for a month (`YYYY-MM`) or "all" for every month. */
export async function getMonthlyStats(
  month: string | "all",
): Promise<MonthlyStats> {
  const supabase = await createClient();
  const p_month = month === "all" ? null : monthToDateString(month);

  const { data, error } = await supabase.rpc("get_monthly_stats", { p_month });
  if (error) throw new Error(`Failed to load stats: ${error.message}`);

  return data?.[0] ?? EMPTY_STATS;
}

import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function runMatching(): Promise<number> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("match_transactions_by_inn");
  if (error) throw new Error(`Matching failed: ${error.message}`);

  return data ?? 0;
}

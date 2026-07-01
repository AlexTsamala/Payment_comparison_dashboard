import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { MatchedCompany } from "@/lib/types/domain";

/** All companies (id, name, tax_id), ordered by name — for assignment UIs. */
export async function listCompanies(): Promise<MatchedCompany[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("companies")
    .select("id, name, tax_id")
    .order("name", { ascending: true });
  if (error) throw new Error(`Failed to load companies: ${error.message}`);

  return data ?? [];
}

import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "@/lib/types/database.types";
import { getSupabaseEnv } from "@/lib/supabase/config";

/**
 * Supabase client for use in Client Components (browser).
 * Reads/writes the auth session from cookies via @supabase/ssr.
 */
export function createClient() {
  const { url, anonKey } = getSupabaseEnv();
  return createBrowserClient<Database>(url, anonKey);
}

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import type { Database } from "@/lib/types/database.types";
import { getSupabaseEnv } from "@/lib/supabase/config";

/**
 * Supabase client for use on the server (Route Handlers, Server Components,
 * the service layer). Bound to the request's cookies so the authenticated
 * session — and therefore RLS — is enforced per request.
 */
export async function createClient() {
  const { url, anonKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // `setAll` was called from a Server Component, where writing cookies
          // is not allowed. Safe to ignore when middleware refreshes sessions.
        }
      },
    },
  });
}

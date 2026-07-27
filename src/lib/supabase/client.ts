import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

let browserClient: ReturnType<typeof createClient<Database>> | undefined;

/**
 * Browser-side Supabase client using the public anon key. Safe for reads and
 * Realtime; singleton so the Realtime socket is reused across components.
 */
export function getSupabaseBrowserClient() {
  if (browserClient) return browserClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY env vars."
    );
  }

  browserClient = createClient<Database>(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return browserClient;
}

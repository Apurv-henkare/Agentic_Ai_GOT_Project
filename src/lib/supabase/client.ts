import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, assertPublicEnv } from "@/lib/env";

// Supabase client for the browser: login, sign-up and logout only.
export function createClient() {
  assertPublicEnv();
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

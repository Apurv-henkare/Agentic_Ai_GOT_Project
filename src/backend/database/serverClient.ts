import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_ANON_KEY, SUPABASE_URL, assertPublicEnv } from "@/shared/env";

// Supabase client for Route Handlers, acting as the signed-in user.
// Row Level Security applies to every query made with it.
export async function createClient() {
  assertPublicEnv();
  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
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
          // Called from a context that cannot set cookies; the proxy
          // refreshes the session on the next request instead.
        }
      },
    },
  });
}

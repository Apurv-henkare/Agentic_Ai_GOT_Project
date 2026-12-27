import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

export const STALE_RUN_MINUTES = 10;

// SPEC.md section 9: a user has at most one running run at a time. A run
// still "running" after STALE_RUN_MINUTES is treated as dead and does not
// block new runs.
export async function hasRunInProgress(admin: SupabaseClient, userId: string): Promise<boolean> {
  const staleBefore = new Date(Date.now() - STALE_RUN_MINUTES * 60 * 1000).toISOString();
  const { count, error } = await admin
    .from("runs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "running")
    .gte("created_at", staleBefore);
  if (error) throw new Error(`run in progress check failed: ${error.message}`);
  return (count ?? 0) > 0;
}

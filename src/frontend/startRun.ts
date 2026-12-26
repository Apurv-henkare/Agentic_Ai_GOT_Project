import type { ChargeSheet, TribunalVersion } from "@/shared/types";
import type { FieldErrors } from "@/shared/validate";

export type StartResult =
  | { ok: true; runId: string }
  | { ok: false; message: string; fieldErrors?: FieldErrors };

// Asks the server to start a run. Every problem comes back as a message
// the user can read.
export async function startRun(chargeSheet: ChargeSheet, version: TribunalVersion): Promise<StartResult> {
  try {
    const res = await fetch("/api/runs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chargeSheet, version }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      runId?: string;
      error?: string;
      fieldErrors?: FieldErrors;
    };
    if (res.ok && data.runId) return { ok: true, runId: data.runId };
    if (res.status === 401) return { ok: false, message: "You've been logged out. Log in again to start." };
    return {
      ok: false,
      message: data.error ?? `Something went wrong (${res.status}). Try again.`,
      fieldErrors: data.fieldErrors,
    };
  } catch {
    return { ok: false, message: "Couldn't reach the server. Check your internet and try again." };
  }
}

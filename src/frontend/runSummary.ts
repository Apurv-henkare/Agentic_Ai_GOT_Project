import type { RunStatus, TribunalVersion } from "@/shared/types";

// One run as GET /api/runs lists it.
export type RunSummary = {
  id: string;
  caseId: string;
  version: TribunalVersion;
  status: RunStatus;
  createdAt: string;
  verdicts: { judge: string; status: string; verdict: string | null }[];
};

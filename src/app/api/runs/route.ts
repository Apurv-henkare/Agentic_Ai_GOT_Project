import { after, NextResponse } from "next/server";
import { getSessionUser, unauthorized } from "@/backend/auth/session";
import { aiConfig, callOpenRouter } from "@/backend/llm/openrouter";
import { modelsFor } from "@/backend/llm/models";
import { loadPromptLibrary } from "@/backend/tribunal/promptFiles";
import { hasRunInProgress } from "@/backend/auth/oneRun";
import { supabaseRunStore } from "@/backend/database/runStore";
import { createAdminClient } from "@/backend/database/adminClient";
import { runTribunal } from "@/backend/tribunal/orchestrator";
import { isVersion, validateChargeSheet } from "@/shared/validate";
import { AGENT_KEYS, AGENTS, ADVOCATE_KEYS } from "@/shared/types";

// Two stages of up to 90 s each, plus database writes, run in after().
export const maxDuration = 300;

// POST /api/runs: start a run (SPEC.md section 10.1).
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const ai = aiConfig();
  if (!ai.ready) {
    return NextResponse.json({ error: "The AI service is not set up yet." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The request was not valid JSON." }, { status: 400 });
  }
  const input = (body ?? {}) as { chargeSheet?: unknown; version?: unknown };
  const version = input.version;
  if (!isVersion(version)) {
    return NextResponse.json({ error: "Choose version 1 or version 2." }, { status: 400 });
  }
  const sheet = validateChargeSheet(input.chargeSheet);
  if (!sheet.ok) {
    return NextResponse.json(
      { error: "Some fields of the charge sheet need fixing.", fieldErrors: sheet.errors },
      { status: 400 },
    );
  }

  const admin = createAdminClient();
  if (await hasRunInProgress(admin, user.id)) {
    return NextResponse.json({ error: "A run is already in progress. Wait for it to finish." }, { status: 409 });
  }

  const library = await loadPromptLibrary();
  const models = modelsFor(version, ai.model);

  const { data: run, error: runError } = await admin
    .from("runs")
    .insert({
      user_id: user.id,
      case_id: sheet.value.caseId,
      charge_sheet: sheet.value,
      version,
      model: version === 1 ? ai.model : null,
      status: "running",
    })
    .select("id")
    .single();
  if (runError || !run) {
    return NextResponse.json({ error: "Could not start the run. Try again." }, { status: 500 });
  }

  const { error: outputsError } = await admin.from("outputs").insert(
    AGENT_KEYS.map((agent) => ({
      run_id: run.id,
      agent,
      role: (ADVOCATE_KEYS as readonly string[]).includes(agent) ? "advocate" : "judge",
      model: models[agent],
      status: "pending",
    })),
  );
  if (outputsError) {
    await admin.from("runs").delete().eq("id", run.id);
    return NextResponse.json({ error: "Could not start the run. Try again." }, { status: 500 });
  }

  after(() =>
    runTribunal({
      sheet: sheet.value,
      library,
      models,
      callModel: callOpenRouter,
      store: supabaseRunStore(admin, run.id),
    }),
  );

  return NextResponse.json({ runId: run.id }, { status: 201 });
}

// GET /api/runs: the signed-in user's runs, newest first.
export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("runs")
    .select("id, case_id, version, status, created_at, finished_at, outputs(agent, status, content)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return NextResponse.json({ error: "Could not load your runs." }, { status: 500 });

  // Verdicts are listed one per judge, never combined.
  const runs = data.map((r) => ({
    id: r.id,
    caseId: r.case_id,
    version: r.version,
    status: r.status,
    createdAt: r.created_at,
    finishedAt: r.finished_at,
    verdicts: (r.outputs ?? [])
      .filter((o) => o.agent.startsWith("judge_"))
      .sort((a, b) => a.agent.localeCompare(b.agent))
      .map((o) => ({
        judge: AGENTS[o.agent as keyof typeof AGENTS].name,
        status: o.status,
        verdict: o.status === "ok" ? (o.content as { verdict?: string } | null)?.verdict ?? null : null,
      })),
  }));
  return NextResponse.json({ runs });
}

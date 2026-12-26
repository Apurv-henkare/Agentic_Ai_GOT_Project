// The run protocol (SPEC.md section 6). It depends only on the
// interfaces below, so tests can drive it without a network or database.

import type { CallModel } from "@/backend/llm/openrouter";
import type { ModelMap } from "@/backend/llm/models";
import type { PromptLibrary } from "@/backend/tribunal/promptFiles";
import { ADVOCATE_SHAPE, JUDGE_SHAPE, type AnswerShape } from "@/backend/tribunal/answerShapes";
import { buildAdvocateMessages, buildJudgeMessages } from "@/backend/tribunal/promptText";
import { parseAdvocateOutput, parseJudgeOutput } from "@/shared/validate";
import type {
  AdvocateKey,
  AdvocateOutput,
  AgentKey,
  ChargeSheet,
  JudgeOutput,
  RunStatus,
} from "@/shared/types";
import { ADVOCATE_KEYS, AGENTS, JUDGE_KEYS } from "@/shared/types";

export type RunStore = {
  markRunning(agent: AgentKey): Promise<void>;
  saveOk(agent: AgentKey, content: AdvocateOutput | JudgeOutput, raw: string): Promise<void>;
  saveFailed(agent: AgentKey, error: string, raw?: string): Promise<void>;
  saveSkipped(agent: AgentKey, reason: string): Promise<void>;
  finishRun(status: Exclude<RunStatus, "running">, error?: string): Promise<void>;
};

export type RunDeps = {
  sheet: ChargeSheet;
  library: PromptLibrary;
  models: ModelMap;
  callModel: CallModel;
  store: RunStore;
};

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

async function runAgent<T extends AdvocateOutput | JudgeOutput>(
  agent: AgentKey,
  messages: Parameters<CallModel>[0],
  shape: AnswerShape,
  parse: (raw: string) => { ok: true; value: T } | { ok: false; error: string },
  deps: RunDeps,
): Promise<Outcome<T>> {
  await deps.store.markRunning(agent);
  const result = await deps.callModel(messages, deps.models[agent], shape);
  if (!result.ok) {
    await deps.store.saveFailed(agent, result.error, result.raw);
    return { ok: false, error: result.error };
  }
  const parsed = parse(result.raw);
  if (!parsed.ok) {
    await deps.store.saveFailed(agent, parsed.error, result.raw);
    return { ok: false, error: parsed.error };
  }
  await deps.store.saveOk(agent, parsed.value, result.raw);
  return parsed;
}

export async function runTribunal(deps: RunDeps): Promise<RunStatus> {
  const { sheet, library, store } = deps;
  try {
    // Stage 1: four advocates at the same time, each alone.
    const advocateResults = await Promise.all(
      ADVOCATE_KEYS.map((key) =>
        runAgent(
          key,
          buildAdvocateMessages(library.profiles[key], sheet, library.advocateFormat),
          ADVOCATE_SHAPE,
          parseAdvocateOutput,
          deps,
        ),
      ),
    );

    // Gate: judges need all four arguments.
    const failedAdvocates = ADVOCATE_KEYS.filter((_, i) => !advocateResults[i].ok);
    if (failedAdvocates.length > 0) {
      const names = failedAdvocates.map((k) => AGENTS[k].name).join(", ");
      const reason = `Not run: an advocate failed (${names}).`;
      await Promise.all(JUDGE_KEYS.map((j) => store.saveSkipped(j, reason)));
      await store.finishRun("failed", `Advocate failed: ${names}. No verdicts were produced.`);
      return "failed";
    }

    const advocates = Object.fromEntries(
      ADVOCATE_KEYS.map((k, i) => {
        const r = advocateResults[i];
        if (!r.ok) throw new Error("unreachable");
        return [k, r.value];
      }),
    ) as Record<AdvocateKey, AdvocateOutput>;

    // Stage 2: three judges at the same time. Each prompt is built from
    // the advocates only, before any judge has answered.
    const judgeResults = await Promise.all(
      JUDGE_KEYS.map((key) =>
        runAgent(
          key,
          buildJudgeMessages(library.profiles[key], sheet, advocates, library.judgeFormat),
          JUDGE_SHAPE,
          parseJudgeOutput,
          deps,
        ),
      ),
    );

    const okJudges = judgeResults.filter((r) => r.ok).length;
    const status: Exclude<RunStatus, "running"> =
      okJudges === JUDGE_KEYS.length ? "completed" : okJudges === 0 ? "failed" : "partial";
    await store.finishRun(status, status === "failed" ? "All three judges failed. No verdicts were produced." : undefined);
    return status;
  } catch (err) {
    // An unexpected error (for example the database) must still end the
    // run as failed, never leave it looking like it is running.
    const message = `Unexpected error: ${(err as Error).message}`;
    try {
      await store.finishRun("failed", message);
    } catch {
      // Nothing more we can do; the stale "running" run is reported by the API.
    }
    return "failed";
  }
}

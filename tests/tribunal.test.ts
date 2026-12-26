import { describe, expect, it } from "vitest";
import type { CallModel } from "@/backend/llm/openrouter";
import type { ChatMessage } from "@/backend/tribunal/promptText";
import { parseChargeSheetMarkdown } from "@/backend/tribunal/promptText";
import { runTribunal, type RunStore } from "@/backend/tribunal/orchestrator";
import type { AgentKey } from "@/shared/types";
import { modelsFor, VERSION_2_MODELS } from "@/backend/llm/models";
import { AGENT_KEYS } from "@/shared/types";
import { goodAdvocate, goodJudge, library, sheet } from "./fixtures";
import { isVersion } from "@/shared/validate";
import { readFileSync } from "node:fs";

const models = modelsFor(1, "test/one-model");

type Event = { type: string; agent?: AgentKey; detail?: string };

function memoryStore() {
  const events: Event[] = [];
  const store: RunStore = {
    async markRunning(agent) { events.push({ type: "running", agent }); },
    async saveOk(agent) { events.push({ type: "ok", agent }); },
    async saveFailed(agent, error) { events.push({ type: "failed", agent, detail: error }); },
    async saveSkipped(agent, reason) { events.push({ type: "skipped", agent, detail: reason }); },
    async finishRun(status, error) { events.push({ type: "finish", detail: `${status}${error ? `: ${error}` : ""}` }); },
  };
  return { store, events };
}

// Which agent a call is for: its system message is "PROFILE:<key>".
const agentOf = (messages: ChatMessage[]) => messages[0].content.replace("PROFILE:", "") as AgentKey;

function fakeModel(override: Partial<Record<AgentKey, Awaited<ReturnType<CallModel>>>> = {}) {
  const calls: ChatMessage[][] = [];
  const call: CallModel = async (messages) => {
    calls.push(messages);
    const agent = agentOf(messages);
    if (override[agent]) return override[agent]!;
    const body = agent.startsWith("judge_") ? goodJudge : goodAdvocate;
    return { ok: true, raw: JSON.stringify(body) };
  };
  return { call, calls };
}

describe("run protocol", () => {
  it("calls each of the 7 agents exactly once and completes", async () => {
    const { store, events } = memoryStore();
    const model = fakeModel();
    const status = await runTribunal({ sheet, library, models, callModel: model.call, store });
    expect(status).toBe("completed");
    expect(model.calls.map(agentOf).sort()).toEqual(
      ["daenerys", "grey_worm", "jon_snow", "judge_a", "judge_b", "judge_c", "tyrion"],
    );
    expect(events.filter((e) => e.type === "ok")).toHaveLength(7);
    expect(events.at(-1)).toEqual({ type: "finish", detail: "completed" });
  });

  it("starts judges only after all advocates finished", async () => {
    const order: string[] = [];
    const { store } = memoryStore();
    const call: CallModel = async (messages) => {
      const agent = agentOf(messages);
      order.push(`start:${agent}`);
      await new Promise((r) => setTimeout(r, agent.startsWith("judge_") ? 1 : 5));
      order.push(`end:${agent}`);
      return { ok: true, raw: JSON.stringify(agent.startsWith("judge_") ? goodJudge : goodAdvocate) };
    };
    await runTribunal({ sheet, library, models, callModel: call, store });
    const lastAdvocateEnd = Math.max(...["jon_snow", "tyrion", "daenerys", "grey_worm"].map((a) => order.indexOf(`end:${a}`)));
    const firstJudgeStart = Math.min(...["judge_a", "judge_b", "judge_c"].map((j) => order.indexOf(`start:${j}`)));
    expect(firstJudgeStart).toBeGreaterThan(lastAdvocateEnd);
  });

  it("gives each advocate only its profile, the charge sheet and the advocate format", async () => {
    const { store } = memoryStore();
    const model = fakeModel();
    await runTribunal({ sheet, library, models, callModel: model.call, store });
    const jon = model.calls.find((m) => agentOf(m) === "jon_snow")!;
    expect(jon).toHaveLength(2);
    const all = jon.map((m) => m.content).join("\n");
    expect(all).toContain(sheet.agreedFacts);
    expect(all).toContain("FORMAT:advocate");
    for (const other of ["tyrion", "daenerys", "grey_worm", "judge_a", "judge_b", "judge_c"]) {
      expect(all).not.toContain(`PROFILE:${other}`);
    }
  });

  it("never shows a judge another judge's output", async () => {
    const { store } = memoryStore();
    const model = fakeModel();
    await runTribunal({ sheet, library, models, callModel: model.call, store });
    const judgeCalls = model.calls.filter((m) => agentOf(m).startsWith("judge_"));
    expect(judgeCalls).toHaveLength(3);
    for (const messages of judgeCalls) {
      const all = messages.map((m) => m.content).join("\n");
      // Gets all four arguments...
      for (const name of ["Jon Snow", "Tyrion Lannister", "Daenerys Targaryen", "Grey Worm"]) {
        expect(all).toContain(`## ${name}`);
      }
      // ...but nothing a judge wrote, and no other judge's profile.
      expect(all).not.toContain(goodJudge.mainPrinciple);
      expect(all).not.toContain(goodJudge.doubt);
      expect(all).not.toContain(goodJudge.strongestObjection.answer);
      const self = agentOf(messages);
      for (const j of ["judge_a", "judge_b", "judge_c"].filter((j) => j !== self)) {
        expect(all).not.toContain(`PROFILE:${j}`);
      }
    }
  });

  it("skips the judges and fails the run when an advocate fails", async () => {
    const { store, events } = memoryStore();
    const model = fakeModel({ tyrion: { ok: false, error: "no answer within 90 seconds" } });
    const status = await runTribunal({ sheet, library, models, callModel: model.call, store });
    expect(status).toBe("failed");
    expect(model.calls.map(agentOf).some((a) => a.startsWith("judge_"))).toBe(false);
    expect(events).toContainEqual({ type: "failed", agent: "tyrion", detail: "no answer within 90 seconds" });
    expect(events.filter((e) => e.type === "skipped").map((e) => e.agent).sort()).toEqual(["judge_a", "judge_b", "judge_c"]);
    expect(events.at(-1)?.detail).toMatch(/^failed: Advocate failed: Tyrion Lannister/);
  });

  it("marks a badly formatted answer as failed, with the reason", async () => {
    const { store, events } = memoryStore();
    const model = fakeModel({ judge_b: { ok: true, raw: JSON.stringify({ ...goodJudge, verdict: "MOSTLY JUSTIFIED" }) } });
    const status = await runTribunal({ sheet, library, models, callModel: model.call, store });
    expect(status).toBe("partial");
    const failed = events.find((e) => e.type === "failed");
    expect(failed?.agent).toBe("judge_b");
    expect(failed?.detail).toMatch(/exactly "JUSTIFIED" or "NOT JUSTIFIED"/);
    expect(events.filter((e) => e.type === "ok").map((e) => e.agent)).not.toContain("judge_b");
  });

  it("fails the run when all three judges fail", async () => {
    const { store } = memoryStore();
    const bad = { ok: false as const, error: "the AI service returned an error (500)" };
    const model = fakeModel({ judge_a: bad, judge_b: bad, judge_c: bad });
    expect(await runTribunal({ sheet, library, models, callModel: model.call, store })).toBe("failed");
  });

  it("ends the run as failed if the store throws", async () => {
    const { store, events } = memoryStore();
    store.saveOk = async () => { throw new Error("database down"); };
    const status = await runTribunal({ sheet, library, models, callModel: fakeModel().call, store });
    expect(status).toBe("failed");
    expect(events.at(-1)?.detail).toMatch(/^failed: Unexpected error: database down/);
  });
});

describe("the two versions", () => {
  async function modelPerAgent(map: typeof models) {
    const used: Partial<Record<AgentKey, string>> = {};
    const prompts: Partial<Record<AgentKey, string>> = {};
    const call: CallModel = async (messages, model) => {
      const agent = agentOf(messages);
      used[agent] = model;
      prompts[agent] = JSON.stringify(messages);
      return { ok: true, raw: JSON.stringify(agent.startsWith("judge_") ? goodJudge : goodAdvocate) };
    };
    expect(await runTribunal({ sheet, library, models: map, callModel: call, store: memoryStore().store })).toBe("completed");
    return { used, prompts };
  }

  it("version 1 sends all 7 calls to the same LLM", async () => {
    const { used } = await modelPerAgent(modelsFor(1, "test/one-model"));
    expect(Object.keys(used)).toHaveLength(7);
    expect(new Set(Object.values(used))).toEqual(new Set(["test/one-model"]));
  });

  it("version 2 sends each call to its own LLM, and all 7 are different", async () => {
    const { used } = await modelPerAgent(modelsFor(2, "test/one-model"));
    expect(used).toEqual(VERSION_2_MODELS);
    expect(new Set(Object.values(used)).size).toBe(AGENT_KEYS.length);
  });

  it("both versions send exactly the same prompts", async () => {
    const one = await modelPerAgent(modelsFor(1, "test/one-model"));
    const two = await modelPerAgent(modelsFor(2, "test/one-model"));
    expect(two.prompts).toEqual(one.prompts);
  });

  it("accepts only 1 or 2 as a version", () => {
    expect([1, 2].every(isVersion)).toBe(true);
    for (const bad of [0, 3, "1", "2", null, undefined, true, {}]) expect(isVersion(bad)).toBe(false);
  });
});

describe("answer shapes sent to the LLM", () => {
  it("ask for exactly the parts the checks require", async () => {
    const shapes: Partial<Record<AgentKey, unknown>> = {};
    const call: CallModel = async (messages, _model, shape) => {
      const agent = agentOf(messages);
      shapes[agent] = [...shape.schema.required].sort();
      return { ok: true, raw: JSON.stringify(agent.startsWith("judge_") ? goodJudge : goodAdvocate) };
    };
    await runTribunal({ sheet, library, models, callModel: call, store: memoryStore().store });
    for (const agent of AGENT_KEYS) {
      const sample = agent.startsWith("judge_") ? goodJudge : goodAdvocate;
      expect(shapes[agent]).toEqual(Object.keys(sample).sort());
    }
  });
});

describe("charge sheet file", () => {
  it("parses prompts/charge-sheet.md into all eight fields", () => {
    const parsed = parseChargeSheetMarkdown(readFileSync("prompts/charge-sheet.md", "utf8"));
    expect(parsed.caseId).toBe("TRB-JS-001");
    expect(parsed.agreedFacts).toContain("Drogon");
    expect(Object.values(parsed).every((v) => v.length > 0)).toBe(true);
  });
});

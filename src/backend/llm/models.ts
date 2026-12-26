// Which LLM plays which participant (SPEC.md section 5).
// Pure, so tests can check the list without a network.

import { AGENT_KEYS, type AgentKey, type TribunalVersion } from "@/shared/types";

export type ModelMap = Record<AgentKey, string>;

// Version 2: 7 different LLMs from 7 different companies.
export const VERSION_2_MODELS: ModelMap = {
  jon_snow: "openai/gpt-6-luna",
  tyrion: "anthropic/claude-haiku-5.5",
  daenerys: "google/gemini-3.8-flash",
  grey_worm: "mistralai/mistral-5-flash",
  judge_a: "deepseek/deepseek-v4.1-flash",
  judge_b: "qwen/qwen4-35b-a3b",
  judge_c: "meta-llama/llama-4-maverick",
};

// Version 1: the same LLM, from OPENROUTER_MODEL, plays all 7.
export function modelsFor(version: TribunalVersion, oneModel: string): ModelMap {
  if (version === 2) return VERSION_2_MODELS;
  return Object.fromEntries(AGENT_KEYS.map((k) => [k, oneModel])) as ModelMap;
}

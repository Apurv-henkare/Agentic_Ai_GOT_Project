// The answer shapes sent with each call, so the LLM has to fill in every
// part (SPEC.md section 7). They only guide the LLM: the checks in
// src/shared/validate.ts still decide whether an answer is valid.

import { VERDICTS } from "@/shared/types";

const text = { type: "string" };
const list = { type: "array", items: text };

function shape(properties: Record<string, unknown>) {
  return { type: "object", properties, required: Object.keys(properties), additionalProperties: false };
}

const objectionAndAnswer = shape({ objection: text, answer: text });

export type AnswerShape = { name: string; schema: ReturnType<typeof shape> };

export const ADVOCATE_SHAPE: AnswerShape = {
  name: "advocate_answer",
  schema: shape({
    position: text,
    // Three named places instead of a list: a list cannot be told to stop
    // at 3 items by every LLM, and a fourth point fails the whole run.
    points: shape({ first: text, second: text, third: text }),
    strongestPointAgainst: objectionAndAnswer,
    doubt: text,
    closing: text,
  }),
};

export const JUDGE_SHAPE: AnswerShape = {
  name: "judge_answer",
  schema: shape({
    verdict: { type: "string", enum: [...VERDICTS] },
    mainPrinciple: text,
    reasons: list,
    strongestObjection: objectionAndAnswer,
    doubt: text,
  }),
};

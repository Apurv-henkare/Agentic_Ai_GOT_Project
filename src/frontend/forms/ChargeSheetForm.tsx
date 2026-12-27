"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { startRun } from "@/frontend/startRun";
import type { FieldErrors } from "@/shared/validate";
import { validateChargeSheet } from "@/shared/validate";
import type { ChargeSheet, TribunalVersion } from "@/shared/types";
import { VERSION_INFO, VERSIONS } from "@/shared/types";

type FieldDef = { key: keyof ChargeSheet; label: string; rows?: number };

const SHORT: FieldDef[] = [
  { key: "caseId", label: "Case number" },
  { key: "defendant", label: "Accused" },
  { key: "deceased", label: "Victim" },
];

const LONG: FieldDef[] = [
  { key: "question", label: "The question", rows: 3 },
  { key: "whatHappened", label: "What happened", rows: 2 },
  { key: "agreedFacts", label: "Facts both sides agree on", rows: 10 },
  { key: "openQuestions", label: "Questions still open", rows: 6 },
  { key: "evidenceRules", label: "Rules for using the facts", rows: 6 },
];

const VERSION_TEXT: Record<TribunalVersion, string> = {
  1: "The same AI model plays all four lawyers and all three judges.",
  2: "Each lawyer and each judge is played by a different AI model.",
};

// The picked version stays on screen at least this long before the trial
// page opens, so people see their choice. The run starts at once.
const SHOW_CHOICE_MS = 1200;

export function ChargeSheetForm({ initial }: { initial: ChargeSheet }) {
  const router = useRouter();
  const [sheet, setSheet] = useState<ChargeSheet>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [starting, setStarting] = useState<TribunalVersion | null>(null);
  const [aiReady, setAiReady] = useState<boolean | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { aiReady?: boolean } | null) => setAiReady(d?.aiReady ?? null))
      .catch(() => setAiReady(null));
    // Next.js keeps this page in memory after leaving it. Switch the start
    // buttons back on, so they work when the user comes back.
    return () => setStarting(null);
  }, []);

  const edited = (Object.keys(initial) as (keyof ChargeSheet)[]).some((k) => sheet[k] !== initial[k]);

  function update(key: keyof ChargeSheet, value: string) {
    setSheet((s) => ({ ...s, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function start(version: TribunalVersion) {
    if (starting) return;
    setFormError(null);

    const check = validateChargeSheet(sheet);
    if (!check.ok) {
      setErrors(check.errors);
      setShowDetails(true);
      setFormError("Some case details need fixing. They are marked in red below.");
      return;
    }

    setStarting(version);
    const choiceShown = new Promise((done) => setTimeout(done, SHOW_CHOICE_MS));
    const result = await startRun(check.value, version);
    if (result.ok) {
      await choiceShown;
      router.push(`/runs/${result.runId}`);
      return;
    }
    if (result.fieldErrors) {
      setErrors(result.fieldErrors);
      setShowDetails(true);
    }
    setFormError(result.message);
    setStarting(null);
  }

  const field = (f: FieldDef) => (
    <label key={f.key} className="flex flex-col gap-1.5">
      <span className="text-[0.95rem] text-parchment-dim">{f.label}</span>
      {f.rows ? (
        <textarea
          rows={f.rows}
          value={sheet[f.key]}
          onChange={(e) => update(f.key, e.target.value)}
          aria-invalid={Boolean(errors[f.key])}
          className="field resize-y leading-relaxed"
        />
      ) : (
        <input
          value={sheet[f.key]}
          onChange={(e) => update(f.key, e.target.value)}
          aria-invalid={Boolean(errors[f.key])}
          className="field"
        />
      )}
      {errors[f.key] && <span className="text-sm text-blood-bright">{errors[f.key]}</span>}
    </label>
  );

  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate className="flex flex-col gap-5">
      {aiReady === false && (
        <p role="status" className="border-l-2 border-gold bg-gold/10 px-4 py-3">
          <strong className="font-semibold">The AI service is not set up yet.</strong>{" "}
          <span className="text-parchment-dim">Trials can start once the AI key is added on the server.</span>
        </p>
      )}
      {formError && (
        <p role="alert" className="border-l-2 border-blood-bright bg-blood/15 px-4 py-3">
          {formError}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {VERSIONS.map((v) => (
          <section
            key={v}
            aria-label={VERSION_INFO[v].name}
            className={`sheet flex flex-col gap-2 p-5 transition-opacity duration-300 motion-reduce:transition-none sm:p-6 ${starting === v ? "chosen" : starting ? "opacity-35" : ""}`}
          >
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-xl tracking-wide text-gold-bright">{VERSION_INFO[v].name}</h2>
              <span role="status" className="smallcaps text-gold-bright">
                {starting === v && "✓ Selected"}
              </span>
            </div>
            <p className="text-lg">{VERSION_INFO[v].llms}</p>
            <p className="mb-2 text-parchment-dim">{VERSION_TEXT[v]}</p>
            <button
              type="button"
              onClick={() => start(v)}
              disabled={starting !== null || aiReady === false}
              className="btn-seal mt-auto w-full text-base"
            >
              {starting === v ? "Starting…" : `Start version ${v}`}
            </button>
          </section>
        ))}
      </div>
      <p className="italic text-ash">
        {aiReady === false
          ? "Waiting for the AI key."
          : "The case, the roles and the rules are the same in both. Usually takes less than a minute."}
      </p>

      <div className="sheet">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          aria-expanded={showDetails}
          className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left sm:px-6 hover:bg-iron-3/40"
        >
          <span>
            <span className="text-parchment">Read or change the case details</span>
            <span className="ml-2 text-sm italic text-ash">
              {edited ? "(you changed it)" : "(optional)"}
            </span>
          </span>
          <span className="text-gold" aria-hidden>
            {showDetails ? "▲" : "▼"}
          </span>
        </button>

        {showDetails && (
          <div className="flex flex-col gap-5 border-t border-rule px-4 pt-5 pb-6 sm:px-6">
            <div className="grid gap-5 md:grid-cols-3">{SHORT.map(field)}</div>
            {LONG.map(field)}
            <p className="text-[0.95rem] text-ash">
              The judges can only answer JUSTIFIED or NOT JUSTIFIED.
            </p>
            {edited && (
              <button
                type="button"
                onClick={() => {
                  setSheet(initial);
                  setErrors({});
                }}
                className="self-start text-sm italic text-ash underline decoration-rule underline-offset-4 hover:text-parchment"
              >
                Undo my changes
              </button>
            )}
          </div>
        )}
      </div>
    </form>
  );
}

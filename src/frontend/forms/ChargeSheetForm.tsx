"use client";

import { useEffect, useState } from "react";
import { CastGroup } from "@/frontend/components/Cast";
import { Imprint, OpenBook, PageTitle, type Spread } from "@/frontend/components/OpenBook";
import { Scene } from "@/frontend/components/Scene";
import { startRun } from "@/frontend/startRun";
import { useGoTo, usePages } from "@/frontend/turnPage";
import type { FieldErrors } from "@/shared/validate";
import { validateChargeSheet } from "@/shared/validate";
import type { ChargeSheet, TribunalVersion } from "@/shared/types";
import { ADVOCATE_KEYS, JUDGE_KEYS, VERSION_INFO, VERSIONS } from "@/shared/types";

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

const DETAILS_PAGE = 2;

// The home page: the case, the choice of version, who takes part, and the
// case details for people who want to read or change them.
export function ChargeSheetForm({ initial }: { initial: ChargeSheet }) {
  const goTo = useGoTo();
  const [sheet, setSheet] = useState<ChargeSheet>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [starting, setStarting] = useState<TribunalVersion | null>(null);
  const [aiReady, setAiReady] = useState<boolean | null>(null);
  const [page, setPage] = usePages();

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
      setPage(DETAILS_PAGE);
      setFormError("Some case details need fixing. They are marked in red.");
      return;
    }

    setStarting(version);
    const result = await startRun(check.value, version);
    if (result.ok) {
      goTo(`/runs/${result.runId}`);
      return;
    }
    if (result.fieldErrors) {
      setErrors(result.fieldErrors);
      setPage(DETAILS_PAGE);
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

  const notices = (
    <>
      {aiReady === false && (
        <p role="status" className="mb-4 border-l-2 border-gold bg-gold/10 px-4 py-3">
          <strong className="font-semibold">The AI service is not set up yet.</strong> Trials can start once the
          AI key is added on the server.
        </p>
      )}
      {formError && (
        <p role="alert" className="mb-4 border-l-2 border-blood-bright bg-blood/10 px-4 py-3">
          {formError}
        </p>
      )}
    </>
  );

  const spreads: Spread[] = [
    {
      id: "case",
      label: "The case",
      tab: "The case",
      left: (
        <div className="flex min-h-full flex-col">
          <Scene className="mb-6 h-36 w-full border border-rule sm:h-48" />
          <PageTitle over={`Case ${sheet.caseId}`}>Was Jon Snow right to kill Daenerys?</PageTitle>
          <p className="text-lg text-parchment-dim">
            Four AI lawyers argue, two for Jon and two against. Then three AI judges each decide on their own.
            You read all three verdicts and make up your own mind.
          </p>
          <p className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-5">
            <button type="button" className="book-link" onClick={() => setPage(1)}>
              Who takes part
            </button>
            <button type="button" className="book-link" onClick={() => setPage(DETAILS_PAGE)}>
              Read or change the case
            </button>
          </p>
        </div>
      ),
      right: (
        <div className="flex min-h-full flex-col">
          <PageTitle>Choose who plays the parts</PageTitle>
          {notices}
          <div className="flex flex-col divide-y divide-rule border-y border-rule">
            {VERSIONS.map((v) => (
              <section key={v} aria-label={VERSION_INFO[v].name} className="py-5">
                <p className="smallcaps text-gold">{VERSION_INFO[v].name}</p>
                <h2 className="font-display text-xl tracking-wide">{VERSION_INFO[v].llms}</h2>
                <p className="mt-1 mb-4 text-parchment-dim">{VERSION_TEXT[v]}</p>
                <button
                  type="button"
                  onClick={() => start(v)}
                  disabled={starting !== null || aiReady === false}
                  className="btn-seal w-full"
                >
                  {starting === v ? "Starting…" : `Start version ${v}`}
                </button>
              </section>
            ))}
          </div>
          <p className="mt-4 text-ash italic">
            {aiReady === false
              ? "Waiting for the AI key."
              : "The case and the rules are the same in both. A trial takes about a minute."}
          </p>
        </div>
      ),
    },
    {
      id: "cast",
      label: "Who takes part",
      tab: "Who takes part",
      left: (
        <>
          <PageTitle>The four lawyers</PageTitle>
          <div className="flex flex-col gap-6">
            <CastGroup title="For Jon" tone="text-steel-bright" keys={ADVOCATE_KEYS.slice(0, 2)} />
            <CastGroup title="Against Jon" tone="text-blood-bright" keys={ADVOCATE_KEYS.slice(2)} />
          </div>
        </>
      ),
      right: (
        <div className="flex min-h-full flex-col">
          <PageTitle>The three judges</PageTitle>
          <CastGroup title="Each decides alone" tone="text-gold" keys={JUDGE_KEYS} />
          <p className="mt-5 text-lg text-parchment-dim">
            No judge sees what another judge wrote. Their verdicts are never added up into one.
          </p>
          <Imprint />
        </div>
      ),
    },
    {
      id: "details",
      label: "The case details",
      tab: "Case details",
      left: (
        <>
          <PageTitle>The case details</PageTitle>
          {notices}
          <p className="mb-5 text-parchment-dim">
            Already filled in. You can change them before you start.
            {edited && (
              <>
                {" "}
                <button
                  type="button"
                  className="book-link"
                  onClick={() => {
                    setSheet(initial);
                    setErrors({});
                    setFormError(null);
                  }}
                >
                  Undo my changes
                </button>
              </>
            )}
          </p>
          <div className="flex flex-col gap-5">
            <div className="grid gap-5 sm:grid-cols-3">{SHORT.map(field)}</div>
            {LONG.slice(0, 3).map(field)}
          </div>
        </>
      ),
      right: (
        <div className="flex flex-col gap-5">
          {LONG.slice(3).map(field)}
          <p className="text-ash">The judges can only answer JUSTIFIED or NOT JUSTIFIED.</p>
          <button type="button" className="btn-seal self-start" onClick={() => setPage(0)}>
            Go to the start page
          </button>
        </div>
      ),
    },
  ];

  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate>
      <OpenBook spreads={spreads} index={page} onTurn={setPage} />
    </form>
  );
}

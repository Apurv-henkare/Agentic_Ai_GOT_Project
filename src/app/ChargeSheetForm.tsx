"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { FieldErrors } from "@/lib/validate";
import { validateChargeSheet } from "@/lib/validate";
import type { ChargeSheet } from "@/types/tribunal";

type FieldDef = { key: keyof ChargeSheet; label: string; rows?: number; hint?: string };

const SHORT: FieldDef[] = [
  { key: "caseId", label: "Case" },
  { key: "defendant", label: "Defendant" },
  { key: "deceased", label: "Deceased" },
];

const LONG: FieldDef[] = [
  { key: "question", label: "The question before the court", rows: 3 },
  { key: "whatHappened", label: "What happened", rows: 2 },
  { key: "agreedFacts", label: "Agreed facts", rows: 12, hint: "What both sides accept as true." },
  { key: "openQuestions", label: "Open questions", rows: 8 },
  { key: "evidenceRules", label: "Rules of evidence", rows: 8 },
];

export function ChargeSheetForm({ initial }: { initial: ChargeSheet }) {
  const router = useRouter();
  const [sheet, setSheet] = useState<ChargeSheet>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [aiReady, setAiReady] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { aiReady?: boolean } | null) => setAiReady(d?.aiReady ?? null))
      .catch(() => setAiReady(null));
  }, []);

  function update(key: keyof ChargeSheet, value: string) {
    setSheet((s) => ({ ...s, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setFormError(null);

    const check = validateChargeSheet(sheet);
    if (!check.ok) {
      setErrors(check.errors);
      setFormError("Some fields need fixing before the court can sit.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chargeSheet: check.value }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        runId?: string;
        error?: string;
        fieldErrors?: FieldErrors;
      };
      if (res.ok && data.runId) {
        router.push(`/runs/${data.runId}`);
        return;
      }
      if (data.fieldErrors) setErrors(data.fieldErrors);
      if (res.status === 401) {
        setFormError("Your session has ended. Log in again to bring a case.");
      } else {
        setFormError(data.error ?? `Something went wrong (${res.status}). Try again.`);
      }
    } catch {
      setFormError("Couldn't reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  const field = (f: FieldDef) => (
    <label key={f.key} className="flex flex-col gap-1.5">
      <span className="smallcaps text-sm text-parchment-dim">{f.label}</span>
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
      {f.hint && !errors[f.key] && <span className="text-sm italic text-ash">{f.hint}</span>}
      {errors[f.key] && <span className="text-sm text-blood-bright">{errors[f.key]}</span>}
    </label>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="sheet flex flex-col gap-6 p-6 md:p-10">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-xl tracking-wider text-gold-bright">The charge sheet</h2>
        <button
          type="button"
          onClick={() => {
            setSheet(initial);
            setErrors({});
          }}
          className="text-sm italic text-ash underline decoration-rule underline-offset-4 hover:text-parchment"
        >
          Restore the original
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-3">{SHORT.map(field)}</div>
      {LONG.map(field)}

      <p className="text-[0.95rem] text-ash">
        Allowed verdicts: <span className="smallcaps text-parchment-dim">Justified</span> or{" "}
        <span className="smallcaps text-parchment-dim">Not justified</span>. These can&apos;t be changed.
      </p>

      <div className="ornament text-xs" aria-hidden>
        ◆
      </div>

      {aiReady === false && (
        <p role="status" className="border-l-2 border-gold bg-gold/10 px-4 py-3">
          <strong className="font-semibold">The AI service is not set up yet.</strong>{" "}
          <span className="text-parchment-dim">
            The court can&apos;t sit until an OpenRouter key and model are added on the server.
          </span>
        </p>
      )}
      {formError && (
        <p role="alert" className="border-l-2 border-blood-bright bg-blood/15 px-4 py-3">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy || aiReady === false} className="btn-seal text-base">
          {busy ? "Summoning…" : "Summon the Tribunal"}
        </button>
        <span className="text-[0.95rem] italic text-ash">
          {aiReady === false
            ? "Waiting for the AI service."
            : "Seven voices, called once each. It takes a minute or two."}
        </span>
      </div>
    </form>
  );
}

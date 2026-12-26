"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { RunSummary } from "@/frontend/runSummary";
import { startRun } from "@/frontend/startRun";
import { VerdictWord } from "@/frontend/views/RunList";
import type { RunRow, TribunalVersion } from "@/shared/types";
import { VERSION_INFO } from "@/shared/types";

// What to do after a trial. It offers the same case in the other version,
// or shows both side by side if the user already ran it. Verdicts are
// listed judge by judge and never added up.
export function WhatNext({ run }: { run: RunRow }) {
  const router = useRouter();
  const [runs, setRuns] = useState<RunSummary[] | null>(null);
  const [starting, setStarting] = useState<TribunalVersion | null>(null);
  const [error, setError] = useState<string | null>(null);

  const other: TribunalVersion = run.version === 1 ? 2 : 1;
  const failed = run.status === "failed";
  const mine = runs?.find((r) => r.id === run.id);
  const twin = runs?.find((r) => r.version === other && r.caseId === run.case_id && r.status === "completed");

  useEffect(() => {
    // Only for the comparison. Without it the suggestion still works.
    fetch("/api/runs", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { runs: RunSummary[] } | null) => setRuns(d?.runs ?? null))
      .catch(() => setRuns(null));
    // Next.js keeps this page in memory after leaving it.
    return () => setStarting(null);
  }, []);

  async function start(version: TribunalVersion) {
    if (starting) return;
    setStarting(version);
    setError(null);
    const result = await startRun(run.charge_sheet, version);
    if (result.ok) return router.push(`/runs/${result.runId}`);
    setError(result.message);
    setStarting(null);
  }

  const startButton = (version: TribunalVersion, label: string) => (
    <button type="button" className="btn-seal self-start" disabled={starting !== null} onClick={() => start(version)}>
      {starting === version ? "Starting…" : label}
    </button>
  );

  return (
    <section aria-labelledby="next" className="sheet flex flex-col gap-4 p-5 sm:p-6">
      <h2 id="next" className="font-display text-xl tracking-wider text-gold-bright">
        {failed ? "Start this trial again" : twin ? "Compare the two versions" : `Now try version ${other}`}
      </h2>

      {error && (
        <p role="alert" className="border-l-2 border-blood-bright bg-blood/15 px-4 py-3">
          {error}
        </p>
      )}

      {failed ? (
        <>
          <p>No verdicts were produced. You can start the same case again.</p>
          {startButton(run.version, `Start version ${run.version} again`)}
        </>
      ) : twin && mine ? (
        <>
          <table className="w-full max-w-2xl text-left">
            <thead>
              <tr className="border-b border-gold/60">
                <th scope="col" className="py-2 pr-3 font-normal text-ash">Judge</th>
                <th scope="col" className="py-2 pr-3 font-normal">{VERSION_INFO[run.version].name} (this trial)</th>
                <th scope="col" className="py-2 font-normal">
                  <Link href={`/runs/${twin.id}`} className="text-gold-bright underline underline-offset-4">
                    {VERSION_INFO[other].name} (latest)
                  </Link>
                </th>
              </tr>
            </thead>
            <tbody>
              {mine.verdicts.map((v, i) => (
                <tr key={v.judge} className="border-b border-rule">
                  <th scope="row" className="whitespace-nowrap py-2 pr-3 font-normal text-ash">{v.judge}</th>
                  <td className="py-2 pr-3"><VerdictWord entry={v} /></td>
                  <td className="py-2"><VerdictWord entry={twin.verdicts[i]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-parchment-dim">
            Each verdict stands alone. An AI can answer differently each time, so a change may not come from the
            different AI models.
          </p>
          {startButton(other, `Start version ${other} again`)}
        </>
      ) : (
        <>
          <p className="text-parchment-dim">
            {other === 2
              ? "In this trial one AI model played everyone. Would seven different AI models decide the same?"
              : "In this trial seven different AI models played the parts. Would a single AI model decide the same?"}{" "}
            The case and the rules stay the same.
          </p>
          {startButton(other, `Start version ${other} with this case`)}
        </>
      )}
    </section>
  );
}

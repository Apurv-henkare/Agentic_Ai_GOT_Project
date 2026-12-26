"use client";

import { useEffect, useState } from "react";
import { PageTitle } from "@/frontend/components/OpenBook";
import type { RunSummary } from "@/frontend/runSummary";
import { startRun } from "@/frontend/startRun";
import { BookLink, useGoTo } from "@/frontend/turnPage";
import { VerdictWord } from "@/frontend/views/RunList";
import type { RunRow, TribunalVersion } from "@/shared/types";
import { VERSION_INFO } from "@/shared/types";

// The end of a trial: what to do next. It offers the same case in the
// other version, or shows both side by side if the user already ran it.
export function LastPage({ run }: { run: RunRow }) {
  const goTo = useGoTo();
  const [runs, setRuns] = useState<RunSummary[] | null>(null);
  const [starting, setStarting] = useState<TribunalVersion | null>(null);
  const [error, setError] = useState<string | null>(null);

  const other: TribunalVersion = run.version === 1 ? 2 : 1;
  const failed = run.status === "failed";
  const mine = runs?.find((r) => r.id === run.id);
  const twin = runs?.find((r) => r.version === other && r.caseId === run.case_id && r.status === "completed");

  useEffect(() => {
    // Only for the comparison. Without it the page still works.
    fetch("/api/runs", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { runs: RunSummary[] } | null) => setRuns(d?.runs ?? null))
      .catch(() => setRuns(null));
    return () => setStarting(null);
  }, []);

  async function start(version: TribunalVersion) {
    if (starting) return;
    setStarting(version);
    setError(null);
    const result = await startRun(run.charge_sheet, version);
    if (result.ok) return goTo(`/runs/${result.runId}`);
    setError(result.message);
    setStarting(null);
  }

  const startButton = (version: TribunalVersion, label: string) => (
    <button type="button" className="btn-seal" disabled={starting !== null} onClick={() => start(version)}>
      {starting === version ? "Starting…" : label}
    </button>
  );

  return (
    <div className="flex flex-col gap-5">
      <PageTitle over="What next">
        {failed ? "This trial failed" : twin ? "Compare the two versions" : `Now try version ${other}`}
      </PageTitle>

      {error && (
        <p role="alert" className="border-l-2 border-blood-bright bg-blood/10 px-4 py-3">
          {error}
        </p>
      )}

      {failed ? (
        <>
          <p className="text-lg">No verdicts were produced. You can start the same case again.</p>
          <div>{startButton(run.version, `Start version ${run.version} again`)}</div>
        </>
      ) : twin && mine ? (
        <>
          <table className="w-full text-left text-lg">
            <thead>
              <tr className="border-b border-gold text-base">
                <th scope="col" className="py-2 font-normal text-ash">Judge</th>
                <th scope="col" className="py-2 font-normal">{VERSION_INFO[run.version].name} (this trial)</th>
                <th scope="col" className="py-2 font-normal">
                  <BookLink href={`/runs/${twin.id}`} className="book-link">{VERSION_INFO[other].name} (latest)</BookLink>
                </th>
              </tr>
            </thead>
            <tbody>
              {mine.verdicts.map((v, i) => (
                <tr key={v.judge} className="border-b border-rule">
                  <th scope="row" className="py-2 font-normal text-ash">{v.judge}</th>
                  <td className="py-2"><VerdictWord entry={v} /></td>
                  <td className="py-2"><VerdictWord entry={twin.verdicts[i]} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-parchment-dim">
            Each verdict stands alone. An AI can answer differently each time, so a change may not come from the
            different AI models.
          </p>
          <div>{startButton(other, `Start version ${other} again`)}</div>
        </>
      ) : (
        <>
          <p className="text-lg">
            {other === 2
              ? "In this trial one AI model played everyone. Would seven different AI models decide the same?"
              : "In this trial seven different AI models played the parts. Would a single AI model decide the same?"}
          </p>
          <p className="text-parchment-dim">The case and the rules stay the same.</p>
          <div>{startButton(other, `Start version ${other} with this case`)}</div>
        </>
      )}

      <p className="flex flex-wrap gap-x-6 gap-y-2 border-t border-rule pt-4">
        <BookLink direction="back" href="/" className="book-link">Start from the first page</BookLink>
        <BookLink direction="back" href="/runs" className="book-link">See my trials</BookLink>
      </p>
    </div>
  );
}

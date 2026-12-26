"use client";

import { useEffect, useState } from "react";
import { FacingPage, OpenBook, PageTitle, type Spread } from "@/frontend/components/OpenBook";
import { BookLink, usePages } from "@/frontend/turnPage";
import type { RunSummary } from "@/frontend/runSummary";
import type { RunStatus } from "@/shared/types";
import { VERSION_INFO } from "@/shared/types";

const PER_PAGE = 5;

const STATUS_LABEL: Record<RunStatus, [string, string]> = {
  running: ["Running", "text-gold-bright"],
  completed: ["Completed", "text-moss"],
  partial: ["Partly failed", "text-gold-bright"],
  failed: ["Failed", "text-blood-bright"],
};

export function RunList() {
  const [runs, setRuns] = useState<RunSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = usePages();

  useEffect(() => {
    fetch("/api/runs", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error(r.status === 401 ? "Your session has ended. Log in again." : "Couldn't load your trials. Refresh to try again.");
        return r.json();
      })
      .then((d: { runs: RunSummary[] }) => {
        setRuns(d.runs);
        setError(null);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  const intro = (
    <>
      <PageTitle>My trials</PageTitle>
      <p className="text-lg text-parchment-dim">
        Every trial you started, newest first. Open one to read its verdicts and arguments again.
      </p>
      <BookLink href="/" direction="back" className="btn-seal mt-6 inline-block">
        Start a new trial
      </BookLink>
      <FacingPage>See my trials</FacingPage>
    </>
  );

  const pages: RunSummary[][] = [];
  for (let i = 0; i < (runs?.length ?? 0); i += PER_PAGE) pages.push(runs!.slice(i, i + PER_PAGE));

  const spreads: Spread[] = [
    {
      id: "first",
      label: "My trials",
      left: intro,
      right: error ? (
        <p role="alert" className="border-l-2 border-blood-bright bg-blood/10 px-4 py-3">{error}</p>
      ) : !runs ? (
        <p className="text-ash italic">Loading…</p>
      ) : runs.length === 0 ? (
        <p className="text-lg text-parchment-dim">You haven&apos;t started any trials yet.</p>
      ) : (
        <Entries runs={pages[0]} />
      ),
    },
  ];
  for (let i = 1; i < pages.length; i += 2) {
    spreads.push({
      id: `more-${i}`,
      label: "Older trials",
      left: <Entries runs={pages[i]} />,
      right: pages[i + 1] ? <Entries runs={pages[i + 1]} /> : null,
    });
  }

  return <OpenBook spreads={spreads} index={Math.min(page, spreads.length - 1)} onTurn={setPage} />;
}

function Entries({ runs }: { runs: RunSummary[] }) {
  return (
    <ol className="divide-y divide-rule border-y border-rule">
      {runs.map((run) => {
        const [label, tone] = STATUS_LABEL[run.status];
        return (
          <li key={run.id}>
            <BookLink href={`/runs/${run.id}`} className="block px-1 py-3 hover:bg-iron-3/60">
              <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="text-lg">
                  {VERSION_INFO[run.version].name}
                  <span className="text-parchment-dim"> · {VERSION_INFO[run.version].llms}</span>
                </span>
                <span className={`smallcaps ${tone}`}>{label}</span>
              </span>
              <span className="block text-sm text-ash">
                {new Date(run.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })} ·{" "}
                {run.caseId}
              </span>
              <span className="mt-1 flex flex-wrap gap-x-4 text-[0.95rem]">
                {run.verdicts.map((v) => (
                  <span key={v.judge}>
                    <span className="text-ash">{v.judge}:</span> <VerdictWord entry={v} />
                  </span>
                ))}
              </span>
            </BookLink>
          </li>
        );
      })}
    </ol>
  );
}

export function VerdictWord({ entry }: { entry: { status: string; verdict: string | null } }) {
  if (entry.verdict) {
    return (
      <span className={entry.verdict === "NOT JUSTIFIED" ? "text-blood-bright" : "text-steel-bright"}>
        {entry.verdict.toLowerCase()}
      </span>
    );
  }
  return (
    <span className="text-ash italic">
      {entry.status === "failed" ? "failed" : entry.status === "skipped" ? "not run" : "…"}
    </span>
  );
}

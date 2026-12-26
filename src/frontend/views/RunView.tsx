"use client";

import { useEffect, useState } from "react";
import { AgentEmblem, Seal } from "@/frontend/components/Emblems";
import { OpenBook, PageTitle, Passage, type Spread } from "@/frontend/components/OpenBook";
import { BookLink, usePages } from "@/frontend/turnPage";
import { LastPage } from "@/frontend/views/LastPage";
import type {
  AdvocateKey,
  AdvocateOutput,
  AgentKey,
  JudgeKey,
  JudgeOutput,
  OutputRow,
  RunRow,
  RunStatus,
} from "@/shared/types";
import { ADVOCATE_KEYS, AGENTS, JUDGE_KEYS, VERSION_INFO } from "@/shared/types";

type RunData = { run: RunRow; outputs: OutputRow[] };

const POLL_MS = 2000;

// The pages of a trial, in order.
const OVERVIEW = 0;
const VERDICTS = 1;
const pageOf = (agent: AgentKey) =>
  agent.startsWith("judge_")
    ? 2 + JUDGE_KEYS.indexOf(agent as JudgeKey)
    : 2 + JUDGE_KEYS.length + ADVOCATE_KEYS.indexOf(agent as AdvocateKey);

export function RunView({ id }: { id: string }) {
  const [data, setData] = useState<RunData | null>(null);
  const [problem, setProblem] = useState<"not-found" | "signed-out" | "offline" | null>(null);
  const [page, turnTo, current] = usePages(OVERVIEW);

  useEffect(() => {
    let stopped = false;
    let watched = false;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const res = await fetch(`/api/runs/${id}`, { cache: "no-store" });
        if (stopped) return;
        if (res.status === 404) return setProblem("not-found");
        if (res.status === 401) return setProblem("signed-out");
        if (!res.ok) throw new Error(String(res.status));
        const next = (await res.json()) as RunData;
        if (stopped) return;
        setData(next);
        setProblem(null);
        if (next.run.status === "running") {
          watched = true;
          timer = setTimeout(poll, POLL_MS);
        } else if (watched && next.run.status !== "failed") {
          // The user watched it finish: turn to the verdicts, unless they
          // already turned to another page.
          if (current.current === OVERVIEW) turnTo(VERDICTS);
        }
      } catch {
        if (stopped) return;
        setProblem("offline");
        timer = setTimeout(poll, POLL_MS * 2);
      }
    }
    poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [id, turnTo, current]);

  if (problem === "not-found") {
    return (
      <Notice title="Trial not found">
        This trial doesn&apos;t exist, or it belongs to someone else.{" "}
        <BookLink direction="back" href="/runs" className="book-link">Go to my trials</BookLink>.
      </Notice>
    );
  }
  if (problem === "signed-out") {
    return (
      <Notice title="You've been logged out">
        <BookLink href="/login" className="book-link">Log in again</BookLink> to see this trial.
      </Notice>
    );
  }
  if (!data) return <Notice title="The trial">Loading…</Notice>;

  const { run } = data;
  const byAgent = Object.fromEntries(data.outputs.map((o) => [o.agent, o])) as Partial<Record<AgentKey, OutputRow>>;

  const spreads: Spread[] = [
    {
      id: "overview",
      label: "The trial",
      tab: "The trial",
      left: <Overview run={run} />,
      right: <Contents byAgent={byAgent} onOpen={(agent) => turnTo(pageOf(agent))} />,
    },
    {
      id: "verdicts",
      label: "The verdicts",
      tab: "Verdicts",
      ...verdictSpread(byAgent, (agent) => turnTo(pageOf(agent))),
    },
    ...JUDGE_KEYS.map((agent, i): Spread => ({
      id: agent,
      label: AGENTS[agent].name,
      tab: i === 0 ? "Judges" : undefined,
      ...judgeSpread(agent, byAgent[agent]),
    })),
    ...ADVOCATE_KEYS.map((agent, i): Spread => ({
      id: agent,
      label: AGENTS[agent].name,
      tab: i === 0 ? "Lawyers" : undefined,
      ...advocateSpread(agent, byAgent[agent]),
    })),
    {
      id: "end",
      label: "What next",
      tab: "What next",
      left: run.status === "failed" ? (
        <>
          <PageTitle over="The end of the trial">No verdicts this time</PageTitle>
          <p className="text-lg">{run.error ?? "This run failed before the judges could decide."}</p>
          <p className="mt-4 text-lg">A failure is never shown as a verdict.</p>
        </>
      ) : (
        <>
          <PageTitle over="The end of the trial">The judgment is yours</PageTitle>
          <p className="text-lg">
            The lawyers argued and each judge ruled alone. Their verdicts are separate and are not combined.
          </p>
          <p className="mt-4 text-lg">Which argument convinced you? Turn back to any page to read it again.</p>
          <p className="mt-6">
            <button type="button" className="book-link" onClick={() => turnTo(VERDICTS)}>
              Back to the verdicts
            </button>
          </p>
        </>
      ),
      right:
        run.status === "running" ? (
          <p className="text-lg text-ash italic">The trial is still running. Come back here when it ends.</p>
        ) : (
          <LastPage run={run} />
        ),
    },
  ];

  return (
    <>
      {problem === "offline" && (
        <p role="status" className="fixed inset-x-0 top-0 z-10 bg-iron-3 px-4 py-2 text-center">
          Lost connection. Retrying…
        </p>
      )}
      <OpenBook spreads={spreads} index={page} onTurn={turnTo} />
    </>
  );
}

function fmt(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <OpenBook
      spreads={[
        {
          id: "notice",
          label: title,
          left: <PageTitle>{title}</PageTitle>,
          right: <p className="text-lg">{children}</p>,
        },
      ]}
    />
  );
}

const STATUS_TEXT: Record<RunStatus, { label: string; tone: string; text: string }> = {
  running: {
    label: "Running",
    tone: "border-gold bg-gold/10",
    text: "The lawyers speak first, then the judges decide. The book turns to the verdicts by itself.",
  },
  completed: { label: "Completed", tone: "border-moss bg-moss/10", text: "All three judges have decided." },
  partial: {
    label: "Partly failed",
    tone: "border-gold bg-gold/10",
    text: "At least one judge failed. The other verdicts can still be read.",
  },
  failed: {
    label: "Failed",
    tone: "border-blood-bright bg-blood/10",
    text: "This run failed: no verdicts were produced.",
  },
};

// Left page of the first opening: which trial this is and how it stands.
function Overview({ run }: { run: RunRow }) {
  const status = STATUS_TEXT[run.status];
  // The question can be long: its first sentence is the title, the rest
  // follows as text.
  const [, title, rest] = /^([\s\S]*?[?.!])(?:\s+([\s\S]*))?$/.exec(run.charge_sheet.question) ?? [
    "",
    run.charge_sheet.question,
    "",
  ];
  return (
    <div className="flex min-h-full flex-col">
      <PageTitle over={`${VERSION_INFO[run.version].name} · ${VERSION_INFO[run.version].llms}`}>{title}</PageTitle>
      {rest && <p className="mb-5 text-lg text-parchment-dim">{rest}</p>}
      <div role="status" className={`border-l-2 px-4 py-3 ${status.tone}`}>
        <p className={`smallcaps text-lg ${run.status === "running" ? "candle" : ""}`}>{status.label}</p>
        <p>{status.text}</p>
        {run.error && run.status === "failed" && <p className="mt-1 font-medium">{run.error}</p>}
      </div>
      <p className="mt-auto pt-6 text-sm text-ash">
        Case {run.case_id} · run {run.id.slice(0, 8)} · {run.model ?? "7 different LLMs"}
        <br />
        Started {fmt(run.created_at)}
        {run.finished_at && <> · finished {fmt(run.finished_at)}</>}
      </p>
    </div>
  );
}

const TONE: Record<string, string> = {
  Defence: "text-steel-bright",
  Prosecution: "text-blood-bright",
  Judge: "text-gold",
};

type ByAgent = Partial<Record<AgentKey, OutputRow>>;
type Open = (agent: AgentKey) => void;

// Right page: all 7 participants with their progress. Each opens a page.
function Contents({ byAgent, onOpen }: { byAgent: ByAgent; onOpen: Open }) {
  const groups: { title: string; keys: readonly AgentKey[] }[] = [
    { title: "The lawyers", keys: ADVOCATE_KEYS },
    { title: "The judges", keys: JUDGE_KEYS },
  ];
  return (
    <div className="flex flex-col gap-5">
      {groups.map((g) => (
        <section key={g.title}>
          <h2 className="smallcaps text-lg text-gold">{g.title}</h2>
          <ul className="mt-1 divide-y divide-rule border-y border-rule">
            {g.keys.map((agent) => (
              <li key={agent} className={byAgent[agent]?.status === "running" ? "speaking" : ""}>
                <button
                  type="button"
                  onClick={() => onOpen(agent)}
                  className="flex w-full cursor-pointer items-center gap-3 px-1 py-2 text-left hover:bg-iron-3/60"
                >
                  <AgentEmblem agent={agent} className={`h-8 w-8 shrink-0 ${TONE[AGENTS[agent].side]}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block leading-tight">{AGENTS[agent].name}</span>
                    <span className="block text-sm break-words text-ash">{byAgent[agent]?.model}</span>
                  </span>
                  <StateTag output={byAgent[agent]} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function StateTag({ output }: { output: OutputRow | undefined }) {
  const map = {
    pending: ["Waiting", "text-ash"],
    running: ["Working…", "text-gold-bright candle"],
    ok: ["Done", "text-moss"],
    failed: ["Failed", "text-blood-bright"],
    skipped: ["Not run", "text-ash"],
  } as const;
  const [label, tone] = map[output?.status ?? "pending"];
  return <span className={`smallcaps shrink-0 ${tone}`}>{label}</span>;
}

// Why there is no answer to read: failed, not run, or not there yet.
function NoAnswer({ output }: { output: OutputRow | undefined }) {
  if (output?.status === "failed") {
    return (
      <p className="border-l-2 border-blood-bright bg-blood/10 px-4 py-3">
        <strong className="font-semibold">Failed:</strong> {output.error ?? "no reason was recorded."}
      </p>
    );
  }
  if (output?.status === "skipped") return <p className="text-lg text-ash italic">{output.error ?? "Not run."}</p>;
  return (
    <p className="text-lg text-ash italic">
      {output?.status === "running" ? "Working on it. The answer will appear here." : "Waiting to start."}
    </p>
  );
}

function JudgeSeal({ agent, content }: { agent: JudgeKey; content: JudgeOutput | null }) {
  // The key restarts the stamp when the verdict arrives.
  return (
    <Seal
      key={content ? "stamped" : "blank"}
      letter={agent.slice(-1).toUpperCase()}
      tone={content ? (content.verdict === "NOT JUSTIFIED" ? "blood" : "steel") : "ash"}
      className={content ? "stamp" : ""}
    />
  );
}

function VerdictText({ verdict }: { verdict: JudgeOutput["verdict"] }) {
  return (
    <p
      className={`font-display text-xl tracking-[0.04em] 2xl:text-2xl ${verdict === "NOT JUSTIFIED" ? "text-blood-bright" : "text-steel-bright"}`}
    >
      {verdict}
    </p>
  );
}

const judgeAnswer = (o: OutputRow | undefined) => (o?.status === "ok" ? (o.content as JudgeOutput) : null);

// Four columns over the two pages: the three verdicts side by side, never
// combined, and the reader's own judgment last.
function verdictSpread(byAgent: ByAgent, onOpen: Open) {
  const column = (agent: JudgeKey) => {
    const output = byAgent[agent];
    const content = judgeAnswer(output);
    return (
      <section key={agent} aria-label={AGENTS[agent].name} className="flex min-w-0 flex-col gap-4">
        <div className="flex items-center gap-3 xl:min-h-20">
          <JudgeSeal agent={agent} content={content} />
          <div className="min-w-0">
            <h2 className="font-display text-lg tracking-wide">{AGENTS[agent].name}</h2>
            <p className="text-sm leading-snug text-parchment-dim italic">{AGENTS[agent].epithet}</p>
          </div>
        </div>
        {content ? (
          <>
            <VerdictText verdict={content.verdict} />
            <Passage title="Main rule used">{content.mainPrinciple}</Passage>
            <button type="button" onClick={() => onOpen(agent)} className="book-link w-fit py-1 text-left">
              Read the full ruling<span className="sr-only"> of {AGENTS[agent].name}</span> ▸
            </button>
          </>
        ) : (
          <NoAnswer output={output} />
        )}
        {output && <p className="text-sm break-words text-ash">Played by {output.model}</p>}
      </section>
    );
  };
  return {
    left: (
      <>
        <PageTitle over="Each judge decided alone">What the judges decided</PageTitle>
        <div className="grid gap-8 sm:grid-cols-2">
          {column("judge_a")}
          {column("judge_b")}
        </div>
      </>
    ),
    right: (
      <>
        {/* Keeps the third column level with the first two. */}
        <div className="invisible wide-only" aria-hidden>
          <PageTitle over="&nbsp;">&nbsp;</PageTitle>
        </div>
        <div className="grid gap-8 sm:grid-cols-2">
          {column("judge_c")}
          <section aria-label="Your judgment" className="border-t border-gold pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
            <h2 className="font-display text-lg tracking-wide">And you?</h2>
            <p className="mt-3 text-lg italic text-parchment-dim">
              These verdicts are separate. They are not combined. The judgment is yours.
            </p>
            <button type="button" onClick={() => onOpen("jon_snow")} className="book-link mt-4 py-1 text-left">
              Read what the lawyers said ▸
            </button>
          </section>
        </div>
      </>
    ),
  };
}

function Who({ agent, output, mark }: { agent: AgentKey; output: OutputRow | undefined; mark: React.ReactNode }) {
  const info = AGENTS[agent];
  const over = info.side === "Judge" ? "Judge" : info.side === "Defence" ? "Defence, for Jon" : "Prosecution, against Jon";
  return (
    <header className="mb-5 flex items-center gap-4 border-b border-rule pb-4">
      {mark}
      <div className="min-w-0">
        <p className={`smallcaps ${TONE[info.side]}`}>{over}</p>
        <h1 className="font-display text-2xl leading-tight tracking-wide">{info.name}</h1>
        <p className="text-parchment-dim italic">{info.epithet}</p>
        {output && <p className="text-sm break-words text-ash">Played by {output.model}</p>}
      </div>
    </header>
  );
}

function Numbered({ items }: { items: string[] }) {
  return (
    <ol className="ml-5 list-decimal space-y-2 marker:text-gold">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ol>
  );
}

function Objection({ objection, answer }: { objection: string; answer: string }) {
  return (
    <Passage title="Best argument against, and the reply">
      <p>{objection}</p>
      <p className="mt-3 border-l-2 border-gold pl-4">
        <span className="smallcaps text-gold">Reply</span> {answer}
      </p>
    </Passage>
  );
}

// A judge's full ruling across two pages.
function judgeSpread(agent: JudgeKey, output: OutputRow | undefined) {
  const content = judgeAnswer(output);
  const who = <Who agent={agent} output={output} mark={<JudgeSeal agent={agent} content={content} />} />;
  if (!content) return { left: who, right: <NoAnswer output={output} /> };
  return {
    left: (
      <>
        {who}
        <div className="flex flex-col gap-5">
          <VerdictText verdict={content.verdict} />
          <Passage title="Main rule used">{content.mainPrinciple}</Passage>
          <Passage title="Reasons">
            <Numbered items={content.reasons} />
          </Passage>
        </div>
      </>
    ),
    right: (
      <div className="flex flex-col gap-7">
        <Objection {...content.strongestObjection} />
        <Passage title="What could change the answer">{content.doubt}</Passage>
      </div>
    ),
  };
}

// A lawyer's full argument across two pages.
function advocateSpread(agent: AdvocateKey, output: OutputRow | undefined) {
  const content = output?.status === "ok" ? (output.content as AdvocateOutput) : null;
  const emblem = <AgentEmblem agent={agent} className={`h-14 w-14 shrink-0 ${TONE[AGENTS[agent].side]}`} />;
  const who = <Who agent={agent} output={output} mark={emblem} />;
  if (!content) return { left: who, right: <NoAnswer output={output} /> };
  return {
    left: (
      <>
        {who}
        <div className="flex flex-col gap-5">
          <p className="text-xl leading-relaxed">{content.position}</p>
          <Passage title="Main points">
            <Numbered items={content.points} />
          </Passage>
        </div>
      </>
    ),
    right: (
      <div className="flex flex-col gap-7">
        <Objection {...content.strongestPointAgainst} />
        <Passage title="What they are unsure about">{content.doubt}</Passage>
        <Passage title="Closing words">
          <p className="italic">{content.closing}</p>
        </Passage>
      </div>
    ),
  };
}

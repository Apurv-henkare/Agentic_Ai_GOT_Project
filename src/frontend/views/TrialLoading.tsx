import { AgentEmblem } from "@/frontend/components/Emblems";
import type { AgentKey, OutputRow, RunRow } from "@/shared/types";
import { ADVOCATE_KEYS, AGENT_KEYS, AGENTS, JUDGE_KEYS, VERSION_INFO } from "@/shared/types";

const isDone = (o: OutputRow | undefined) => o !== undefined && o.status !== "pending" && o.status !== "running";

const STATUS_WORD: Record<OutputRow["status"], string> = {
  pending: "Waiting",
  running: "Working…",
  ok: "Ready",
  failed: "Failed",
  skipped: "Not run",
};

// What the user sees while a trial runs. Every line and the bar follow the
// real state of the 7 calls; nothing here is timed or guessed.
export function TrialLoading({
  run,
  byAgent,
  offline,
}: {
  run: RunRow;
  byAgent: Record<AgentKey, OutputRow>;
  offline: boolean;
}) {
  const done = AGENT_KEYS.filter((k) => isDone(byAgent[k])).length;
  const lawyersDone = ADVOCATE_KEYS.every((k) => isDone(byAgent[k]));

  return (
    <section
      aria-labelledby="loading-title"
      className="rise mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center gap-8 text-center"
    >
      <div>
        <p className="smallcaps text-gold">
          {VERSION_INFO[run.version].name} · {VERSION_INFO[run.version].llms}
        </p>
        <h1 id="loading-title" className="mt-2 font-display text-2xl tracking-wide md:text-3xl">
          The trial is under way
        </h1>
        <p role="status" className="mt-3 text-lg text-parchment-dim">
          {offline
            ? "Lost connection. Retrying…"
            : lawyersDone
              ? "The three judges are deciding, each alone."
              : "The four lawyers are arguing the case."}
        </p>
      </div>

      <div className="w-full max-w-md">
        <div
          role="progressbar"
          aria-label="Answers ready"
          aria-valuemin={0}
          aria-valuemax={AGENT_KEYS.length}
          aria-valuenow={done}
          className="h-1.5 overflow-hidden rounded-full bg-iron-3"
        >
          <div
            className="h-full bg-gold transition-[width] duration-700 motion-reduce:transition-none"
            style={{ width: `${(done / AGENT_KEYS.length) * 100}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-ash">
          {done} of {AGENT_KEYS.length} answers ready
        </p>
      </div>

      <div className="flex w-full flex-col gap-6">
        <Row title="The lawyers" keys={ADVOCATE_KEYS} byAgent={byAgent} columns="grid-cols-2 sm:grid-cols-4" />
        <Row title="The judges" keys={JUDGE_KEYS} byAgent={byAgent} columns="grid-cols-3" />
      </div>

      <p className="text-ash italic">Usually takes less than a minute. The results open here by themselves.</p>
    </section>
  );
}

function Row({
  title,
  keys,
  byAgent,
  columns,
}: {
  title: string;
  keys: readonly AgentKey[];
  byAgent: Record<AgentKey, OutputRow>;
  columns: string;
}) {
  return (
    <div>
      <h2 className="smallcaps text-sm text-gold">{title}</h2>
      <ul className={`mt-3 grid gap-4 ${columns}`}>
        {keys.map((key) => {
          const status = byAgent[key]?.status ?? "pending";
          const tone =
            status === "ok"
              ? "text-gold-bright"
              : status === "failed"
                ? "text-blood-bright"
                : status === "running"
                  ? "text-parchment candle"
                  : "text-ash";
          return (
            <li key={key} className="flex flex-col items-center gap-1.5">
              <AgentEmblem agent={key} className={`h-11 w-11 ${tone}`} />
              <span className="leading-tight">{AGENTS[key].name}</span>
              <span className={`smallcaps text-sm ${status === "failed" ? "text-blood-bright" : "text-parchment-dim"}`}>
                {STATUS_WORD[status]}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

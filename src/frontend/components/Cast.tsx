import { AgentEmblem } from "@/frontend/components/Emblems";
import type { AgentKey } from "@/shared/types";
import { ADVOCATE_KEYS, AGENTS, JUDGE_KEYS } from "@/shared/types";

const GROUPS: { title: string; tone: string; keys: readonly AgentKey[] }[] = [
  { title: "For Jon", tone: "text-steel-bright", keys: ADVOCATE_KEYS.slice(0, 2) },
  { title: "Against Jon", tone: "text-blood-bright", keys: ADVOCATE_KEYS.slice(2) },
  { title: "The judges", tone: "text-gold-bright", keys: JUDGE_KEYS },
];

// Who takes part: the 4 lawyers and the 3 judges, each with an emblem.
export function Cast() {
  return (
    <section aria-label="Who takes part" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_2fr_3fr]">
      {GROUPS.map((group, g) => (
        <div
          key={group.title}
          className={`sheet rise p-4 ${g === 2 ? "sm:col-span-2 lg:col-span-1" : ""}`}
          style={{ animationDelay: `${g * 120}ms` }}
        >
          <h2 className={`smallcaps text-center text-sm ${group.tone}`}>{group.title}</h2>
          <ul className={`mt-3 grid gap-2 ${group.keys.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {group.keys.map((key) => (
              <li key={key} className="cast-member flex flex-col items-center gap-1.5 text-center">
                <AgentEmblem agent={key} className={`h-11 w-11 ${group.tone}`} />
                <span className="text-[0.95rem] leading-tight">{AGENTS[key].name}</span>
                <span className="text-xs leading-tight italic text-ash">{AGENTS[key].epithet}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

import { AgentEmblem } from "@/frontend/components/Emblems";
import type { AgentKey } from "@/shared/types";
import { AGENTS } from "@/shared/types";

// A group of participants, each with an emblem and what they stand for.
export function CastGroup({ title, tone, keys }: { title: string; tone: string; keys: readonly AgentKey[] }) {
  return (
    <section>
      <h2 className={`smallcaps text-lg ${tone}`}>{title}</h2>
      <ul className="mt-2 divide-y divide-rule border-y border-rule">
        {keys.map((key) => (
          <li key={key} className="cast-member flex items-center gap-4 py-3">
            <AgentEmblem agent={key} className={`h-11 w-11 shrink-0 ${tone}`} />
            <span>
              <span className="block text-lg leading-tight">{AGENTS[key].name}</span>
              <span className="text-parchment-dim italic">{AGENTS[key].epithet}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

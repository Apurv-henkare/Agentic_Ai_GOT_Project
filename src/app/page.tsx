import { CrownEmblem, SwordEmblem } from "@/components/Emblems";
import { loadDefaultChargeSheet } from "@/lib/prompts";
import { AGENTS, ADVOCATE_KEYS, JUDGE_KEYS } from "@/types/tribunal";
import { ChargeSheetForm } from "./ChargeSheetForm";

// The default charge sheet comes from prompts/charge-sheet.md. It does
// not depend on the request, so it is cached into the static shell.
async function getDefaultSheet() {
  "use cache";
  return loadDefaultChargeSheet();
}

export default async function Home() {
  const sheet = await getDefaultSheet();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <section className="mb-10 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="smallcaps text-gold">Case {sheet.caseId}</p>
          <h1 className="mt-1 font-display text-3xl leading-snug tracking-wide md:text-4xl">
            Was Jon Snow justified?
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-parchment-dim">
            Read the charge sheet. Change it if you think the record is unfair. Then summon the
            court: four advocates speak, and three judges rule without hearing one another.
          </p>
        </div>
        <Bench />
      </section>

      <ChargeSheetForm initial={sheet} />
    </main>
  );
}

// Who will be in the room, in the order they are called.
function Bench() {
  const row = (keys: readonly (keyof typeof AGENTS)[]) =>
    keys.map((k) => (
      <li key={k} className="whitespace-nowrap">
        {AGENTS[k].name}
      </li>
    ));
  return (
    <aside className="grid grid-cols-3 gap-6 border-l border-rule pl-6 text-[0.95rem]">
      <div>
        <p className="mb-1 flex items-center gap-1.5 smallcaps text-steel-bright">
          <SwordEmblem className="h-4 w-4" /> Defence
        </p>
        <ul className="text-parchment-dim">{row(ADVOCATE_KEYS.slice(0, 2))}</ul>
      </div>
      <div>
        <p className="mb-1 flex items-center gap-1.5 smallcaps text-blood-bright">
          <CrownEmblem className="h-4 w-4" /> Prosecution
        </p>
        <ul className="text-parchment-dim">{row(ADVOCATE_KEYS.slice(2))}</ul>
      </div>
      <div>
        <p className="mb-1 smallcaps text-gold">The bench</p>
        <ul className="text-parchment-dim">
          {JUDGE_KEYS.map((k) => (
            <li key={k} className="whitespace-nowrap">
              {AGENTS[k].name}{" "}
              <span className="text-ash">· {AGENTS[k].epithet.split("after ")[1]}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

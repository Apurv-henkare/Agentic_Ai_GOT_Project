import { loadDefaultChargeSheet } from "@/backend/tribunal/promptFiles";
import { Cast } from "@/frontend/components/Cast";
import { Scene } from "@/frontend/components/Scene";
import { ChargeSheetForm } from "@/frontend/forms/ChargeSheetForm";

// The default charge sheet comes from prompts/charge-sheet.md. It does
// not depend on the request, so it is cached into the static shell.
async function getDefaultSheet() {
  "use cache";
  return loadDefaultChargeSheet();
}

export default async function Home() {
  const sheet = await getDefaultSheet();

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
      <Scene className="sheet h-32 w-full sm:h-44 lg:h-52" />
      <p className="smallcaps mt-6 text-gold">Case {sheet.caseId}</p>
      <h1 className="mt-1 torchlit font-display text-2xl leading-snug tracking-wide sm:text-3xl md:text-4xl">
        Was Jon Snow right to kill Daenerys?
      </h1>
      <ol className="mt-5 space-y-1.5 text-lg text-parchment-dim">
        <li>
          <span className="text-gold">1.</span> The case is already filled in. You don&apos;t need to
          write or upload anything.
        </li>
        <li>
          <span className="text-gold">2.</span> Pick <span className="text-parchment">version 1</span> or{" "}
          <span className="text-parchment">version 2</span>. Four lawyers argue, two for Jon and two against.
        </li>
        <li>
          <span className="text-gold">3.</span> Three judges each decide on their own. You see all three
          answers side by side.
        </li>
      </ol>

      <div className="mt-8">
        <ChargeSheetForm initial={sheet} />
      </div>

      <div className="mt-10">
        <Cast />
      </div>
    </main>
  );
}

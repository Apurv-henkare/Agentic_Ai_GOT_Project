import { loadDefaultChargeSheet } from "@/backend/tribunal/promptFiles";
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
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
      <p className="smallcaps text-gold">Case {sheet.caseId}</p>
      <h1 className="mt-1 font-display text-3xl leading-snug tracking-wide md:text-4xl">
        Was Jon Snow right to kill Daenerys?
      </h1>
      <ol className="mt-5 space-y-1.5 text-lg text-parchment-dim">
        <li>
          <span className="text-gold">1.</span> The case is already filled in. You don&apos;t need to
          write or upload anything.
        </li>
        <li>
          <span className="text-gold">2.</span> Press <span className="text-parchment">Start the tribunal</span>.
          Four lawyers argue, two for Jon and two against.
        </li>
        <li>
          <span className="text-gold">3.</span> Three judges each decide on their own. You see all three
          answers side by side.
        </li>
      </ol>

      <div className="mt-8">
        <ChargeSheetForm initial={sheet} />
      </div>
    </main>
  );
}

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
    <main className="w-full flex-1 px-1 py-6 sm:px-6 sm:py-8">
      <ChargeSheetForm initial={sheet} />
    </main>
  );
}

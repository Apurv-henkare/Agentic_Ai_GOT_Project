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
    <main>
      <ChargeSheetForm initial={sheet} />
    </main>
  );
}

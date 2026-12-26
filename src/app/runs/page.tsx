import type { Metadata } from "next";
import { RunList } from "@/frontend/views/RunList";

export const metadata: Metadata = { title: "My trials · The Tribunal" };

export default function RunsPage() {
  return (
    <main className="w-full flex-1 px-1 py-6 sm:px-6 sm:py-8">
      <RunList />
    </main>
  );
}

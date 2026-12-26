import type { Metadata } from "next";
import { RunList } from "@/frontend/views/RunList";

export const metadata: Metadata = { title: "My trials · The Tribunal" };

export default function RunsPage() {
  return (
    <main>
      <RunList />
    </main>
  );
}

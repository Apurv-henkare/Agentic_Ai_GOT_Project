import type { Metadata } from "next";
import { Suspense } from "react";
import { RunView } from "@/frontend/views/RunView";

export const metadata: Metadata = { title: "Trial · The Tribunal" };

// The run id is only known at request time, so it is read behind a
// Suspense boundary (Next.js 16 with Cache Components).
export default function RunPage({ params }: PageProps<"/runs/[id]">) {
  return (
    <main>
      <Suspense fallback={<p className="text-center italic text-ash">Loading…</p>}>
        {params.then(({ id }) => (
          <RunView key={id} id={id} />
        ))}
      </Suspense>
    </main>
  );
}

import type { Metadata } from "next";
import { RunList } from "./RunList";

export const metadata: Metadata = { title: "The record · The Tribunal" };

export default function RunsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
      <p className="smallcaps text-gold">Your runs</p>
      <h1 className="mt-1 font-display text-3xl tracking-wide">The record</h1>
      <p className="mt-2 text-parchment-dim">
        Every time you summoned the court, newest first. Each judge&apos;s verdict is listed on its
        own.
      </p>
      <div className="mt-8">
        <RunList />
      </div>
    </main>
  );
}

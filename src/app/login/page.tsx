import type { Metadata } from "next";
import { ScalesEmblem } from "@/frontend/components/Emblems";
import { Scene } from "@/frontend/components/Scene";
import { LoginForm } from "@/frontend/forms/LoginForm";

export const metadata: Metadata = { title: "Log in · The Tribunal" };

export default function LoginPage() {
  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-8 px-4 py-6 sm:px-6 sm:py-10 md:gap-12 md:grid-cols-[1.1fr_0.9fr]">
      <Scene className="sheet h-32 w-full sm:h-44 md:col-span-2 md:h-56" />
      <section className="rise flex flex-col gap-4">
        <ScalesEmblem className="h-12 w-12 text-gold" />
        <h1 className="torchlit font-display text-3xl leading-tight tracking-wide sm:text-4xl md:text-5xl">
          The Tribunal
        </h1>
        <p className="max-w-md text-lg text-parchment-dim">
          Was Jon Snow right to kill Daenerys? Four AI lawyers argue the case. Three AI judges
          each decide on their own.
        </p>
        <p className="max-w-md italic text-ash">
          You see all three answers side by side. They are never added up into one.
        </p>
      </section>

      <section className="sheet flex flex-col gap-5 p-6 sm:p-8">
        <h2 className="font-display text-xl tracking-wider text-gold-bright">Log in</h2>
        <LoginForm />
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import { ScalesEmblem } from "@/frontend/components/Emblems";
import { LoginForm } from "@/frontend/forms/LoginForm";

export const metadata: Metadata = { title: "Log in · The Tribunal" };

export default function LoginPage() {
  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-12 px-6 py-16 md:grid-cols-[1.1fr_0.9fr]">
      <section className="flex flex-col gap-5">
        <ScalesEmblem className="h-14 w-14 text-gold" />
        <h1 className="font-display text-4xl leading-tight tracking-wide md:text-5xl">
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

      <section className="sheet flex flex-col gap-5 p-8">
        <h2 className="font-display text-xl tracking-wider text-gold-bright">Log in</h2>
        <LoginForm />
      </section>
    </main>
  );
}

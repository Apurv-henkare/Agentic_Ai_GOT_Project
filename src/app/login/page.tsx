import type { Metadata } from "next";
import { ScalesEmblem } from "@/components/Emblems";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Enter the court · The Tribunal" };

export default function LoginPage() {
  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-12 px-6 py-16 md:grid-cols-[1.1fr_0.9fr]">
      <section className="flex flex-col gap-5">
        <ScalesEmblem className="h-14 w-14 text-gold" />
        <h1 className="font-display text-4xl leading-tight tracking-wide md:text-5xl">
          The Tribunal
        </h1>
        <p className="max-w-md text-lg text-parchment-dim">
          A queen lies dead in the throne room, and the man who loved her holds the knife.
          Four voices will argue it. Three judges will rule, each alone.
        </p>
        <p className="max-w-md italic text-ash">
          Their verdicts are never weighed against each other. The last judgment is yours.
        </p>
      </section>

      <section className="sheet flex flex-col gap-5 p-8">
        <h2 className="font-display text-xl tracking-wider text-gold-bright">Enter the court</h2>
        <LoginForm />
      </section>
    </main>
  );
}

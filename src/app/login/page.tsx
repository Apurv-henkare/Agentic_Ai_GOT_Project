import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Log in · The Tribunal" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-6 py-16">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">The Tribunal</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Four advocates argue. Three judges rule alone. Log in to start a run.
        </p>
      </div>
      <LoginForm />
    </main>
  );
}

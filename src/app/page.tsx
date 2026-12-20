export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">The Tribunal</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        Four advocates argue. Three judges rule alone. The verdicts are never
        merged, and the final judgment is yours.
      </p>
      <p className="text-sm text-zinc-500">
        Setup in progress: login and the charge sheet come next.
      </p>
    </main>
  );
}

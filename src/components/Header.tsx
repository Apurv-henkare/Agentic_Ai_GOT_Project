"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Top bar with navigation, the signed-in email and a logout button.
// Hidden on the login page.
export function Header() {
  const pathname = usePathname();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    if (pathname === "/login") return;
    createClient()
      .auth.getUser()
      .then(({ data }) => setEmail(data.user?.email ?? null));
  }, [pathname]);

  if (pathname === "/login") return null;

  async function logout() {
    await createClient().auth.signOut();
    // Full page load so no page cached while signed in is reused.
    window.location.replace("/login");
  }

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-3 text-sm">
        <nav className="flex items-center gap-4">
          <Link href="/" className="font-semibold">
            The Tribunal
          </Link>
          <Link href="/" className="text-zinc-600 hover:underline dark:text-zinc-400">
            New run
          </Link>
          <Link href="/runs" className="text-zinc-600 hover:underline dark:text-zinc-400">
            Your runs
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          {email && <span className="hidden text-zinc-500 sm:inline">{email}</span>}
          <button type="button" onClick={logout} className="underline">
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}

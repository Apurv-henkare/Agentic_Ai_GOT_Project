"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/frontend/supabaseBrowser";
import { BookLink } from "@/frontend/turnPage";

// The site's menu, as bookmarks on the book: the two places you can go,
// and leaving.
export function SiteTabs() {
  const pathname = usePathname();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  async function logout() {
    await createClient().auth.signOut();
    // Full page load so no page cached while signed in is reused.
    window.location.replace("/login");
  }

  return (
    <nav aria-label="Site" className="site-tabs">
      <BookLink href="/" direction="back" current={pathname === "/"} className="site-tab">
        New trial
      </BookLink>
      <BookLink
        href="/runs"
        direction={pathname === "/" ? "next" : "back"}
        current={pathname === "/runs"}
        className="site-tab"
      >
        My trials
      </BookLink>
      <button type="button" onClick={logout} className="site-tab" title={email ? `Signed in as ${email}` : undefined}>
        Log out
      </button>
    </nav>
  );
}

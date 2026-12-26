"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/frontend/supabaseBrowser";
import { BookLink } from "@/frontend/turnPage";

const PLACES = [
  { href: "/", name: "New trial" },
  { href: "/runs", name: "My trials" },
];

// The rest of the site, listed on the contents page. `onHere` turns to the
// first page when the reader picks the place they are already in.
export function SiteLinks({ onHere }: { onHere: () => void }) {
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
    <nav aria-label="Site">
      <ul>
        {PLACES.map(({ href, name }) => (
          <li key={href}>
            {pathname === href ? (
              <button type="button" onClick={onHere} className="contents-line">
                {name}
              </button>
            ) : (
              <BookLink href={href} className="contents-line">
                {name}
              </BookLink>
            )}
          </li>
        ))}
        <li>
          <button type="button" onClick={logout} className="contents-line">
            Log out
          </button>
        </li>
      </ul>
      {email && <p className="mt-3 text-sm break-words text-ash">Signed in as {email}</p>}
    </nav>
  );
}

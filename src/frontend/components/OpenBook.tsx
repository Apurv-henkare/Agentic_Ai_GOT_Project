"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode, type TouchEvent } from "react";
import { SiteTabs } from "@/frontend/components/SiteTabs";

// One opening of the book: two facing pages. `tab` gives it a bookmark.
// A `cover` is the closed book.
export type Spread = { id: string; label: string; tab?: string } & (
  | { left: ReactNode; right: ReactNode }
  | { cover: ReactNode }
);

const SWIPE_PX = 60;

// The book that is the whole site. It fills the screen, and its pages
// turn over the fold (turnPage.tsx and globals.css). The parent owns the
// page number, so links inside a page can turn to another one. On a
// phone one sheet fills the screen and the two pages follow each other.
export function OpenBook({
  spreads,
  index = 0,
  onTurn = () => {},
  menu = true,
}: {
  spreads: Spread[];
  index?: number;
  onTurn?: (index: number) => void;
  menu?: boolean;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const spread = spreads[index];
  const last = spreads.length - 1;
  const closed = "cover" in spread;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.key === "ArrowRight" && index < last) onTurn(index + 1);
      if (e.key === "ArrowLeft" && index > 0) onTurn(index - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, last, onTurn]);

  // A new page starts at its top.
  useLayoutEffect(() => {
    sheet.current?.scrollTo(0, 0);
  }, [index]);

  function onTouchEnd(e: TouchEvent) {
    const from = touch.current;
    touch.current = null;
    if (!from || (e.target as HTMLElement).closest("input, textarea")) return;
    const dx = e.changedTouches[0].clientX - from.x;
    const dy = e.changedTouches[0].clientY - from.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 2) return;
    const to = index + (dx < 0 ? 1 : -1);
    if (to >= 0 && to <= last) onTurn(to);
  }

  const tabs = spreads.map((s, i) => ({ tab: s.tab, i })).filter((t) => t.tab);
  const activeTab = tabs.findLast((t) => t.i <= index)?.i;
  const numbered = menu && last > 0;

  const back = (className = "") => (
    <button type="button" onClick={() => onTurn(index - 1)} disabled={index === 0} className={`book-button ${className}`}>
      ◂ Back
    </button>
  );

  return (
    <div className={`desk ${closed ? "desk-closed" : ""}`}>
      {menu && (
        <div className="book-tabs">
          <nav aria-label="Bookmarks" className="part-tabs">
            {tabs.map(({ tab, i }) => (
              <button
                key={i}
                type="button"
                onClick={() => onTurn(i)}
                aria-current={i === activeTab ? "page" : undefined}
                className="book-tab"
              >
                {tab}
              </button>
            ))}
          </nav>
          <SiteTabs />
        </div>
      )}

      <div
        className="book paper"
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={onTouchEnd}
      >
        <div className="book-board" aria-hidden />
        {closed ? (
          <div className="book-sheet">
            <div className="book-cover">{spread.cover}</div>
          </div>
        ) : (
          <div ref={sheet} className="book-sheet">
            <div className="book-page book-left">
              <div key={spread.id} className="page-body">{spread.left}</div>
              {numbered && (
                <div className="page-foot">
                  {back()}
                  <span className="page-number">{index * 2 + 1}</span>
                </div>
              )}
            </div>
            <div className="book-page book-right">
              <div key={spread.id} className="page-body">{spread.right}</div>
              {numbered && (
                <div className="page-foot">
                  {back("narrow-only")}
                  <span className="page-number">
                    <span className="wide-only">{index * 2 + 2}</span>
                    <span className="narrow-only">{index + 1} of {last + 1}</span>
                  </span>
                  <button type="button" onClick={() => onTurn(index + 1)} disabled={index === last} className="book-button">
                    Next ▸
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      {numbered && (
        <p aria-live="polite" className="sr-only">
          {spread.label}, part {index + 1} of {last + 1}
        </p>
      )}
    </div>
  );
}

// The heading at the top of a page.
export function PageTitle({ over, children }: { over?: ReactNode; children: ReactNode }) {
  return (
    <header className="mb-5">
      {over && <p className="smallcaps text-gold">{over}</p>}
      <h1 className="font-display text-2xl leading-snug tracking-wide sm:text-[1.7rem]">{children}</h1>
      <div className="mt-3 h-px w-16 bg-gold" aria-hidden />
    </header>
  );
}

// One titled part of an answer.
export function Passage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="smallcaps mb-1 text-gold">{title}</h2>
      <div className="text-lg leading-relaxed">{children}</div>
    </section>
  );
}

// Who made this and why, as in the front of a printed book.
export function Imprint() {
  return (
    <p className="mt-auto pt-6 text-sm text-ash">
      A course project for Agentic Software Engineering, Plaksha University. Characters from HBO&apos;s{" "}
      <em>Game of Thrones</em>, used for a classroom exercise.
    </p>
  );
}

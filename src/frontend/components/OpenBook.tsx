"use client";

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";

// One opening of the book: two facing pages, or one table across both.
// `tab` gives it a bookmark at the top of the book.
export type Spread = { id: string; label: string; tab?: string } & (
  | { left: ReactNode; right: ReactNode }
  | { across: ReactNode }
);

const SWIPE_PX = 60;

// The open book every page of the site is written in. The parent owns
// the page number, so links inside a page can turn to another one. On a
// phone the two facing pages follow each other.
export function OpenBook({
  spreads,
  index,
  onTurn,
}: {
  spreads: Spread[];
  index: number;
  onTurn: (index: number) => void;
}) {
  const top = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [shown, setShown] = useState({ index, turn: "" });

  // Remember which way the page turned, so the animation matches.
  if (shown.index !== index) setShown({ index, turn: index > shown.index ? "turn-next" : "turn-back" });

  const spread = spreads[index];
  const many = spreads.length > 1;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.key === "ArrowRight" && index < spreads.length - 1) onTurn(index + 1);
      if (e.key === "ArrowLeft" && index > 0) onTurn(index - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, onTurn, spreads.length]);

  // A new page starts at its top, also when the last one was long.
  useEffect(() => {
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView();
  }, [index]);

  function onTouchEnd(e: TouchEvent) {
    const from = touch.current;
    touch.current = null;
    if (!from || (e.target as HTMLElement).closest("input, textarea")) return;
    const dx = e.changedTouches[0].clientX - from.x;
    const dy = e.changedTouches[0].clientY - from.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 2) return;
    const to = index + (dx < 0 ? 1 : -1);
    if (to >= 0 && to < spreads.length) onTurn(to);
  }

  const tabs = spreads.map((s, i) => ({ tab: s.tab, i })).filter((t) => t.tab);
  const activeTab = tabs.findLast((t) => t.i <= index)?.i;

  return (
    <div ref={top} className="book-wrap">
      {tabs.length > 1 && (
        <nav aria-label="Bookmarks" className="book-tabs">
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
      )}

      <div
        className="book paper"
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={onTouchEnd}
      >
        <div key={spread.id} className={`book-spread ${shown.turn} ${"across" in spread ? "book-across" : ""}`}>
          {"across" in spread ? (
            <div className="book-page">{spread.across}</div>
          ) : (
            <>
              <div className="book-page book-left">{spread.left}</div>
              <div className="book-page book-right">{spread.right}</div>
            </>
          )}
        </div>

        {many && (
          <div className="book-foot">
            <button type="button" onClick={() => onTurn(index - 1)} disabled={index === 0} className="book-button">
              ◂ Back
            </button>
            <p aria-live="polite" className="text-center text-sm text-ash italic">
              {spread.label}
              <span className="block sm:inline"> · page {index + 1} of {spreads.length}</span>
            </p>
            <button
              type="button"
              onClick={() => onTurn(index + 1)}
              disabled={index === spreads.length - 1}
              className="book-button"
            >
              Next ▸
            </button>
          </div>
        )}
      </div>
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

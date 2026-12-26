"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import { flushSync } from "react-dom";
import { SiteLinks } from "@/frontend/components/SiteLinks";
import { CONTENTS, turnPage } from "@/frontend/turnPage";

// One opening of the book: two facing pages. A `cover` is the closed book.
export type Spread = { id: string; label: string } & ({ left: ReactNode; right: ReactNode } | { cover: ReactNode });

const SWIPE_PX = 60;
// Two pages fit side by side from this width (same as in globals.css).
const isWide = () => window.matchMedia("(min-width: 56rem)").matches;

const NextPageContext = createContext(() => {});

// The book that is the whole site. It fills the screen, and its pages turn
// (turnPage.tsx and globals.css). A wide screen shows both pages of an
// opening, a phone shows one page at a time. The parent owns the number of
// the opening, so links inside a page can turn to another one; the book
// itself remembers which of its two pages a phone is showing.
export function OpenBook({
  spreads,
  index = 0,
  onTurn,
  contents = true,
}: {
  spreads: Spread[];
  index?: number;
  onTurn?: (index: number) => void;
  contents?: boolean;
}) {
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [phone, setPhone] = useState<{ at: number; side: 0 | 1; backTo?: number }>({ at: index, side: 0 });
  // A new opening starts on its left page, unless the reader is paging back.
  if (phone.at !== index) setPhone({ at: index, side: phone.backTo === index ? 1 : 0 });

  const first = contents ? CONTENTS : 0;
  const last = spreads.length - 1;
  const spread: Spread =
    index === CONTENTS
      ? {
          id: "contents",
          label: "Contents",
          left: <Contents spreads={spreads} onTurn={(to) => onTurn?.(to)} />,
          right: (
            <>
              <PageTitle>Elsewhere in the book</PageTitle>
              <SiteLinks onHere={() => onTurn?.(0)} />
            </>
          ),
        }
      : spreads[index];
  const closed = "cover" in spread;

  // The contents page shows everything on its left page on a phone.
  const hasSecondPage = (i: number) => {
    const s = spreads[i];
    return i !== CONTENTS && !("cover" in s) && s.right !== null;
  };

  function next() {
    if (!isWide() && phone.side === 0 && hasSecondPage(index)) {
      turnPage("next", () => flushSync(() => setPhone({ at: index, side: 1 })));
    } else if (index < last) {
      onTurn?.(index + 1);
    }
  }

  function back() {
    if (!isWide() && phone.side === 1) {
      turnPage("back", () => flushSync(() => setPhone({ at: index, side: 0 })));
    } else if (index > first) {
      if (!isWide() && hasSecondPage(index - 1)) setPhone({ ...phone, backTo: index - 1 });
      onTurn?.(index - 1);
    }
  }

  const keys = useRef({ next, back });
  useEffect(() => {
    keys.current = { next, back };
  });
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") keys.current.next();
      if (e.key === "ArrowLeft") keys.current.back();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function onTouchEnd(e: TouchEvent) {
    const from = touch.current;
    touch.current = null;
    if (!from || (e.target as HTMLElement).closest("input, textarea")) return;
    const dx = e.changedTouches[0].clientX - from.x;
    const dy = e.changedTouches[0].clientY - from.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 2) return;
    if (dx < 0) next();
    else back();
  }

  // Both pages carry the same foot. Wide screens hide the half that belongs
  // to the other page.
  const foot = (side: 0 | 1) =>
    onTurn && (
      <div className="page-foot">
        <button
          type="button"
          onClick={back}
          disabled={side === 0 && index === first}
          className={`book-button ${side === 1 ? "narrow-only" : ""}`}
        >
          ◂ Back
        </button>
        {contents && index !== CONTENTS && (
          <>
            <button
              type="button"
              onClick={() => onTurn(CONTENTS)}
              className={`book-link min-h-11 px-2 ${side === 1 ? "narrow-only" : ""}`}
            >
              Contents
            </button>
            <span className="page-number">{index * 2 + 1 + side}</span>
          </>
        )}
        <button
          type="button"
          onClick={next}
          disabled={index === last && (side === 1 || !hasSecondPage(index))}
          className={`book-button ml-auto ${side === 0 ? "narrow-only" : ""}`}
        >
          Next ▸
        </button>
      </div>
    );

  return (
    <NextPageContext value={next}>
      <div className={`desk ${closed ? "desk-closed" : ""}`}>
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
            <div className="book-sheet" data-side={phone.side}>
              <div className="book-page book-left">
                <div key={spread.id} className="page-body">{spread.left}</div>
                {foot(0)}
              </div>
              <div className="book-page book-right">
                <div key={spread.id} className="page-body">{spread.right}</div>
                {foot(1)}
              </div>
            </div>
          )}
        </div>
        <p aria-live="polite" className="sr-only">
          {spread.label}
        </p>
      </div>
    </NextPageContext>
  );
}

function Contents({ spreads, onTurn }: { spreads: Spread[]; onTurn: (index: number) => void }) {
  return (
    <>
      <PageTitle>Contents</PageTitle>
      <ol>
        {spreads.map((s, i) => (
          <li key={s.id}>
            <button type="button" onClick={() => onTurn(i)} className="contents-line">
              <span>{s.label}</span>
              <span className="contents-dots" aria-hidden />
              <span aria-label={`page ${i * 2 + 1}`}>{i * 2 + 1}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="narrow-only mt-6 border-t border-gold pt-4">
        <SiteLinks onHere={() => onTurn(0)} />
      </div>
    </>
  );
}

// Phones only: says what the facing page holds, and turns to it. On a wide
// screen that page is already in view.
export function FacingPage({ children }: { children: ReactNode }) {
  const next = useContext(NextPageContext);
  return (
    <button type="button" onClick={next} className="btn-seal narrow-only mt-6 w-full">
      {children} ▸
    </button>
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

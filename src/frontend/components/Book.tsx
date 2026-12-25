"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode, type TouchEvent } from "react";

export type BookPage = { title: string; body: ReactNode };

const SWIPE_PX = 50;

// One answer as a book: one short part per page. A native <dialog>, so
// Escape closes it and the keyboard stays inside while it is open.
export function Book({ title, subtitle, pages }: { title: string; subtitle: string; pages: BookPage[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState<"next" | "back" | "open">("open");

  const last = index === pages.length - 1;
  const page = pages[index];

  function open() {
    setIndex(0);
    setTurn("open");
    dialog.current?.showModal();
  }
  function close() {
    dialog.current?.close();
  }
  function go(step: 1 | -1) {
    const to = index + step;
    if (to < 0 || to >= pages.length) return;
    setTurn(step === 1 ? "next" : "back");
    setIndex(to);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  }
  function onTouchEnd(e: TouchEvent) {
    if (touchX.current === null) return;
    const moved = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(moved) > SWIPE_PX) go(moved < 0 ? 1 : -1);
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="smallcaps w-fit cursor-pointer py-1 text-gold-bright underline decoration-rule underline-offset-4 hover:decoration-gold"
      >
        Read more<span className="sr-only"> from {title}</span> ▸
      </button>

      <dialog
        ref={dialog}
        aria-label={`${title}, full answer`}
        onKeyDown={onKeyDown}
        onClick={(e) => e.target === dialog.current && close()}
        className="book"
      >
        <div
          className="flex h-full flex-col"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={onTouchEnd}
        >
          <header className="flex items-start justify-between gap-4 px-6 pt-5 sm:px-10">
            <div>
              <p className="font-display text-lg tracking-wide">{title}</p>
              <p className="text-sm italic opacity-75">{subtitle}</p>
            </div>
            <button type="button" onClick={close} aria-label="Close the book" className="book-button px-3">
              ✕
            </button>
          </header>

          <div className="book-stage" aria-live="polite">
            <div key={index} className={`book-page page-${turn}`}>
              <h4 className="smallcaps text-lg text-blood">{page.title}</h4>
              <div className="mt-3 text-xl leading-relaxed">{page.body}</div>
            </div>
          </div>

          <footer className="flex items-center justify-between gap-3 px-6 pb-5 sm:px-10">
            <button type="button" onClick={() => go(-1)} disabled={index === 0} className="book-button">
              ◂ Back
            </button>
            <span className="text-sm italic">
              Page {index + 1} of {pages.length}
            </span>
            <button type="button" onClick={() => (last ? close() : go(1))} className="book-button">
              {last ? "Close" : "Next ▸"}
            </button>
          </footer>
        </div>
      </dialog>
    </>
  );
}

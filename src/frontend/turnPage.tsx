"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

// Turning a page. The browser's View Transitions take a picture of the
// old and the new pages, and globals.css turns one over the fold. A
// browser without them, or a person who asked for less motion, gets the
// new page at once.

export type Direction = "next" | "back";

// The contents page lies before the first opening of every book.
export const CONTENTS = -1;

const ROUTE_TIMEOUT_MS = 1500;

export function turnPage(direction: Direction, update: () => void | Promise<void>) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.startViewTransition) return void update();
  document.documentElement.dataset.turn = direction;
  const transition = document.startViewTransition(update);
  // A turn that is cut short by the next one is not an error.
  transition.ready.catch(() => {});
  transition.finished.catch(() => {});
}

// The open page inside one book, and a function that turns to another.
export function usePages(first = 0) {
  const [page, setPage] = useState(first);
  const current = useRef(first);
  const turnTo = useCallback((to: number) => {
    if (to === current.current) return;
    const direction = to > current.current ? "next" : "back";
    current.current = to;
    turnPage(direction, () => flushSync(() => setPage(to)));
  }, []);
  return [page, turnTo, current] as const;
}

// Going to another address also turns a page: the picture of the new
// page is taken when RouteWatcher (in the layout) sees the address change.
let arrived: (() => void) | null = null;

export function useGoTo() {
  const router = useRouter();
  return useCallback(
    (href: string, direction: Direction = "next") => {
      if (href === window.location.pathname) return;
      turnPage(
        direction,
        () =>
          new Promise<void>((resolve) => {
            arrived = resolve;
            setTimeout(resolve, ROUTE_TIMEOUT_MS);
            router.push(href);
          }),
      );
    },
    [router],
  );
}

export function RouteWatcher() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    arrived?.();
    arrived = null;
  }, [pathname]);
  return null;
}

// A link that turns the page.
export function BookLink({
  href,
  direction,
  className,
  current,
  children,
}: {
  href: string;
  direction?: Direction;
  className?: string;
  current?: boolean;
  children: ReactNode;
}) {
  const goTo = useGoTo();
  return (
    <Link
      href={href}
      className={className}
      aria-current={current ? "page" : undefined}
      onNavigate={(e) => {
        e.preventDefault();
        goTo(href, direction);
      }}
    >
      {children}
    </Link>
  );
}

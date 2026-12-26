"use client";

import { ScalesEmblem } from "@/frontend/components/Emblems";
import { FacingPage, Imprint, OpenBook, PageTitle } from "@/frontend/components/OpenBook";
import { Scene } from "@/frontend/components/Scene";
import { LoginForm } from "@/frontend/forms/LoginForm";
import { usePages } from "@/frontend/turnPage";

// The closed book, and its first opening: what this is, and the way in.
export function LoginBook() {
  const [page, turnTo] = usePages();
  return (
    <OpenBook
      index={page}
      onTurn={turnTo}
      contents={false}
      spreads={[
        {
          id: "cover",
          label: "Cover",
          cover: (
            <>
              <ScalesEmblem className="h-20 w-20" />
              <h1 className="font-display text-4xl leading-tight tracking-[0.08em] sm:text-5xl">The Tribunal</h1>
              <p className="text-xl italic">Was Jon Snow right to kill Daenerys?</p>
              <button type="button" onClick={() => turnTo(1)} className="cover-button">
                Open the book
              </button>
            </>
          ),
        },
        {
          id: "login",
          label: "Log in",
          left: (
            <div className="flex min-h-full flex-col">
              <Scene className="mb-6 h-36 w-full border border-rule sm:h-52" />
              <h1 className="font-display text-3xl tracking-wide sm:text-4xl">The Tribunal</h1>
              <p className="mt-3 text-xl">Was Jon Snow right to kill Daenerys?</p>
              <p className="mt-3 text-lg text-parchment-dim">
                Four AI lawyers argue the case. Three AI judges each decide on their own. You see all three
                answers side by side, never added up into one.
              </p>
              <FacingPage>Log in or create an account</FacingPage>
              <Imprint />
            </div>
          ),
          right: (
            <>
              <PageTitle>Log in to read on</PageTitle>
              <LoginForm />
            </>
          ),
        },
      ]}
    />
  );
}

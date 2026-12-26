"use client";

import { OpenBook, PageTitle } from "@/frontend/components/OpenBook";
import { Scene } from "@/frontend/components/Scene";
import { LoginForm } from "@/frontend/forms/LoginForm";

// The first opening of the book: what this is, and the way in.
export function LoginBook() {
  return (
    <OpenBook
      index={0}
      onTurn={() => {}}
      spreads={[
        {
          id: "login",
          label: "Log in",
          left: (
            <>
              <Scene className="mb-6 h-36 w-full border border-rule sm:h-52" />
              <h1 className="font-display text-3xl tracking-wide sm:text-4xl">The Tribunal</h1>
              <p className="mt-3 text-xl">Was Jon Snow right to kill Daenerys?</p>
              <p className="mt-3 text-lg text-parchment-dim">
                Four AI lawyers argue the case. Three AI judges each decide on their own. You see all three
                answers side by side, never added up into one.
              </p>
            </>
          ),
          right: (
            <>
              <PageTitle>Open the book</PageTitle>
              <LoginForm />
            </>
          ),
        },
      ]}
    />
  );
}

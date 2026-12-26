import type { Metadata } from "next";
import { LoginBook } from "@/frontend/views/LoginBook";

export const metadata: Metadata = { title: "Log in · The Tribunal" };

export default function LoginPage() {
  return (
    <main className="flex w-full flex-1 items-center px-1 py-6 sm:px-6 sm:py-10">
      <LoginBook />
    </main>
  );
}

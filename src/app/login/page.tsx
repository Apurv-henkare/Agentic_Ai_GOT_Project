import type { Metadata } from "next";
import { LoginBook } from "@/frontend/views/LoginBook";

export const metadata: Metadata = { title: "Log in · The Tribunal" };

export default function LoginPage() {
  return (
    <main>
      <LoginBook />
    </main>
  );
}

import type { Metadata } from "next";
import { Cinzel, EB_Garamond } from "next/font/google";
import { Suspense } from "react";
import { Backdrop } from "@/frontend/components/Backdrop";
import { RouteWatcher } from "@/frontend/turnPage";
import "./globals.css";

// Cinzel for carved-stone headings, EB Garamond for the court record.
const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "600"],
});

const garamond = EB_Garamond({
  variable: "--font-garamond",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "The Tribunal",
  description:
    "Four advocates argue, three judges rule alone. The verdicts are never merged.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cinzel.variable} ${garamond.variable} h-full antialiased`}>
      <body className="min-h-full">
        <Backdrop />
        <Suspense fallback={null}>
          <RouteWatcher />
        </Suspense>
        {children}
      </body>
    </html>
  );
}

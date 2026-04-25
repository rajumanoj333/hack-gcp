import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/nav";
import { VoiceWidget } from "@/components/voice-widget";

export const metadata: Metadata = {
  title: "MindWell — calm, evidence-based wellness",
  description:
    "A minimal mental wellness companion. Chat grounded in your sources, plus voice, mood and journal.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Nav />
        <main className="container py-6 sm:py-10">{children}</main>
        <footer className="border-t border-border py-6 text-center text-xs text-muted-fg">
          MindWell · grounded answers only · not a substitute for medical care
        </footer>
        <VoiceWidget />
      </body>
    </html>
  );
}

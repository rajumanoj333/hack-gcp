import Link from "next/link";
import { ArrowRight, Mic, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-60"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, hsl(var(--accent) / 0.18), transparent 60%), radial-gradient(40% 35% at 80% 30%, hsl(var(--accent) / 0.12), transparent 70%)",
        }}
      />
      <div className="container flex flex-col items-center text-center pt-20 pb-24 sm:pt-28 sm:pb-32 animate-fade-in">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-fg">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          Grounded in your curated sources
        </span>

        <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
          A quiet space for{" "}
          <span className="bg-gradient-to-r from-accent to-fg bg-clip-text text-transparent">
            mental wellness
          </span>
        </h1>

        <p className="mt-4 max-w-xl text-pretty text-base text-muted-fg sm:text-lg">
          MindWell answers only from sources you provide. Track your mood, journal your thoughts,
          and chat with a calm companion that never makes things up.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild variant="accent" size="lg">
            <Link href="/chat">
              Start a session <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/voice">
              <Mic className="h-4 w-4" /> Talk by voice
            </Link>
          </Button>
          <Button asChild variant="ghost" size="lg">
            <Link href="/mood">Track mood</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

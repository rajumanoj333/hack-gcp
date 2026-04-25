"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { api, type Citation } from "@/lib/api";
import { getClientId } from "@/lib/client-id";
import { cn } from "@/lib/utils";

type Msg = {
  role: "user" | "assistant";
  text: string;
  citations?: Citation[];
  grounded?: boolean;
};

export function ChatWindow() {
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Hi. I'm MindWell. I answer only from the sources added to this app. What's on your mind today?",
      grounded: true,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setError(null);
    setMsgs((m) => [...m, { role: "user", text }]);
    setLoading(true);
    try {
      const res = await api.chat(getClientId(), text);
      setMsgs((m) => [
        ...m,
        { role: "assistant", text: res.reply, citations: res.citations, grounded: res.grounded },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  function onKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col rounded-lg border border-border bg-card">
      <div ref={scrollRef} className="flex-1 overflow-y-auto scroll-fade px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-2xl flex-col gap-4">
          {msgs.map((m, i) => (
            <Bubble key={i} msg={m} />
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-muted-fg animate-fade-in">
              <Loader2 className="h-4 w-4 animate-spin" /> Thinking…
            </div>
          )}
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-border bg-bg/60 px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-2xl items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            rows={1}
            placeholder="Share what's on your mind…"
            className="min-h-[44px] max-h-40"
          />
          <Button variant="accent" onClick={send} disabled={loading || !input.trim()} size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="mx-auto mt-2 max-w-2xl text-center text-xs text-muted-fg">
          Not a medical service. In an emergency, contact local crisis services.
        </p>
      </div>
    </div>
  );
}

function Bubble({ msg }: { msg: Msg }) {
  const isUser = msg.role === "user";
  return (
    <div className={cn("flex animate-fade-in", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "bg-fg text-bg rounded-br-sm"
            : "bg-muted text-fg rounded-bl-sm border border-border"
        )}
      >
        <p className="whitespace-pre-wrap">{msg.text}</p>
        {msg.role === "assistant" && msg.citations && msg.citations.length > 0 && (
          <div className="mt-3 border-t border-border/70 pt-2">
            <div className="flex items-center gap-1 text-xs font-medium text-muted-fg">
              <Sparkles className="h-3 w-3 text-accent" /> Sources
            </div>
            <ul className="mt-1 space-y-1 text-xs text-muted-fg">
              {msg.citations.map((c, i) => (
                <li key={i} className="truncate">
                  • {c.source}
                </li>
              ))}
            </ul>
          </div>
        )}
        {msg.role === "assistant" && msg.grounded === false && (
          <div className="mt-2 inline-flex rounded-full bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200">
            no source match
          </div>
        )}
      </div>
    </div>
  );
}

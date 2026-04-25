"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { api, type Mood, type MoodEntry } from "@/lib/api";
import { getClientId } from "@/lib/client-id";
import { cn } from "@/lib/utils";

const MOODS: { mood: Mood; label: string; score: number; emoji: string }[] = [
  { mood: "great", label: "Great", score: 5, emoji: "😄" },
  { mood: "good", label: "Good", score: 4, emoji: "🙂" },
  { mood: "okay", label: "Okay", score: 3, emoji: "😐" },
  { mood: "low", label: "Low", score: 2, emoji: "😕" },
  { mood: "bad", label: "Bad", score: 1, emoji: "😞" },
];

export function MoodTracker() {
  const [selected, setSelected] = useState<Mood | null>(null);
  const [note, setNote] = useState("");
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.listMood(getClientId()).then(setEntries).catch(() => {});
  }, []);

  async function submit() {
    if (!selected || loading) return;
    setLoading(true);
    setError(null);
    try {
      const m = MOODS.find((x) => x.mood === selected)!;
      const updated = await api.addMood(getClientId(), m.mood, m.score, note.trim() || undefined);
      setEntries(updated);
      setSelected(null);
      setNote("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  const recent = [...entries].reverse().slice(0, 7);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="animate-fade-in">
        <CardHeader>
          <CardTitle>How are you feeling right now?</CardTitle>
          <CardDescription>Pick one. Optional note. Stored only against this device.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-5 gap-2">
            {MOODS.map((m) => (
              <button
                key={m.mood}
                onClick={() => setSelected(m.mood)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-md border border-border bg-card px-2 py-3 text-xs transition-all hover:bg-muted",
                  selected === m.mood && "border-accent bg-accent/10 ring-1 ring-accent"
                )}
              >
                <span className="text-2xl">{m.emoji}</span>
                <span className="text-muted-fg">{m.label}</span>
              </button>
            ))}
          </div>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Anything you want to remember about today? (optional)"
            maxLength={500}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button onClick={submit} disabled={!selected || loading} variant="accent">
            {loading ? "Saving…" : "Log mood"}
          </Button>
        </CardContent>
      </Card>

      <Card className="animate-fade-in">
        <CardHeader>
          <CardTitle>Recent</CardTitle>
          <CardDescription>Last 7 entries.</CardDescription>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-fg">No entries yet. Log your first mood above.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((e, i) => {
                const m = MOODS.find((x) => x.mood === e.mood);
                return (
                  <li key={i} className="flex items-start gap-3 py-3">
                    <span className="text-2xl leading-none">{m?.emoji ?? "•"}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium capitalize">{e.mood}</span>
                        <time className="text-xs text-muted-fg">
                          {new Date(e.created_at).toLocaleString()}
                        </time>
                      </div>
                      {e.note && <p className="mt-1 text-sm text-muted-fg">{e.note}</p>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

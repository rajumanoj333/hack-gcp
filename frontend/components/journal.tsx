"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { api, type JournalEntry } from "@/lib/api";
import { getClientId } from "@/lib/client-id";

export function Journal() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.listJournal(getClientId()).then(setEntries).catch(() => {});
  }, []);

  async function submit() {
    if (!title.trim() || !body.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const updated = await api.addJournal(getClientId(), title.trim(), body.trim());
      setEntries(updated);
      setTitle("");
      setBody("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  const recent = [...entries].reverse();

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Card className="animate-fade-in">
        <CardHeader>
          <CardTitle>New entry</CardTitle>
          <CardDescription>Write freely. Saved to your private bucket blob.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            maxLength={120}
          />
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="What happened? How did it feel?"
            className="min-h-[200px]"
            maxLength={10000}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button
            onClick={submit}
            disabled={!title.trim() || !body.trim() || loading}
            variant="accent"
          >
            {loading ? "Saving…" : "Save entry"}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-3 animate-fade-in">
        <h2 className="text-sm font-medium text-muted-fg">Past entries</h2>
        {recent.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-fg">
              Nothing yet. Your first entry will appear here.
            </CardContent>
          </Card>
        ) : (
          recent.map((e, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="truncate">{e.title}</CardTitle>
                  <time className="text-xs text-muted-fg">
                    {new Date(e.created_at).toLocaleDateString()}
                  </time>
                </div>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-fg/90">
                  {e.body}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

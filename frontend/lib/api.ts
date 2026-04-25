const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText} ${text}`);
  }
  return res.json() as Promise<T>;
}

export type Citation = { source: string; snippet?: string };
export type ChatResponse = { reply: string; citations: Citation[]; grounded: boolean };
export type Mood = "great" | "good" | "okay" | "low" | "bad";
export type MoodEntry = { mood: Mood; score: number; note?: string | null; created_at: string };
export type JournalEntry = { title: string; body: string; created_at: string };

export const api = {
  chat: (client_id: string, message: string) =>
    request<ChatResponse>("/api/chat", { method: "POST", body: JSON.stringify({ client_id, message }) }),

  listMood: (client_id: string) =>
    request<MoodEntry[]>(`/api/mood?client_id=${encodeURIComponent(client_id)}`),
  addMood: (client_id: string, mood: Mood, score: number, note?: string) =>
    request<MoodEntry[]>("/api/mood", {
      method: "POST",
      body: JSON.stringify({ client_id, mood, score, note }),
    }),

  listJournal: (client_id: string) =>
    request<JournalEntry[]>(`/api/journal?client_id=${encodeURIComponent(client_id)}`),
  addJournal: (client_id: string, title: string, body: string) =>
    request<JournalEntry[]>("/api/journal", {
      method: "POST",
      body: JSON.stringify({ client_id, title, body }),
    }),
};

"use client";

const KEY = "mindwell.client_id";

export function getClientId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(KEY);
  if (!id) {
    id = (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)).replace(/-/g, "");
    window.localStorage.setItem(KEY, id);
  }
  return id;
}

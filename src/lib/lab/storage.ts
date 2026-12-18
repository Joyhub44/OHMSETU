"use client";

import { getSupabase } from "@/lib/supabase/client";
import { validateDoc, type CircuitDoc } from "./breadboard";

export interface SavedCircuit {
  id: string;
  name: string;
  updatedAt: string;
  doc: CircuitDoc;
  cloud?: boolean;
}

const KEY = "ohmsetu:circuits:v1";

export function listLocalCircuits(): SavedCircuit[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? (JSON.parse(raw) as SavedCircuit[]) : [];
    return arr.filter((c) => validateDoc(c.doc));
  } catch {
    return [];
  }
}

export function saveLocalCircuit(doc: CircuitDoc, id?: string): SavedCircuit {
  const all = listLocalCircuits();
  const entry: SavedCircuit = { id: id ?? crypto.randomUUID(), name: doc.name, updatedAt: new Date().toISOString(), doc };
  const next = [entry, ...all.filter((c) => c.id !== entry.id)].slice(0, 50);
  localStorage.setItem(KEY, JSON.stringify(next));
  return entry;
}

export function deleteLocalCircuit(id: string) {
  localStorage.setItem(KEY, JSON.stringify(listLocalCircuits().filter((c) => c.id !== id)));
}

/** Cloud save (Supabase). Returns an error message or null. RLS restricts rows to the signed-in owner. */
export async function saveCloudCircuit(userId: string, doc: CircuitDoc, id?: string): Promise<{ id?: string; error: string | null }> {
  const sb = getSupabase();
  if (!sb) return { error: "Cloud sync is not configured." };
  const row = { owner_id: userId, title: doc.name, data: doc, is_public: false, updated_at: new Date().toISOString() };
  const q = id ? sb.from("circuit_designs").update(row).eq("id", id).select("id").single() : sb.from("circuit_designs").insert(row).select("id").single();
  const { data, error } = await q;
  return { id: data?.id as string | undefined, error: error?.message ?? null };
}

export async function listCloudCircuits(userId: string): Promise<SavedCircuit[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb.from("circuit_designs").select("id,title,data,updated_at").eq("owner_id", userId).order("updated_at", { ascending: false }).limit(50);
  if (error || !data) return [];
  const out: SavedCircuit[] = [];
  for (const r of data) {
    const doc = validateDoc(r.data);
    if (doc) out.push({ id: r.id as string, name: r.title as string, updatedAt: r.updated_at as string, doc, cloud: true });
  }
  return out;
}

export function encodeShare(doc: CircuitDoc): string {
  const json = JSON.stringify(doc);
  return btoa(unescape(encodeURIComponent(json)));
}

export function decodeShare(s: string): CircuitDoc | null {
  try {
    return validateDoc(JSON.parse(decodeURIComponent(escape(atob(s)))));
  } catch {
    return null;
  }
}

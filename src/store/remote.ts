// The only file that talks to Supabase. If the env vars are missing, `supabase`
// is null and the app quietly runs local-only.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Task } from '../lib/types';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

interface Row {
  id: string;
  title: string;
  slot: Task['slot'];
  date: string | null;
  status: Task['status'];
  tag: Task['tag'];
  created_at: string;
  updated_at: string;
  done_at: string | null;
  deleted_at: string | null;
}

// Postgres returns timestamps as "…+00:00" while JS writes "…Z". Normalising
// both to toISOString() keeps the last-write-wins comparison honest.
const iso = (v: string | null) => (v ? new Date(v).toISOString() : null);

const toRow = (t: Task): Row => ({
  id: t.id,
  title: t.title,
  slot: t.slot,
  date: t.date,
  status: t.status,
  tag: t.tag,
  created_at: t.createdAt,
  updated_at: t.updatedAt,
  done_at: t.doneAt,
  deleted_at: t.deletedAt,
});

const fromRow = (r: Row): Task => ({
  id: r.id,
  title: r.title,
  slot: r.slot,
  date: r.date,
  status: r.status,
  tag: r.tag,
  createdAt: iso(r.created_at)!,
  updatedAt: iso(r.updated_at)!,
  doneAt: iso(r.done_at),
  deletedAt: iso(r.deleted_at),
});

export async function signedInEmail(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.email ?? null;
}

export async function pullAll(): Promise<Task[]> {
  const { data, error } = await supabase!.from('tasks').select('*');
  if (error) throw error;
  return (data as Row[]).map(fromRow);
}

export async function push(tasks: Task[]): Promise<void> {
  if (!supabase || tasks.length === 0) return;
  const { error } = await supabase.from('tasks').upsert(tasks.map(toRow));
  if (error) throw error;
}

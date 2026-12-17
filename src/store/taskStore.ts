// The single storage layer. Screens never touch localStorage or Supabase
// directly; they read through useTasks() and write through ./actions.
//
// How it works
//   1. Every change is written to localStorage first, so the UI is instant and
//      the app works offline.
//   2. If you are signed in to Supabase, the change is also pushed to the cloud.
//   3. sync() runs on launch, on focus and when the network returns. It pulls
//      every row, pushes anything newer on this device, and keeps whichever
//      copy of each task has the later updatedAt ("last write wins").
//   A failed push needs no retry queue: the local copy is newer than the
//   cloud's, so the next sync() pushes it.
import { useSyncExternalStore } from 'react';
import type { Task } from '../lib/types';
import { pullAll, push, signedInEmail, supabase } from './remote';

const KEY = 'exe.tasks.v1';

export type SyncStatus =
  | { kind: 'local' } // Supabase not configured
  | { kind: 'signed-out' }
  | { kind: 'syncing'; email: string }
  | { kind: 'synced'; email: string; at: string }
  | { kind: 'error'; email: string | null; message: string };

function readLocal(): Task[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

const time = (t: Task) => Date.parse(t.updatedAt);

/** Combine two copies of the task list, keeping the newer version of each task. */
export function merge(mine: Task[], theirs: Task[]): Task[] {
  const byId = new Map(mine.map((t) => [t.id, t]));
  for (const t of theirs) {
    const cur = byId.get(t.id);
    if (!cur || time(t) > time(cur)) byId.set(t.id, t);
  }
  return [...byId.values()];
}

class TaskStore {
  private tasks: Task[] = readLocal();
  private status: SyncStatus = supabase ? { kind: 'signed-out' } : { kind: 'local' };
  private listeners = new Set<() => void>();
  private syncing = false;

  getTasks = () => this.tasks;
  getStatus = () => this.status;
  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  };

  private emit() {
    this.listeners.forEach((l) => l());
  }

  private commit(next: Task[]) {
    this.tasks = next;
    localStorage.setItem(KEY, JSON.stringify(next));
    this.emit();
  }

  private setStatus(s: SyncStatus) {
    this.status = s;
    this.emit();
  }

  /** Save one task (new or changed). */
  put(task: Task) {
    this.commit([...this.tasks.filter((t) => t.id !== task.id), task]);
    if (this.status.kind === 'synced' || this.status.kind === 'syncing') {
      const email = this.status.email;
      push([task]).catch((e: Error) => this.setStatus({ kind: 'error', email, message: e.message }));
    }
  }

  async sync() {
    if (!supabase || this.syncing) return;
    this.syncing = true; // set before any await, so overlapping triggers bail out
    let email: string | null = null;
    try {
      email = await signedInEmail();
      if (!email) return this.setStatus({ kind: 'signed-out' });
      this.setStatus({ kind: 'syncing', email });
      const remote = await pullAll();
      const remoteById = new Map(remote.map((t) => [t.id, t]));
      const newerHere = this.tasks.filter((t) => {
        const r = remoteById.get(t.id);
        return !r || time(t) > time(r);
      });
      await push(newerHere);
      // Merge against this.tasks *now*, not the copy from before the await, so
      // anything you changed while the request was in flight is kept.
      this.commit(merge(this.tasks, remote));
      this.setStatus({ kind: 'synced', email, at: new Date().toISOString() });
    } catch (e) {
      this.setStatus({ kind: 'error', email, message: (e as Error).message });
    } finally {
      this.syncing = false;
    }
  }

  async signIn(email: string, password: string) {
    const { error } = await supabase!.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await this.sync();
  }

  async signOut() {
    await supabase?.auth.signOut();
    this.setStatus({ kind: 'signed-out' });
  }
}

export const taskStore = new TaskStore();

export function useTasks(): Task[] {
  return useSyncExternalStore(taskStore.subscribe, taskStore.getTasks);
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(taskStore.subscribe, taskStore.getStatus);
}

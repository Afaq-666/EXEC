// Every way a task can change, in one place. Each action is "copy the task,
// change some fields, bump updatedAt, save". Nothing is ever hard-deleted.
import type { Slot, Tag, Task } from '../lib/types';
import { uuid } from '../lib/uuid';
import { taskStore } from './taskStore';

const now = () => new Date().toISOString();

function patch(t: Task, changes: Partial<Task>) {
  taskStore.put({ ...t, ...changes, updatedAt: now() });
}

export function createTask(p: { title: string; slot?: Slot | null; date?: string | null; tag?: Tag | null }) {
  const title = p.title.trim();
  if (!title) return;
  const ts = now();
  taskStore.put({
    id: uuid(),
    title,
    slot: p.slot ?? null,
    date: p.date ?? null,
    status: 'open',
    tag: p.tag ?? null,
    createdAt: ts,
    updatedAt: ts,
    doneAt: null,
    deletedAt: null,
  });
}

export const toggleDone = (t: Task) =>
  patch(t, t.status === 'done' ? { status: 'open', doneAt: null } : { status: 'done', doneAt: now() });

export const schedule = (t: Task, date: string, slot: Slot) => patch(t, { date, slot, status: 'open' });

export const toHolding = (t: Task) => patch(t, { date: null, slot: null, status: 'open' });

export const drop = (t: Task) => patch(t, { status: 'dropped' });

export const rename = (t: Task, title: string) => {
  const clean = title.trim();
  if (clean && clean !== t.title) patch(t, { title: clean });
};

export const setTag = (t: Task, tag: Tag | null) => patch(t, { tag });

export const remove = (t: Task) => patch(t, { deletedAt: now() });

// Read-only views over the task list. Every screen is just one of these queries:
// nothing is ever physically moved between "lists".
import { CAP, type Slot, type Task } from './types';

const live = (t: Task) => !t.deletedAt;
const byCreated = (a: Task, b: Task) => a.createdAt.localeCompare(b.createdAt);

export function forDate(tasks: Task[], date: string): Task[] {
  return tasks.filter((t) => live(t) && t.date === date).sort(byCreated);
}

/** Tasks occupying a slot on a day (dropped ones free their place). */
export function inSlot(tasks: Task[], date: string, slot: Slot): Task[] {
  return forDate(tasks, date).filter((t) => t.slot === slot && t.status !== 'dropped');
}

export function slotFree(tasks: Task[], date: string, slot: Slot): boolean {
  return inSlot(tasks, date, slot).length < CAP[slot];
}

export function holding(tasks: Task[]): Task[] {
  return tasks.filter((t) => live(t) && t.date === null && t.status === 'open').sort(byCreated);
}

export function missed(tasks: Task[], today: string): Task[] {
  return tasks
    .filter((t) => live(t) && t.status === 'open' && t.date !== null && t.date < today)
    .sort((a, b) => a.date!.localeCompare(b.date!) || byCreated(a, b));
}

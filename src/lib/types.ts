export type Slot = 'deep' | 'short' | 'maint';
export type Status = 'open' | 'done' | 'dropped';
export type Tag = 'work' | 'life';

/**
 * The only record in the app. Where a task "lives" is derived from its fields:
 *   date = null              → holding list (backlog)
 *   date = today             → Today
 *   date < today, open       → Missed shelf (computed, nothing moves at midnight)
 */
export interface Task {
  id: string;
  title: string;
  slot: Slot | null;
  date: string | null; // 'YYYY-MM-DD', the logical day it is planned for
  status: Status;
  tag: Tag | null;
  createdAt: string; // ISO timestamps
  updatedAt: string;
  doneAt: string | null;
  deletedAt: string | null; // tombstone: lets deletes sync between devices
}

export const SLOTS: { id: Slot; cap: number; label: string; hint: string }[] = [
  { id: 'deep', cap: 1, label: 'Deep Work', hint: 'Peak hours · ~3 hrs' },
  { id: 'short', cap: 3, label: 'Short & Errands', hint: 'Afternoon dip' },
  { id: 'maint', cap: 3, label: 'Maintenance', hint: 'Meals, study, upkeep' },
];

export const CAP: Record<Slot, number> = { deep: 1, short: 3, maint: 3 };
export const SLOT_LABEL: Record<Slot, string> = { deep: 'Deep', short: 'Short', maint: 'Maint' };

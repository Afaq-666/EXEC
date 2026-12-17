import { useEffect, useState, useSyncExternalStore } from 'react';
import { logicalToday } from './day';

// Per-device preferences. Kept out of the database on purpose: they are about
// this device, and they never need to sync.

export interface Settings {
  dayEndHour: number; // 0–6: when "today" rolls over
}

const KEY = 'exe.settings.v1';
const listeners = new Set<() => void>();
let state: Settings = { dayEndHour: 4, ...read() };

function read(): Partial<Settings> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
}

export const settingsStore = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  set(patch: Partial<Settings>) {
    state = { ...state, ...patch };
    localStorage.setItem(KEY, JSON.stringify(state));
    listeners.forEach((l) => l());
  },
};

export function useSettings(): Settings {
  return useSyncExternalStore(settingsStore.subscribe, settingsStore.get);
}

/** The logical today, re-checked every minute and whenever the app comes back to the foreground. */
export function useToday(): string {
  const { dayEndHour } = useSettings();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return logicalToday(now, dayEndHour);
}

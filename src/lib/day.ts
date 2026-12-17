// Dates are stored as plain 'YYYY-MM-DD' strings in local time. They sort and
// compare correctly as strings, and never shift with time zones.

const pad = (n: number) => String(n).padStart(2, '0');

export function toYmd(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromYmd(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d, 12); // noon: safe from daylight-saving edges
}

export function addDays(s: string, n: number): string {
  const d = fromYmd(s);
  d.setDate(d.getDate() + n);
  return toYmd(d);
}

/**
 * The "logical" day. With dayEndHour = 4, 1:30 AM on the 19th still counts as
 * the 18th, so a late session never turns tonight's tasks into "missed".
 */
export function logicalToday(now: Date, dayEndHour: number): string {
  const d = new Date(now);
  d.setHours(d.getHours() - dayEndHour);
  return toYmd(d);
}

/** Monday of the week containing the given day. */
export function weekStart(s: string): string {
  const d = fromYmd(s);
  return addDays(s, -((d.getDay() + 6) % 7));
}

export function fmt(s: string, opts: Intl.DateTimeFormatOptions): string {
  return fromYmd(s).toLocaleDateString(undefined, opts);
}

/** "Fri 18 Dec": the same order in every locale. */
export function shortDay(s: string): string {
  return `${fmt(s, { weekday: 'short' })} ${fmt(s, { day: 'numeric' })} ${fmt(s, { month: 'short' })}`;
}

export function daysBetween(from: string, to: string): number {
  return Math.round((fromYmd(to).getTime() - fromYmd(from).getTime()) / 86_400_000);
}

/** "Today", "Yesterday", "Tomorrow", otherwise the weekday name. */
export function relativeDay(s: string, today: string): string {
  const diff = daysBetween(today, s);
  if (diff === 0) return 'Today';
  if (diff === -1) return 'Yesterday';
  if (diff === 1) return 'Tomorrow';
  return fmt(s, { weekday: 'long' });
}

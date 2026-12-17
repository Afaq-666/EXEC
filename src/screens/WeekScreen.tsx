import { useState } from 'react';
import { DatePill } from '../components/DatePill';
import { addDays, fmt, shortDay, weekStart } from '../lib/day';
import { forDate, missed, slotFree } from '../lib/selectors';
import { useToday } from '../lib/settings';
import { SLOTS, type Task } from '../lib/types';
import { drop, schedule, toHolding } from '../store/actions';
import { useTasks } from '../store/taskStore';

const slotOrder = (t: Task) => SLOTS.findIndex((s) => s.id === t.slot);

/** done ● · missed ○ (dark) · still to come ○ (light) · dropped – */
function mark(t: Task, today: string): string {
  if (t.status === 'done') return 'done';
  if (t.status === 'dropped') return 'dropped';
  return t.date! < today ? 'missed' : 'upcoming';
}

function weekLabel(offset: number, start: string): string {
  if (offset === 0) return 'This week';
  if (offset === -1) return 'Last week';
  if (offset === 1) return 'Next week';
  return `Week of ${fmt(start, { day: 'numeric' })} ${fmt(start, { month: 'short' })}`;
}

function range(a: string, b: string): string {
  const sameMonth = fmt(a, { month: 'short' }) === fmt(b, { month: 'short' });
  const left = sameMonth ? fmt(a, { day: 'numeric' }) : `${fmt(a, { day: 'numeric' })} ${fmt(a, { month: 'short' })}`;
  return `${left} – ${fmt(b, { day: 'numeric' })} ${fmt(b, { month: 'short' })}`;
}

export function WeekScreen() {
  const tasks = useTasks();
  const today = useToday();
  const [offset, setOffset] = useState(0);
  const [open, setOpen] = useState<string | null>(today);
  const start = addDays(weekStart(today), offset * 7);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const tomorrow = addDays(today, 1);
  const shelf = missed(tasks, today);

  return (
    <>
      <DatePill
        label={weekLabel(offset, start)}
        detail={range(days[0], days[6])}
        onPrev={() => setOffset(offset - 1)}
        onNext={() => setOffset(offset + 1)}
        onReset={() => setOffset(0)}
        nextDisabled={offset >= 1}
      />

      <section className="card">
        <ul className="days">
          {days.map((d) => {
            const list = forDate(tasks, d).sort((a, b) => slotOrder(a) - slotOrder(b));
            const isOpen = open === d;
            return (
              <li key={d} className={`day${d === today ? ' today' : ''}`}>
                <button className="day-btn" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : d)}>
                  <span className="day-name">{fmt(d, { weekday: 'short' })}</span>
                  <span className="day-num">{fmt(d, { day: 'numeric' })}</span>
                  <span className="dots">
                    {list.map((t) => (
                      <span key={t.id} className={`dot ${mark(t, today)}`} />
                    ))}
                  </span>
                </button>
                {isOpen && list.length > 0 && (
                  <ul className="day-list">
                    {list.map((t) => (
                      <li key={t.id} className={mark(t, today)}>
                        <span className={`dot ${mark(t, today)}`} />
                        {t.title}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
        <p className="legend">
          <span className="dot done" /> done <span className="dot missed" /> missed <span className="dot upcoming" /> planned{' '}
          <span className="dot dropped" /> dropped
        </p>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Missed</h2>
          <span className="count">{shelf.length}</span>
        </div>
        {shelf.length === 0 ? (
          <p className="card-note">Nothing waiting.</p>
        ) : (
          <ul className="stack">
            {shelf.map((t) => {
              const fits = t.slot !== null && slotFree(tasks, tomorrow, t.slot);
              return (
                <li key={t.id} className="task missed-item">
                  <div className="missed-text">
                    <span className="missed-title">{t.title}</span>
                    <span className="meta">
                      {shortDay(t.date!)}
                      {t.slot && ` · ${SLOTS.find((s) => s.id === t.slot)!.label}`}
                    </span>
                  </div>
                  <div className="chips">
                    <button
                      className="chip"
                      disabled={!fits}
                      title={fits ? undefined : 'That slot is already full tomorrow'}
                      onClick={() => schedule(t, tomorrow, t.slot!)}
                    >
                      Tomorrow
                    </button>
                    <button className="chip" onClick={() => toHolding(t)}>
                      Holding
                    </button>
                    <button className="chip ghost" onClick={() => drop(t)}>
                      Drop
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}

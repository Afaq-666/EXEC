import { useState } from 'react';
import { AddRow } from '../components/AddRow';
import { DatePill } from '../components/DatePill';
import { SlidersIcon } from '../components/icons';
import { SlotSections } from '../components/SlotSections';
import { TaskSheet } from '../components/TaskSheet';
import { addDays, relativeDay, shortDay } from '../lib/day';
import { holding, slotFree } from '../lib/selectors';
import { useToday } from '../lib/settings';
import { SLOTS, SLOT_LABEL } from '../lib/types';
import { createTask, schedule } from '../store/actions';
import { useTasks } from '../store/taskStore';

const MAX_AHEAD = 14; // far enough to book the dentist for next week

export function PlanScreen({ onSettings }: { onSettings: () => void }) {
  const tasks = useTasks();
  const today = useToday();
  const [offset, setOffset] = useState(1); // tonight you plan tomorrow
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const date = addDays(today, offset);
  const dayName = relativeDay(date, today);
  const backlog = holding(tasks);

  return (
    <>
      <DatePill
        label={dayName}
        detail={shortDay(date)}
        onPrev={() => setOffset(offset - 1)}
        onNext={() => setOffset(offset + 1)}
        onReset={() => setOffset(1)}
        prevDisabled={offset <= 0}
        nextDisabled={offset >= MAX_AHEAD}
        corner={
          <button className="round-btn glass" aria-label="Settings" onClick={onSettings}>
            <SlidersIcon />
          </button>
        }
      />

      <SlotSections tasks={tasks} date={date} onOpen={(t) => setEditing(t.id)} />

      <section className="card">
        <div className="card-head">
          <h2>Holding list</h2>
          <span className="count">{backlog.length}</span>
        </div>
        <ul className="stack">
          {backlog.map((t) => (
            <li key={t.id} className={`task${selected === t.id ? ' selected' : ''}`}>
              <button className="task-title" onClick={() => setSelected(selected === t.id ? null : t.id)}>
                {t.title}
              </button>
              {t.tag && <span className="tag">{t.tag}</span>}
              {selected === t.id && (
                <div className="chips">
                  <span className="chips-label">Put in {dayName.toLowerCase()}:</span>
                  {SLOTS.map((s) => (
                    <button
                      key={s.id}
                      className="chip"
                      disabled={!slotFree(tasks, date, s.id)}
                      onClick={() => {
                        schedule(t, date, s.id);
                        setSelected(null);
                      }}
                    >
                      {SLOT_LABEL[s.id]}
                    </button>
                  ))}
                  <button className="chip ghost" onClick={() => setEditing(t.id)}>
                    Edit
                  </button>
                </div>
              )}
            </li>
          ))}
          <AddRow label="Errand" placeholder="Dentist, laundry, an idea…" onAdd={(title) => createTask({ title })} />
        </ul>
      </section>

      {editing && <TaskSheet id={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

import { inSlot } from '../lib/selectors';
import { SLOTS, type Task } from '../lib/types';
import { createTask } from '../store/actions';
import { AddRow } from './AddRow';
import { TaskRow } from './TaskRow';

/**
 * The 1 · 3 · 3 layout for one day, one card per slot. Used by Today
 * (checkable) and Plan. The caps are enforced: "+ Add" disappears once a slot is full.
 */
export function SlotSections({
  tasks,
  date,
  checkable,
  onOpen,
}: {
  tasks: Task[];
  date: string;
  checkable?: boolean;
  onOpen: (t: Task) => void;
}) {
  return (
    <>
      {SLOTS.map((s) => {
        const items = inSlot(tasks, date, s.id);
        return (
          <section key={s.id} className={`card slot-${s.id}`}>
            <div className="card-head">
              <h2>{s.label}</h2>
              <span className="count">
                {items.length}/{s.cap}
              </span>
            </div>
            <ul className="stack">
              {items.map((t) => (
                <TaskRow key={t.id} task={t} checkable={checkable} onOpen={onOpen} />
              ))}
              {items.length < s.cap && (
                <AddRow
                  label={s.id === 'deep' ? 'Deep block' : 'Task'}
                  placeholder={s.id === 'deep' ? 'The one thing that matters' : 'Add a task'}
                  onAdd={(title) => createTask({ title, slot: s.id, date })}
                />
              )}
            </ul>
          </section>
        );
      })}
    </>
  );
}

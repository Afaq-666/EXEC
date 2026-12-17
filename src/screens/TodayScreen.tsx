import { useState } from 'react';
import { DatePill } from '../components/DatePill';
import { SlotSections } from '../components/SlotSections';
import { TaskSheet } from '../components/TaskSheet';
import { addDays, relativeDay, shortDay } from '../lib/day';
import { forDate } from '../lib/selectors';
import { useToday } from '../lib/settings';
import { useTasks } from '../store/taskStore';

export function TodayScreen({ onPlan }: { onPlan: () => void }) {
  const tasks = useTasks();
  const today = useToday();
  const [offset, setOffset] = useState(0); // ‹ › steps through days; you can still tick off yesterday
  const [editing, setEditing] = useState<string | null>(null);
  const date = addDays(today, offset);
  const empty = forDate(tasks, date).length === 0;

  return (
    <>
      <DatePill
        label={relativeDay(date, today)}
        detail={shortDay(date)}
        onPrev={() => setOffset(offset - 1)}
        onNext={() => setOffset(offset + 1)}
        onReset={() => setOffset(0)}
      />

      {empty && offset === 0 && (
        <p className="note">
          Nothing planned yet. Add below, or pull from your holding list in{' '}
          <button className="link" onClick={onPlan}>
            Plan
          </button>
          .
        </p>
      )}

      <SlotSections tasks={tasks} date={date} checkable onOpen={(t) => setEditing(t.id)} />
      {editing && <TaskSheet id={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

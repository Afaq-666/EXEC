import { useState } from 'react';
import { fmt } from '../lib/day';
import { SLOTS } from '../lib/types';
import { remove, rename, setTag, toHolding } from '../store/actions';
import { useTasks } from '../store/taskStore';
import { Sheet } from './Sheet';
import { TagPicker } from './TagPicker';

/** Edit one task: rename, tag, send back to the holding list, or delete. */
export function TaskSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const task = useTasks().find((t) => t.id === id);
  const [title, setTitle] = useState(task?.title ?? '');
  if (!task || task.deletedAt) return null;

  const close = () => {
    rename(task, title);
    onClose();
  };
  const where = task.date
    ? `${SLOTS.find((s) => s.id === task.slot)?.label ?? 'Planned'} · ${fmt(task.date, { weekday: 'short', day: 'numeric', month: 'short' })}`
    : 'Holding list';

  return (
    <Sheet onClose={close}>
      <p className="eyebrow">{where}</p>
      <input
        className="field"
        value={title}
        enterKeyHint="done"
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && close()}
      />
      <div className="sheet-row">
        <TagPicker value={task.tag} onChange={(t) => setTag(task, t)} />
      </div>
      <div className="sheet-actions">
        {task.date && (
          <button
            className="btn"
            onClick={() => {
              // One write: two separate patches would both start from the old
              // copy of the task, and the second would undo the first.
              toHolding({ ...task, title: title.trim() || task.title });
              onClose();
            }}
          >
            Move to holding list
          </button>
        )}
        <button
          className="btn quiet"
          onClick={() => {
            remove(task);
            onClose();
          }}
        >
          Delete
        </button>
        <button className="btn primary" onClick={close}>
          Done
        </button>
      </div>
    </Sheet>
  );
}

import type { Task } from '../lib/types';
import { toggleDone } from '../store/actions';
import { CheckIcon } from './icons';

/** One task as a white chip. `checkable` shows the round tick. */
export function TaskRow({ task, checkable, onOpen }: { task: Task; checkable?: boolean; onOpen: (t: Task) => void }) {
  return (
    <li className={`task ${task.status}`}>
      {checkable && (
        <button
          className="check"
          role="checkbox"
          aria-checked={task.status === 'done'}
          aria-label={`Mark "${task.title}" ${task.status === 'done' ? 'not done' : 'done'}`}
          onClick={() => toggleDone(task)}
        >
          {task.status === 'done' && <CheckIcon />}
        </button>
      )}
      <button className="task-title" onClick={() => onOpen(task)}>
        {task.title}
      </button>
      {task.tag && <span className="tag">{task.tag}</span>}
    </li>
  );
}

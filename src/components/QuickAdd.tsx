import { useState } from 'react';
import type { Tag } from '../lib/types';
import { createTask } from '../store/actions';
import { Sheet } from './Sheet';
import { TagPicker } from './TagPicker';

/** The "+" button's sheet: drop an errand into the holding list in a few seconds. */
export function QuickAdd({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState<Tag | null>(null);

  const save = () => {
    if (!title.trim()) return;
    createTask({ title, tag });
    onClose();
  };

  return (
    <Sheet title="Holding list" onClose={onClose}>
      <input
        className="field"
        autoFocus
        enterKeyHint="done"
        placeholder="Dentist, laundry, an idea…"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && save()}
      />
      <TagPicker value={tag} onChange={setTag} />
      <button className="btn primary wide" disabled={!title.trim()} onClick={save}>
        Add
      </button>
    </Sheet>
  );
}

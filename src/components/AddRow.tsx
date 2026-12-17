import { useRef, useState } from 'react';

/**
 * A white "+ Add" button that turns into an input. Enter saves and keeps the
 * input open for the next item; Escape discards; tapping away saves and closes.
 */
export function AddRow({ label = 'Add', placeholder, onAdd }: { label?: string; placeholder: string; onAdd: (title: string) => void }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const cancelled = useRef(false);

  if (!open) {
    return (
      <li>
        <button className="add-chip" onClick={() => setOpen(true)}>
          + {label}
        </button>
      </li>
    );
  }

  const commit = () => {
    if (value.trim()) onAdd(value);
    setValue('');
  };

  return (
    <li className="task">
      <input
        className="add-input"
        autoFocus
        enterKeyHint="done"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') {
            cancelled.current = true;
            e.currentTarget.blur();
          }
        }}
        onBlur={() => {
          if (!cancelled.current) commit();
          cancelled.current = false;
          setValue('');
          setOpen(false);
        }}
      />
    </li>
  );
}

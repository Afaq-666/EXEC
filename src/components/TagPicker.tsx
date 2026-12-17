import type { Tag } from '../lib/types';

const OPTIONS: { value: Tag | null; label: string }[] = [
  { value: null, label: 'None' },
  { value: 'work', label: 'Work' },
  { value: 'life', label: 'Life' },
];

export function TagPicker({ value, onChange }: { value: Tag | null; onChange: (t: Tag | null) => void }) {
  return (
    <div className="choice" role="radiogroup" aria-label="Tag">
      {OPTIONS.map((o) => (
        <button
          key={o.label}
          role="radio"
          aria-checked={value === o.value}
          className={`chip${value === o.value ? ' on' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

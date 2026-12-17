import { PlusIcon } from './icons';

export type TabId = 'today' | 'week' | 'plan';

const TABS: { id: TabId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'Week' },
  { id: 'plan', label: 'Plan' },
];

/** The floating glass dock: a text-only three-tab pill plus the dark quick-add circle. */
export function TabBar({ tab, onTab, onQuickAdd }: { tab: TabId; onTab: (t: TabId) => void; onQuickAdd: () => void }) {
  return (
    <div className="dock">
      <nav className="tabbar glass" aria-label="Sections">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            className={`tab${tab === id ? ' active' : ''}`}
            aria-current={tab === id ? 'page' : undefined}
            onClick={() => onTab(id)}
          >
            {label}
          </button>
        ))}
      </nav>
      <button className="fab" aria-label="Quick add to holding list" onClick={onQuickAdd}>
        <PlusIcon />
      </button>
    </div>
  );
}

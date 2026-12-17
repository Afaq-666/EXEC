import type { ReactNode } from 'react';
import { ChevronIcon } from './icons';

/**
 * The floating glass pill at the top of every screen: ‹ Today · Fri 18 Dec ›.
 * Tapping the label jumps back to the default (today / tomorrow / this week).
 */
export function DatePill({
  label,
  detail,
  onPrev,
  onNext,
  onReset,
  prevDisabled,
  nextDisabled,
  corner,
}: {
  label: string;
  detail: string;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
  prevDisabled?: boolean;
  nextDisabled?: boolean;
  corner?: ReactNode;
}) {
  return (
    <div className="topbar">
      <div className="date-pill glass">
        <button className="nav-arrow" aria-label="Previous" onClick={onPrev} disabled={prevDisabled}>
          <ChevronIcon dir="left" />
        </button>
        <button className="nav-label" onClick={onReset}>
          <strong>{label}</strong>
          <span> · {detail}</span>
        </button>
        <button className="nav-arrow" aria-label="Next" onClick={onNext} disabled={nextDisabled}>
          <ChevronIcon dir="right" />
        </button>
      </div>
      {corner && <div className="corner">{corner}</div>}
    </div>
  );
}

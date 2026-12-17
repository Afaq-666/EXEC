# EXEC — An Execution Layer for Tasks

A personal planning app: plan tomorrow's 3-3-3 list the night before, do it the
next day, see what slipped in the Week tab. Installable PWA (React + Vite + TS),
optional Supabase sync.

## How to work with me (the owner)

I'm building this partly to learn how an app like this is architected.

- **Before any architectural decision** (new dependency, data model change,
  storage/sync change, new screen or tab, routing, state management), stop and
  explain: the concept in plain words, 2–3 options with pros and cons, and your
  recommendation. Then ask me. Don't assume.
- Small UI tweaks and bug fixes inside the existing structure: just do them, and
  say briefly what you changed and why.
- When you add something non-obvious, leave a short comment saying *why*.

## Product rules (non-negotiable)

- Visual reference: `UI inspo/image.png`. Pure monochrome, always light (no dark
  mode): soft grey canvas `#ECECEE` with blurred light/shadow blobs, frosted
  rounded cards (radius 20), white chip buttons inside cards, dark charcoal
  `#2F2F32` for the main action and for anything selected. No accent colours.
- A glass date pill (‹ label · date ›) sits at the top of every screen.
- **No streaks, no badges, no scores, no red, no "overdue" banners.** Missed tasks
  are shown neutrally in Week → Missed, never on Today.
- Three tabs only: `Today` · `Week` · `Plan`, text-only in a floating glass pill
  (active tab = white pill), plus the separate dark `+` quick-add circle (goes to
  the holding list).
- Today is organised by energy: `1 · Deep Work`, `3 · Short & Errands`,
  `3 · Maintenance`. The caps (1/3/3) are enforced.
- The day ends at a configurable hour (default 4 AM), not midnight.

## Architecture

- `src/lib/types.ts` — the one record, `Task`. A task's *place* is derived from
  its fields (`date = null` → holding list; `date < today && open` → Missed).
  Nothing runs at midnight; screens are queries (`src/lib/selectors.ts`).
- `src/store/taskStore.ts` — the single storage layer. Writes go to
  localStorage first, then Supabase if signed in. `sync()` pulls everything and
  merges by `updatedAt` (last write wins). Deletes are tombstones (`deletedAt`).
- `src/store/actions.ts` — every mutation. Screens never write to storage directly.
- `src/store/remote.ts` — the only file that imports Supabase.
- `public/sw.js` — hand-written service worker (offline shell). Bump `CACHE` when
  its logic changes.
- `supabase/schema.sql` — table + row-level security.

## Commands

- `npm run dev` — dev server (no service worker in dev)
- `npm run build` — typecheck + production build to `dist/`
- `npm run preview` — serve the build locally
- `npm run icons` — regenerate PNG icons

## Not built yet (decide with me first)

- Daily log fields (wake time, meals, energy, weight, job apps)
- Week-tab layout beyond the 7-day dot grid + Missed shelf
- Obsidian / data export

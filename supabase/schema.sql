-- Run once in Supabase → SQL Editor.
-- One table. Rows are never hard-deleted by the app: deleted_at is a "tombstone",
-- so a delete on your phone can sync to your laptop like any other change.

create table if not exists public.tasks (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  title       text not null,
  slot        text check (slot in ('deep', 'short', 'maint')),
  date        date,                       -- null = holding list
  status      text not null default 'open' check (status in ('open', 'done', 'dropped')),
  tag         text check (tag in ('work', 'life')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),   -- last-write-wins sync uses this
  done_at     timestamptz,
  deleted_at  timestamptz
);

create index if not exists tasks_user_updated on public.tasks (user_id, updated_at);

-- Row-level security: each signed-in user can only ever see and write their own rows.
alter table public.tasks enable row level security;

drop policy if exists "own tasks" on public.tasks;
create policy "own tasks" on public.tasks
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

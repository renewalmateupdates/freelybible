-- The Sacred Shelves accounts: one row per reader with their saved verses, notes,
-- bookmarks and plans (lib/account.ts). Run once in the Supabase SQL editor.
create table if not exists public.reader_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  saved jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.reader_state enable row level security;

drop policy if exists "readers read their own row" on public.reader_state;
create policy "readers read their own row" on public.reader_state
  for select using (auth.uid() = user_id);
drop policy if exists "readers insert their own row" on public.reader_state;
create policy "readers insert their own row" on public.reader_state
  for insert with check (auth.uid() = user_id);
drop policy if exists "readers update their own row" on public.reader_state;
create policy "readers update their own row" on public.reader_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "readers delete their own row" on public.reader_state;
create policy "readers delete their own row" on public.reader_state
  for delete using (auth.uid() = user_id);

-- A heavy reader's notes are tens of kilobytes; refuse anything absurd.
alter table public.reader_state drop constraint if exists reader_state_size;
alter table public.reader_state add constraint reader_state_size check (pg_column_size(saved) < 2000000);

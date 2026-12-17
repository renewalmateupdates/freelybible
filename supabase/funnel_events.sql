-- The Sacred Shelves funnel: one row per step a visitor takes (ask-server/funnel.mjs).
-- Written only by the ask server with the service key; no policies, so no browser
-- can read or write it. Run once in the Supabase SQL editor.
create table if not exists public.funnel_events (
  id bigserial primary key,
  at timestamptz not null default now(),
  visitor text not null,
  user_id uuid references auth.users (id) on delete set null,
  event text not null,
  props jsonb not null default '{}'::jsonb
);
alter table public.funnel_events enable row level security;
create index if not exists funnel_events_at on public.funnel_events (at desc);
create index if not exists funnel_events_event_at on public.funnel_events (event, at desc);

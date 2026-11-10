-- Toetsmodus voor het rekentoestel. Geen berekeningen, alleen sessie en status.
-- Een actieve lock hoort bij de leerling, niet bij een browser.

create table if not exists exam_sessions (
  id text primary key,
  teacher_user_id text not null,
  class_id text not null,
  class_name text not null,
  title text not null,
  code text not null,
  preset text not null,
  duration_min integer not null,
  planned_end timestamptz not null,
  status text not null default 'active',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  ended_by text not null default ''
);

create index if not exists exam_sessions_status_idx on exam_sessions (status, teacher_user_id);
create unique index if not exists exam_sessions_active_code_idx on exam_sessions (code) where status = 'active';

create table if not exists exam_participants (
  session_id text not null references exam_sessions (id) on delete cascade,
  user_id text not null,
  student_id text not null,
  display_name text not null,
  state text not null default 'waiting',
  joined_at timestamptz,
  last_seen timestamptz,
  finished_at timestamptz,
  primary key (session_id, user_id)
);

create index if not exists exam_participants_user_idx on exam_participants (user_id);

-- Eén actieve toets per leerling. Oude locks worden bij een nieuwe start opgeruimd.
create table if not exists exam_locks (
  user_id text primary key,
  session_id text not null
);

create index if not exists exam_locks_session_idx on exam_locks (session_id);

create table if not exists exam_workspaces (
  session_id text not null,
  user_id text not null,
  revision integer not null default 1,
  payload text not null,
  updated_at timestamptz not null default now(),
  primary key (session_id, user_id)
);

create table if not exists exam_events (
  id text primary key,
  at timestamptz not null default now(),
  session_id text not null,
  actor_id text not null,
  action text not null,
  detail text not null default ''
);

create index if not exists exam_events_at_idx on exam_events (at desc);

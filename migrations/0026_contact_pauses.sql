alter table contact_bookings add column if not exists parent_name text not null default '';

create table if not exists contact_pause_requests (
  id text primary key,
  evening_id text not null references contact_evenings (id) on delete cascade,
  teacher_id text not null references teachers (id) on delete cascade,
  starts_at text not null,
  ends_at text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create index if not exists contact_pause_evening_idx on contact_pause_requests (evening_id, teacher_id);

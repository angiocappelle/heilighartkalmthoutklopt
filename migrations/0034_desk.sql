create table if not exists bookable_items (
  id text primary key,
  kind text not null,
  name text not null,
  detail text not null default ''
);

insert into bookable_items (id, kind, name, detail) values
  ('lokaal-informatica', 'lokaal', 'Informaticazaal', 'Computers'),
  ('lokaal-poly', 'lokaal', 'Polyvalente zaal', ''),
  ('lokaal-stem', 'lokaal', 'STEM-lokaal', ''),
  ('kar-laptop', 'kar', 'Laptopkar', 'Kar met laptops'),
  ('kar-ipad', 'kar', 'iPad-kar', 'Kar met iPads'),
  ('mat-beamer-1', 'materiaal', 'Beamer 1', 'Mobiele beamer'),
  ('mat-beamer-2', 'materiaal', 'Beamer 2', 'Mobiele beamer')
on conflict (id) do nothing;

create table if not exists bookings (
  id text primary key,
  item_id text not null references bookable_items (id) on delete cascade,
  user_id text not null,
  who_name text not null default '',
  starts_on date not null,
  slot text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists bookings_item_idx on bookings (item_id, starts_on);

create table if not exists ict_tickets (
  id text primary key,
  user_id text not null,
  who_name text not null default '',
  device text not null,
  place text not null default '',
  problem text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists deliberations (
  student_id text not null references students (id) on delete cascade,
  period_id text not null,
  attest text not null default '',
  clause text not null default '',
  warning text not null default '',
  holiday_task text not null default '',
  author_name text not null default '',
  updated_at timestamptz not null default now(),
  primary key (student_id, period_id)
);

create table if not exists entra_link (
  id text primary key,
  tenant text not null default '',
  client_id text not null default '',
  client_secret text not null default '',
  enabled boolean not null default false
);

insert into entra_link (id) values ('school') on conflict do nothing;

create table if not exists microsoft_sessions (
  session_id text primary key,
  user_id text not null,
  created_at timestamptz not null default now()
);

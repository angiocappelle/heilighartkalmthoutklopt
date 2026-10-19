-- Intern leerlingvolgsysteem. Leerlingen en ouders lezen dit niet, behalve gedeelde maatregelen.

create table if not exists care_members (
  user_id text primary key,
  added_at timestamptz not null default now()
);

create table if not exists care_notes (
  id text primary key,
  student_id text not null references students (id) on delete cascade,
  author_id text not null,
  author_name text not null,
  category text not null,
  title text not null,
  body text not null default '',
  confidential boolean not null default false,
  noted_on date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists care_notes_student_idx on care_notes (student_id, noted_on);

create table if not exists care_measures (
  id text primary key,
  student_id text not null references students (id) on delete cascade,
  author_id text not null,
  kind text not null,
  title text not null,
  detail text not null default '',
  shared boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists care_measures_student_idx on care_measures (student_id);

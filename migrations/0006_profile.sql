-- Profiel, meldingen en ouderaccounts.
-- Een leerling vult zelf twee ouders in. Een ouder ziet alleen het eigen kind.

alter table students add column if not exists email text not null default '';
alter table students add column if not exists user_id text;
create unique index if not exists students_email_idx on students (lower(email)) where email <> '';
create unique index if not exists students_user_idx on students (user_id) where user_id is not null;

alter table teachers add column if not exists user_id text;
create unique index if not exists teachers_user_idx on teachers (user_id) where user_id is not null;

create table if not exists user_settings (
  user_id text primary key,
  phone text not null default '',
  language text not null default 'nl',
  notify_mail boolean not null default true,
  notify_planner boolean not null default true,
  notify_grades boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists guardians (
  id text primary key,
  student_id text not null references students (id) on delete cascade,
  slot smallint not null check (slot in (1, 2)),
  name text not null,
  email text not null,
  user_id text,
  unique (student_id, slot)
);

create index if not exists guardians_email_idx on guardians (lower(email));
create index if not exists guardians_user_idx on guardians (user_id);

create table if not exists planner_items (
  id text primary key,
  class_id text not null references school_classes (id) on delete cascade,
  title text not null,
  body text not null default '',
  due_on date,
  created_by text not null,
  created_at timestamptz not null default now()
);

create table if not exists grades (
  id text primary key,
  student_id text not null references students (id) on delete cascade,
  subject text not null,
  score numeric(5, 1) not null,
  max_score numeric(5, 1) not null default 10,
  note text not null default '',
  graded_on date not null default current_date
);

create index if not exists grades_student_idx on grades (student_id);

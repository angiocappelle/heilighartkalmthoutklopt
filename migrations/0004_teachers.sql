-- Leerkrachten en hun vakken per klas. Enkel een beheerder leest of schrijft dit.

create table if not exists teachers (
  id text primary key,
  first_name text not null,
  last_name text not null,
  email text not null default '',
  created_at timestamptz not null default now()
);

create unique index if not exists teachers_email_idx on teachers (lower(email)) where email <> '';

create table if not exists subjects (
  id text primary key,
  name text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists subjects_name_idx on subjects (lower(name));

create table if not exists teacher_subjects (
  id text primary key,
  teacher_id text not null references teachers (id) on delete cascade,
  subject_id text not null references subjects (id) on delete cascade,
  unique (teacher_id, subject_id)
);

create table if not exists teacher_subject_classes (
  teacher_subject_id text not null references teacher_subjects (id) on delete cascade,
  class_id text not null references school_classes (id) on delete cascade,
  primary key (teacher_subject_id, class_id)
);

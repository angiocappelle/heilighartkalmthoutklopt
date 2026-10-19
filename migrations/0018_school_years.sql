alter table school_classes add column if not exists closed_on text not null default '';
alter table evaluation_periods add column if not exists year_label text not null default '';

create table if not exists school_years (
  id text primary key,
  label text not null,
  phase text not null,
  starts_on date not null,
  ends_on date not null
);

create table if not exists year_classes (
  id text primary key,
  year_id text not null references school_years (id) on delete cascade,
  name text not null,
  grade text not null default ''
);

create table if not exists year_students (
  id text primary key,
  year_id text not null references school_years (id) on delete cascade,
  class_id text references year_classes (id) on delete set null,
  source_student_id text,
  first_name text not null,
  last_name text not null,
  student_number text not null default '',
  email text not null default ''
);

create table if not exists year_memberships (
  year_id text not null references school_years (id) on delete cascade,
  student_id text not null,
  class_id text not null,
  class_name text not null,
  primary key (year_id, student_id)
);

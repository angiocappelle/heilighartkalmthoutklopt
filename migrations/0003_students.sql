-- Leerlingenadministratie. Enkel een beheerder mag deze tabellen lezen of schrijven.

create table if not exists staff_roles (
  user_id text primary key,
  role text not null
);

create table if not exists school_classes (
  id text primary key,
  name text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists school_classes_name_idx on school_classes (lower(name));

create table if not exists students (
  id text primary key,
  first_name text not null,
  last_name text not null,
  student_number text not null default '',
  class_id text references school_classes (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists students_class_idx on students (class_id);
create unique index if not exists students_number_idx on students (student_number) where student_number <> '';

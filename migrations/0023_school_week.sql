alter table assessments add column if not exists visible_on date;

create table if not exists school_flags (
  id text primary key,
  hide_scores boolean not null default false
);

insert into school_flags (id) values ('school') on conflict do nothing;

create table if not exists lesson_remarks (
  id text primary key,
  slot_id text not null,
  occurs_on date not null,
  student_id text not null references students (id) on delete cascade,
  author_id text not null default '',
  body text not null,
  created_at timestamptz not null default now(),
  unique (slot_id, occurs_on, student_id)
);

create table if not exists contact_evenings (
  id text primary key,
  title text not null,
  occurs_on date not null,
  starts_at text not null,
  ends_at text not null,
  slot_minutes smallint not null default 15,
  open boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists contact_teachers (
  evening_id text not null references contact_evenings (id) on delete cascade,
  teacher_id text not null references teachers (id) on delete cascade,
  primary key (evening_id, teacher_id)
);

create table if not exists contact_bookings (
  id text primary key,
  evening_id text not null references contact_evenings (id) on delete cascade,
  teacher_id text not null references teachers (id) on delete cascade,
  student_id text not null references students (id) on delete cascade,
  starts_at text not null,
  guardian_user_id text not null,
  created_at timestamptz not null default now(),
  unique (evening_id, teacher_id, starts_at),
  unique (evening_id, teacher_id, student_id)
);

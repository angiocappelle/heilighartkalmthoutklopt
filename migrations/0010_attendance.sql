-- Aanwezigheid per lesuur, gekoppeld aan het rooster.

create table if not exists attendance_rolls (
  id text primary key,
  slot_id text references schedule_slots (id) on delete set null,
  class_id text not null references school_classes (id) on delete cascade,
  occurs_on date not null,
  period smallint not null check (period between 1 and 12),
  subject_label text not null default '',
  teacher_id text,
  confirmed_at timestamptz,
  confirmed_by text,
  unique (class_id, occurs_on, period)
);

create table if not exists attendance_marks (
  id text primary key,
  roll_id text not null references attendance_rolls (id) on delete cascade,
  student_id text not null references students (id) on delete cascade,
  status text not null default 'present',
  minutes_late smallint,
  note text not null default '',
  updated_by text,
  updated_at timestamptz not null default now(),
  unique (roll_id, student_id)
);

create index if not exists attendance_marks_student_idx on attendance_marks (student_id);

create table if not exists absence_notices (
  id text primary key,
  student_id text not null references students (id) on delete cascade,
  starts_on date not null,
  ends_on date not null,
  reason text not null,
  file_name text not null default '',
  file_mime text not null default '',
  file_content text not null default '',
  created_by text not null,
  created_at timestamptz not null default now()
);

create index if not exists absence_notices_student_idx on absence_notices (student_id, starts_on);

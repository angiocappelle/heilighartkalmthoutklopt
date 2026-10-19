-- Puntenboek: periodes, toetsen, cijfers en het rapport.

create table if not exists evaluation_periods (
  id text primary key,
  name text not null,
  starts_on date not null,
  ends_on date not null,
  published boolean not null default false,
  approved_at timestamptz
);

create table if not exists assessments (
  id text primary key,
  class_id text not null references school_classes (id) on delete cascade,
  subject_id text not null references subjects (id) on delete cascade,
  teacher_id text references teachers (id) on delete set null,
  period_id text not null references evaluation_periods (id) on delete cascade,
  title text not null,
  kind text not null default 'test',
  max_score numeric(6, 1) not null default 20,
  weight numeric(4, 1) not null default 1,
  assessed_on date not null default current_date
);

create index if not exists assessments_book_idx on assessments (class_id, subject_id, period_id);

create table if not exists score_entries (
  id text primary key,
  assessment_id text not null references assessments (id) on delete cascade,
  student_id text not null references students (id) on delete cascade,
  score numeric(6, 1),
  comment text not null default '',
  unique (assessment_id, student_id)
);

create table if not exists report_cards (
  period_id text not null references evaluation_periods (id) on delete cascade,
  student_id text not null references students (id) on delete cascade,
  conduct text not null default '',
  primary key (period_id, student_id)
);

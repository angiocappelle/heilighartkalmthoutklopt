alter table school_classes add column if not exists grade text not null default '';

create table if not exists class_tutors (
  class_id text not null references school_classes (id) on delete cascade,
  slot smallint not null check (slot in (1, 2)),
  teacher_id text not null references teachers (id) on delete cascade,
  primary key (class_id, slot)
);

create table if not exists subject_comments (
  period_id text not null references evaluation_periods (id) on delete cascade,
  student_id text not null references students (id) on delete cascade,
  subject_id text not null references subjects (id) on delete cascade,
  body text not null default '',
  primary key (period_id, student_id, subject_id)
);

create table if not exists report_layout (
  id text primary key,
  school_year text not null default '',
  title text not null default 'Voortgangsrapport',
  footer_left text not null default '',
  footer_right text not null default '',
  fail_below integer not null default 50,
  show_hours boolean not null default true,
  as_percent boolean not null default true,
  council_label text not null default 'Klassenraad commentaar:',
  tutor_label text not null default 'Handtekening klassenleraar',
  parent_label text not null default 'Handtekening ouders'
);

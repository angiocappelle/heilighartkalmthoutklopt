-- Eén vak kan voor meerdere klassen tegelijk dienen. Documenten, links en opdrachten horen dan bij de leerkracht en het vak, niet bij één klas.

alter table course_posts add column if not exists owner_teacher_id text not null default '';
alter table course_posts add column if not exists audience text not null default 'class';
alter table course_posts alter column class_id drop not null;

alter table course_folders add column if not exists owner_teacher_id text not null default '';
alter table course_folders add column if not exists audience text not null default 'class';
alter table course_folders alter column class_id drop not null;

alter table course_tasks add column if not exists owner_teacher_id text not null default '';
alter table course_tasks add column if not exists audience text not null default 'class';
alter table course_tasks alter column class_id drop not null;

alter table course_quizzes add column if not exists owner_teacher_id text not null default '';
alter table course_quizzes add column if not exists audience text not null default 'class';
alter table course_quizzes alter column class_id drop not null;

create table if not exists course_links (
  id text primary key,
  class_id text references school_classes (id) on delete cascade,
  subject_id text not null references subjects (id) on delete cascade,
  owner_teacher_id text not null default '',
  audience text not null default 'class',
  title text not null,
  url text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists course_links_subject_idx on course_links (subject_id, owner_teacher_id);

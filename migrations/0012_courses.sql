-- Digitale klasomgeving per vak en klas.

create table if not exists course_posts (
  id text primary key,
  class_id text not null references school_classes (id) on delete cascade,
  subject_id text not null references subjects (id) on delete cascade,
  title text not null,
  body text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists course_folders (
  id text primary key,
  class_id text not null references school_classes (id) on delete cascade,
  subject_id text not null references subjects (id) on delete cascade,
  parent_id text references course_folders (id) on delete cascade,
  name text not null,
  visible_from date
);

create table if not exists course_files (
  id text primary key,
  folder_id text not null references course_folders (id) on delete cascade,
  name text not null,
  mime text not null default '',
  content text not null default '',
  link_url text not null default ''
);

create table if not exists course_tasks (
  id text primary key,
  class_id text not null references school_classes (id) on delete cascade,
  subject_id text not null references subjects (id) on delete cascade,
  title text not null,
  instructions text not null default '',
  due_at text not null,
  group_work boolean not null default false,
  max_score numeric(5, 1) not null default 20,
  file_name text not null default '',
  file_mime text not null default '',
  file_content text not null default '',
  planner_item_id text,
  created_by text not null
);

create table if not exists course_submissions (
  id text primary key,
  task_id text not null references course_tasks (id) on delete cascade,
  student_id text not null references students (id) on delete cascade,
  file_name text not null,
  file_mime text not null default '',
  file_content text not null default '',
  submitted_at text not null,
  late boolean not null default false,
  feedback text not null default '',
  score numeric(5, 1),
  return_name text not null default '',
  return_mime text not null default '',
  return_content text not null default '',
  unique (task_id, student_id)
);

create table if not exists course_quizzes (
  id text primary key,
  class_id text not null references school_classes (id) on delete cascade,
  subject_id text not null references subjects (id) on delete cascade,
  title text not null,
  mode text not null default 'practice',
  minutes integer,
  questions text not null default '[]',
  created_by text not null
);

create table if not exists course_attempts (
  id text primary key,
  quiz_id text not null references course_quizzes (id) on delete cascade,
  student_id text not null references students (id) on delete cascade,
  answers text not null default '{}',
  score numeric(5, 1) not null,
  max_score numeric(5, 1) not null,
  finished_at timestamptz not null default now(),
  unique (quiz_id, student_id)
);

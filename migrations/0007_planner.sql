-- Wekelijks rooster (Untis) en de planner die erop steunt.

alter table teachers add column if not exists code text not null default '';
create unique index if not exists teachers_code_idx on teachers (lower(code)) where code <> '';

alter table user_settings add column if not exists feed_token text;
create unique index if not exists user_settings_feed_idx on user_settings (feed_token) where feed_token is not null;

create table if not exists schedule_slots (
  id text primary key,
  class_id text not null references school_classes (id) on delete cascade,
  subject_id text references subjects (id) on delete set null,
  teacher_id text references teachers (id) on delete set null,
  subject_label text not null,
  teacher_label text not null default '',
  room text not null default '',
  day_of_week smallint not null check (day_of_week between 1 and 5),
  period smallint not null check (period between 1 and 12),
  unique (class_id, day_of_week, period)
);

create index if not exists schedule_teacher_idx on schedule_slots (teacher_id, day_of_week, period);

alter table planner_items add column if not exists kind text not null default 'task';
alter table planner_items add column if not exists slot_id text references schedule_slots (id) on delete set null;
alter table planner_items add column if not exists occurs_on date;
alter table planner_items add column if not exists topic text not null default '';
alter table planner_items add column if not exists homework text not null default '';
alter table planner_items add column if not exists link_url text not null default '';
alter table planner_items add column if not exists teacher_id text;

create table if not exists planner_files (
  id text primary key,
  item_id text not null references planner_items (id) on delete cascade,
  name text not null,
  mime text not null,
  content text not null
);

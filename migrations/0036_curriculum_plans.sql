-- Leerplankoppelingen per school. Bestaande doelen blijven staan en worden niet officieel.
-- De tabel ontstaat normaal in de toepassing. Op een lege database moet ze er eerst zijn.

create table if not exists curriculum_goals (
  id text primary key,
  llinkid text not null unique,
  leerplan_code text not null default '',
  doel_code text not null default '',
  titel text not null default '',
  omschrijving text not null default '',
  vak text not null default '',
  graad text not null default '',
  sleutelcompetentie text not null default '',
  is_minimumdoel boolean not null default true
);

alter table school_classes add column if not exists stroom text not null default '';
alter table school_classes add column if not exists finaliteit text not null default '';
alter table school_classes add column if not exists richting text not null default '';

alter table curriculum_goals add column if not exists plan_id text not null default '';
alter table curriculum_goals add column if not exists source_kind text not null default 'onbevestigd';
alter table curriculum_goals add column if not exists review_state text not null default 'controle';
alter table curriculum_goals add column if not exists version_label text not null default '';
alter table curriculum_goals add column if not exists source_url text not null default '';
alter table curriculum_goals add column if not exists school_id text not null default 'school';

alter table curriculum_goals drop constraint if exists curriculum_goals_llinkid_key;

create unique index if not exists curriculum_goals_plan_code_idx on curriculum_goals (school_id, plan_id, llinkid);

create table if not exists curriculum_plans (
  id text primary key,
  school_id text not null default 'school',
  subject_id text not null default '',
  subject_name text not null,
  graad text not null default '',
  stroom text not null default '',
  finaliteit text not null default '',
  richting text not null default '',
  title text not null,
  plan_code text not null default '',
  version_label text not null default '',
  valid_from text not null default '',
  valid_until text not null default '',
  source_url text not null,
  status text not null default 'bron',
  confirmed_by text not null default '',
  confirmed_name text not null default '',
  confirmed_at timestamptz not null default now(),
  superseded_by text not null default '',
  active boolean not null default true
);

create index if not exists curriculum_plans_school_idx on curriculum_plans (school_id, subject_id);

create table if not exists lesson_goals (
  slot_id text not null,
  occurs_on date not null,
  goal_id text not null references curriculum_goals (id) on delete cascade,
  primary key (slot_id, occurs_on, goal_id)
);

create table if not exists item_goals (
  item_id text not null,
  goal_id text not null references curriculum_goals (id) on delete cascade,
  primary key (item_id, goal_id)
);

create table if not exists lesson_sheets (
  id text primary key,
  subject_label text not null default '',
  title text not null,
  theme text not null default '',
  duration text not null default '1',
  start_note text not null default '',
  material text not null default '',
  instap text not null default '',
  instap_min smallint not null default 5,
  kern text not null default '',
  kern_min smallint not null default 30,
  slot_text text not null default '',
  slot_min smallint not null default 10,
  differentiation text not null default '',
  pupil_text text not null default '',
  teacher_note text not null default '',
  attachments text not null default '',
  owner_id text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists sheet_goals (
  sheet_id text not null references lesson_sheets (id) on delete cascade,
  goal_id text not null references curriculum_goals (id) on delete cascade,
  primary key (sheet_id, goal_id)
);

alter table lesson_goals add column if not exists plan_id text not null default '';
alter table lesson_goals add column if not exists plan_version text not null default '';
alter table item_goals add column if not exists plan_id text not null default '';
alter table item_goals add column if not exists plan_version text not null default '';
alter table sheet_goals add column if not exists plan_id text not null default '';
alter table sheet_goals add column if not exists plan_version text not null default '';

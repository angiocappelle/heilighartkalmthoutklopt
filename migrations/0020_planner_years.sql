-- Vakken per jaar, eigen planner, vergaderingen, MFA per aanmelding en het rapportlogo.

alter table course_posts add column if not exists grade text not null default '';
alter table course_folders add column if not exists grade text not null default '';
alter table course_tasks add column if not exists grade text not null default '';
alter table course_quizzes add column if not exists grade text not null default '';
alter table course_links add column if not exists grade text not null default '';

alter table planner_items alter column class_id drop not null;
alter table planner_items add column if not exists owner_user_id text not null default '';
alter table planner_items add column if not exists audience text not null default 'class';

create table if not exists planner_meeting_members (
  item_id text not null references planner_items (id) on delete cascade,
  teacher_id text not null references teachers (id) on delete cascade,
  primary key (item_id, teacher_id)
);

alter table mfa_secrets add column if not exists verified_session text not null default '';
alter table report_layout add column if not exists logo text not null default '';

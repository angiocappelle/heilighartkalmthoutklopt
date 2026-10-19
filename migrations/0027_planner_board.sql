alter table planner_items add column if not exists period smallint not null default 0;

create table if not exists subject_colors (
  user_id text not null,
  subject_key text not null,
  color text not null,
  primary key (user_id, subject_key)
);

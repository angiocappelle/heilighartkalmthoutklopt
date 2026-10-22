alter table students add column if not exists left_on text not null default '';
alter table attendance_marks add column if not exists code text not null default '';
alter table attendance_marks add column if not exists parent_told boolean not null default false;
alter table messages add column if not exists ack boolean not null default false;
alter table mailbox add column if not exists acked_at timestamptz;
alter table school_flags add column if not exists absence_limit integer not null default 9;
alter table school_flags add column if not exists discipline_years integer not null default 5;
alter table school_flags add column if not exists remark_years integer not null default 2;
alter table school_flags add column if not exists anonymize_years integer not null default 2;
alter table school_flags add column if not exists retention_ran text not null default '';

create table if not exists incidents (
  id text primary key,
  student_id text not null references students (id) on delete cascade,
  noted_on date not null,
  kind text not null,
  fact text not null,
  sanction text not null default '',
  detention_on date,
  author_name text not null default ''
);

create table if not exists care_alerts (
  id text primary key,
  student_id text not null references students (id) on delete cascade,
  kind text not null,
  detail text not null default '',
  created_on date not null
);

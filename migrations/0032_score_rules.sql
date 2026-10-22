alter table evaluation_periods add column if not exists frozen boolean not null default false;
alter table evaluation_periods add column if not exists weight numeric(5, 1) not null default 1;
alter table score_entries add column if not exists status text not null default '';
alter table score_entries add column if not exists letter text not null default '';

create table if not exists score_rules (
  subject_id text primary key references subjects (id) on delete cascade,
  dw_share integer not null default 50,
  no_exam boolean not null default false,
  report_base integer not null default 20,
  round_mode text not null default 'math',
  round_to text not null default 'tenth'
);

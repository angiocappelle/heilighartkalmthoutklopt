alter table evaluation_periods add column if not exists report_kind text not null default 'trimester';

create table if not exists period_sources (
  period_id text not null references evaluation_periods (id) on delete cascade,
  source_id text not null references evaluation_periods (id) on delete cascade,
  primary key (period_id, source_id)
);

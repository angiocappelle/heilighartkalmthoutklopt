create table if not exists calc_workspaces (
  user_id text primary key,
  revision integer not null default 1,
  payload text not null,
  updated_at timestamptz not null default now()
);

create table if not exists calc_metrics (
  bucket timestamptz not null,
  kind text not null,
  hits integer not null default 0,
  duration_ms integer not null default 0,
  primary key (bucket, kind)
);

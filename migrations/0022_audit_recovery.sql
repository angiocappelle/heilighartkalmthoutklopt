create table if not exists audit_log (
  id text primary key,
  at timestamptz not null default now(),
  actor_id text not null default '',
  actor_name text not null default '',
  area text not null,
  action text not null,
  target text not null default '',
  detail text not null default ''
);

create index if not exists audit_log_at_idx on audit_log (at desc);

create table if not exists mfa_recovery (
  id text primary key,
  user_id text not null,
  code_hash text not null,
  used_at timestamptz
);

create index if not exists mfa_recovery_user_idx on mfa_recovery (user_id);

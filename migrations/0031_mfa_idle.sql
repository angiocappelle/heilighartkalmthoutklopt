create table if not exists mfa_sessions (
  user_id text not null,
  session_id text not null,
  seen_at timestamptz not null default now(),
  primary key (user_id, session_id)
);

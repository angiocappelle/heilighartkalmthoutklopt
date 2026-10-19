create table if not exists mfa_secrets (
  user_id text primary key,
  secret text not null default '',
  enabled boolean not null default false,
  verified_until timestamptz
);

create table if not exists mfa_policy (
  id text primary key,
  mode text not null default 'pilot'
);

create table if not exists toolbox_link (
  id text primary key,
  host text not null default '',
  username text not null default '',
  password text not null default '',
  every text not null default 'weekly',
  last_sync_at timestamptz,
  last_report text not null default ''
);

alter table report_layout add column if not exists preset text not null default 'classic';
alter table report_layout add column if not exists blocks text not null default 'header,vakken,totaal,noot,klassenraad,handtekeningen,voet';

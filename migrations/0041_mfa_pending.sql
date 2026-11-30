alter table mfa_secrets add column if not exists pending_secret text not null default '';

-- Postvak hoort bij de leerling, leerkracht of ouder, niet alleen bij een login.

alter table mailbox add column if not exists owner_kind text not null default 'account';
alter table mailbox add column if not exists owner_id text not null default '';
update mailbox set owner_kind = 'account', owner_id = user_id where owner_id = '';

alter table messages add column if not exists sender_kind text not null default 'account';
alter table messages add column if not exists sender_person_id text not null default '';

create index if not exists mailbox_owner_idx on mailbox (owner_kind, owner_id, folder);

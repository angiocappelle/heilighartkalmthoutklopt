-- Ouders mailen bij een open oudercontact, en een voorbije avond kunnen wissen.

alter table contact_evenings add column if not exists remind boolean not null default false;
alter table contact_evenings add column if not exists reminded_on text not null default '';

create table if not exists contact_notices (
  evening_id text not null references contact_evenings (id) on delete cascade,
  email text not null,
  kind text not null check (kind in ('open', 'remind')),
  sent_at timestamptz not null default now(),
  primary key (evening_id, email, kind)
);

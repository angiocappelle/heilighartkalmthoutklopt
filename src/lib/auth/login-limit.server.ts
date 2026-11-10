import type { Sql } from "@/lib/db";
import { loginBlocked, loginBlockMessage } from "@/features/security/access-policy";

export async function ensureLoginAttempts(sql: Sql): Promise<void> {
  await sql`
    create table if not exists login_attempts (
      id text primary key,
      email text not null,
      tried_at timestamptz not null default now()
    )
  `;
  await sql`create index if not exists login_attempts_email_idx on login_attempts (email, tried_at)`;
}

export async function assertLoginAllowed(sql: Sql, email: string): Promise<void> {
  const address = email.trim().toLowerCase();
  if (!address) return;
  await ensureLoginAttempts(sql);
  await sql`delete from login_attempts where email = ${address} and tried_at < now() - interval '15 minutes'`;
  const rows = await sql<{ n: number | string }>`
    select count(*) as n from login_attempts where email = ${address} and tried_at >= now() - interval '15 minutes'
  `;
  if (loginBlocked(Number(rows[0]?.n ?? 0))) throw new Error(loginBlockMessage());
}

export async function noteLoginFailure(sql: Sql, email: string): Promise<void> {
  const address = email.trim().toLowerCase();
  if (!address) return;
  await ensureLoginAttempts(sql);
  await sql`insert into login_attempts (id, email) values (${crypto.randomUUID()}, ${address})`;
}

export async function clearLoginFailures(sql: Sql, email: string): Promise<void> {
  const address = email.trim().toLowerCase();
  if (!address) return;
  await ensureLoginAttempts(sql);
  await sql`delete from login_attempts where email = ${address}`;
}

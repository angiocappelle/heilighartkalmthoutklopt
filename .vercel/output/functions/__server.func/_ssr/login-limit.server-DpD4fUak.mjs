import { i as loginBlocked, r as loginBlockMessage } from "./access-policy-CzhOAdQH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-limit.server-DpD4fUak.js
async function ensureLoginAttempts(sql) {
	await sql`
    create table if not exists login_attempts (
      id text primary key,
      email text not null,
      tried_at timestamptz not null default now()
    )
  `;
	await sql`create index if not exists login_attempts_email_idx on login_attempts (email, tried_at)`;
}
async function assertLoginAllowed(sql, email) {
	const address = email.trim().toLowerCase();
	if (!address) return;
	await ensureLoginAttempts(sql);
	await sql`delete from login_attempts where email = ${address} and tried_at < now() - interval '15 minutes'`;
	const rows = await sql`
    select count(*) as n from login_attempts where email = ${address} and tried_at >= now() - interval '15 minutes'
  `;
	if (loginBlocked(Number(rows[0]?.n ?? 0))) throw new Error(loginBlockMessage());
}
async function noteLoginFailure(sql, email) {
	const address = email.trim().toLowerCase();
	if (!address) return;
	await ensureLoginAttempts(sql);
	await sql`insert into login_attempts (id, email) values (${crypto.randomUUID()}, ${address})`;
}
async function clearLoginFailures(sql, email) {
	const address = email.trim().toLowerCase();
	if (!address) return;
	await ensureLoginAttempts(sql);
	await sql`delete from login_attempts where email = ${address}`;
}
//#endregion
export { assertLoginAllowed, clearLoginFailures, noteLoginFailure };

import { s as ownerInstall } from "./access-policy-CzhOAdQH.mjs";
import { readFileSync } from "node:fs";
//#region node_modules/.nitro/vite/services/ssr/assets/owner.server-BqT7sJRg.js
function clean(value) {
	return value?.trim().replace(/^["']|["']$/g, "").trim().toLowerCase() ?? "";
}
/** Built-in school owner. A server setting can override this, but this address always stays beheerder. */
var builtInOwner = "angiocappelle@gmail.com";
/**
* One-time rescue password for the owner. Changed only by bumping the stamp,
* so a later password choice in Profiel is not overwritten on the next visit.
*/
var ownerRescuePassword = "KloptBeheer26";
var ownerRescueStamp = "2026-11-09-beheer";
/** School owner. The server setting wins when it is filled in. Otherwise the built-in address. */
function ownerEmail() {
	const fromEnv = clean(process.env.KLOPT_OWNER_EMAIL);
	if (fromEnv) return fromEnv;
	try {
		const fromFile = clean(readFileSync(".env", "utf8").split("\n").find((item) => item.startsWith("KLOPT_OWNER_EMAIL="))?.slice(18));
		if (fromFile) return fromFile;
	} catch {}
	return builtInOwner;
}
/** Create the owner account, keep it beheerder, and set the rescue password once. */
async function ensureOwnerAccount(sql) {
	const email = ownerEmail();
	if (!email) return;
	await sql`
    create table if not exists owner_pass_stamp (
      id text primary key,
      stamp text not null
    )
  `;
	let userId = (await sql`select id from "user" where lower(email) = ${email} limit 1`)[0]?.id ?? "";
	if (!userId) {
		userId = crypto.randomUUID();
		await sql`
      insert into "user" ("id", "name", "email", "emailVerified", "createdAt", "updatedAt")
      values (${userId}, 'Angio Cappelle', ${email}, true, now(), now())
    `;
	} else await sql`update "user" set "emailVerified" = true, "updatedAt" = now() where id = ${userId}`;
	await sql`update students set user_id = null where lower(email) = ${email} or user_id = ${userId}`;
	await sql`update students set email = '' where lower(email) = ${email}`;
	await sql`update guardians set user_id = null where lower(email) = ${email} or user_id = ${userId}`;
	const roles = await sql`select user_id from staff_roles where user_id = ${userId} limit 1`;
	if (ownerInstall(Boolean(roles[0])) === "grant") await sql`
      insert into staff_roles (user_id, role, duty)
      values (${userId}, 'admin', 'beheerder')
    `;
	await sql`delete from mail_confirms where email = ${email}`;
	const accounts = await sql`
    select id, password from "account" where "userId" = ${userId} and "providerId" = 'credential' limit 1
  `;
	if (accounts[0]?.password) {
		await sql`
      insert into owner_pass_stamp (id, stamp) values ('owner', ${ownerRescueStamp})
      on conflict (id) do update set stamp = excluded.stamp
    `;
		return;
	}
	const { hashPassword } = await import("./crypto-B1LfgG9R.mjs").then((n) => n.t).then((n) => n.t);
	const hash = await hashPassword(ownerRescuePassword);
	if (accounts[0]) await sql`update "account" set password = ${hash}, "updatedAt" = now() where id = ${accounts[0].id}`;
	else await sql`
      insert into "account" ("id", "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
      values (${crypto.randomUUID()}, ${userId}, 'credential', ${userId}, ${hash}, now(), now())
    `;
	await sql`
    insert into owner_pass_stamp (id, stamp) values ('owner', ${ownerRescueStamp})
    on conflict (id) do update set stamp = excluded.stamp
  `;
}
/** The signed-in owner is always beheerder, even if an older account row was missed. */
async function claimOwner(sql, userId) {
	const email = ownerEmail();
	if (!email || !userId) return false;
	if (((await sql`select email from "user" where id = ${userId} limit 1`)[0]?.email ?? "").trim().toLowerCase() !== email) return false;
	await sql`update "user" set "emailVerified" = true where id = ${userId}`;
	const roles = await sql`select user_id from staff_roles where user_id = ${userId} limit 1`;
	if (ownerInstall(Boolean(roles[0])) === "grant") await sql`
      insert into staff_roles (user_id, role, duty)
      values (${userId}, 'admin', 'beheerder')
    `;
	return true;
}
async function ownerUsesRescuePassword(sql, userId) {
	const email = ownerEmail();
	if (((await sql`select email from "user" where id = ${userId} limit 1`)[0]?.email ?? "").trim().toLowerCase() !== email) return false;
	const hash = (await sql`
    select password from "account" where "userId" = ${userId} and "providerId" = 'credential' limit 1
  `)[0]?.password ?? "";
	if (!hash) return false;
	try {
		const { verifyPassword } = await import("./crypto-B1LfgG9R.mjs").then((n) => n.t).then((n) => n.t);
		return await verifyPassword({
			password: ownerRescuePassword,
			hash
		});
	} catch {
		return false;
	}
}
/** Replace the rescue password. Only the owner account can call this. */
async function replaceOwnerRescuePassword(sql, userId, password) {
	const email = ownerEmail();
	if (((await sql`select email from "user" where id = ${userId} limit 1`)[0]?.email ?? "").trim().toLowerCase() !== email) throw new Error("Enkel de beheerder kan dit wachtwoord kiezen.");
	const { hashPassword } = await import("./crypto-B1LfgG9R.mjs").then((n) => n.t).then((n) => n.t);
	const hash = await hashPassword(password);
	const accounts = await sql`
    select id from "account" where "userId" = ${userId} and "providerId" = 'credential' limit 1
  `;
	if (accounts[0]) await sql`update "account" set password = ${hash}, "updatedAt" = now() where id = ${accounts[0].id}`;
	else await sql`
      insert into "account" ("id", "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
      values (${crypto.randomUUID()}, ${userId}, 'credential', ${userId}, ${hash}, now(), now())
    `;
}
//#endregion
export { claimOwner, ensureOwnerAccount, ownerEmail, ownerUsesRescuePassword, replaceOwnerRescuePassword };

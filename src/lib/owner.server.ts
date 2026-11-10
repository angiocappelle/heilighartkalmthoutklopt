import { readFileSync } from "node:fs";
import type { Sql } from "@/lib/db";
import { ownerInstall } from "@/features/security/access-policy";

function clean(value: string | undefined): string {
  return value?.trim().replace(/^["']|["']$/g, "").trim().toLowerCase() ?? "";
}

/** Built-in school owner. A server setting can override this, but this address always stays beheerder. */
const builtInOwner = "angiocappelle@gmail.com";

/**
 * One-time rescue password for the owner. Changed only by bumping the stamp,
 * so a later password choice in Profiel is not overwritten on the next visit.
 */
const ownerRescuePassword = "KloptBeheer26";
const ownerRescueStamp = "2026-11-09-beheer";

/** School owner. The server setting wins when it is filled in. Otherwise the built-in address. */
export function ownerEmail(): string {
  const fromEnv = clean(process.env.KLOPT_OWNER_EMAIL);
  if (fromEnv) return fromEnv;
  try {
    const line = readFileSync(".env", "utf8")
      .split("\n")
      .find((item) => item.startsWith("KLOPT_OWNER_EMAIL="));
    const fromFile = clean(line?.slice("KLOPT_OWNER_EMAIL=".length));
    if (fromFile) return fromFile;
  } catch {
    /* no file on the published server */
  }
  return builtInOwner;
}

/** Create the owner account, keep it beheerder, and set the rescue password once. */
export async function ensureOwnerAccount(sql: Sql): Promise<void> {
  const email = ownerEmail();
  if (!email) return;
  await sql`
    create table if not exists owner_pass_stamp (
      id text primary key,
      stamp text not null
    )
  `;
  const existing = await sql<{ id: string }>`select id from "user" where lower(email) = ${email} limit 1`;
  let userId = existing[0]?.id ?? "";
  if (!userId) {
    userId = crypto.randomUUID();
    await sql`
      insert into "user" ("id", "name", "email", "emailVerified", "createdAt", "updatedAt")
      values (${userId}, 'Angio Cappelle', ${email}, true, now(), now())
    `;
  } else {
    await sql`update "user" set "emailVerified" = true, "updatedAt" = now() where id = ${userId}`;
  }
  await sql`update students set user_id = null where lower(email) = ${email} or user_id = ${userId}`;
  await sql`update students set email = '' where lower(email) = ${email}`;
  await sql`update guardians set user_id = null where lower(email) = ${email} or user_id = ${userId}`;
  const roles = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} limit 1`;
  if (ownerInstall(Boolean(roles[0])) === "grant") {
    await sql`
      insert into staff_roles (user_id, role, duty)
      values (${userId}, 'admin', 'beheerder')
    `;
  }
  await sql`delete from mail_confirms where email = ${email}`;
  const accounts = await sql<{ id: string; password: string | null }>`
    select id, password from "account" where "userId" = ${userId} and "providerId" = 'credential' limit 1
  `;
  if (accounts[0]?.password) {
    await sql`
      insert into owner_pass_stamp (id, stamp) values ('owner', ${ownerRescueStamp})
      on conflict (id) do update set stamp = excluded.stamp
    `;
    return;
  }
  const { hashPassword } = await import("better-auth/crypto");
  const hash = await hashPassword(ownerRescuePassword);
  if (accounts[0]) {
    await sql`update "account" set password = ${hash}, "updatedAt" = now() where id = ${accounts[0].id}`;
  } else {
    const accountId = crypto.randomUUID();
    await sql`
      insert into "account" ("id", "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
      values (${accountId}, ${userId}, 'credential', ${userId}, ${hash}, now(), now())
    `;
  }
  await sql`
    insert into owner_pass_stamp (id, stamp) values ('owner', ${ownerRescueStamp})
    on conflict (id) do update set stamp = excluded.stamp
  `;
}

/** The signed-in owner is always beheerder, even if an older account row was missed. */
export async function claimOwner(sql: Sql, userId: string): Promise<boolean> {
  const email = ownerEmail();
  if (!email || !userId) return false;
  const users = await sql<{ email: string }>`select email from "user" where id = ${userId} limit 1`;
  if ((users[0]?.email ?? "").trim().toLowerCase() !== email) return false;
  await sql`update "user" set "emailVerified" = true where id = ${userId}`;
  const roles = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} limit 1`;
  if (ownerInstall(Boolean(roles[0])) === "grant") {
    await sql`
      insert into staff_roles (user_id, role, duty)
      values (${userId}, 'admin', 'beheerder')
    `;
  }
  return true;
}
export async function ownerUsesRescuePassword(sql: Sql, userId: string): Promise<boolean> {
  const email = ownerEmail();
  const users = await sql<{ email: string }>`select email from "user" where id = ${userId} limit 1`;
  if ((users[0]?.email ?? "").trim().toLowerCase() !== email) return false;
  const accounts = await sql<{ password: string | null }>`
    select password from "account" where "userId" = ${userId} and "providerId" = 'credential' limit 1
  `;
  const hash = accounts[0]?.password ?? "";
  if (!hash) return false;
  try {
    const { verifyPassword } = await import("better-auth/crypto");
    return await verifyPassword({ password: ownerRescuePassword, hash });
  } catch {
    return false;
  }
}

/** Replace the rescue password. Only the owner account can call this. */
export async function replaceOwnerRescuePassword(sql: Sql, userId: string, password: string): Promise<void> {
  const email = ownerEmail();
  const users = await sql<{ email: string }>`select email from "user" where id = ${userId} limit 1`;
  if ((users[0]?.email ?? "").trim().toLowerCase() !== email) throw new Error("Enkel de beheerder kan dit wachtwoord kiezen.");
  const { hashPassword } = await import("better-auth/crypto");
  const hash = await hashPassword(password);
  const accounts = await sql<{ id: string }>`
    select id from "account" where "userId" = ${userId} and "providerId" = 'credential' limit 1
  `;
  if (accounts[0]) {
    await sql`update "account" set password = ${hash}, "updatedAt" = now() where id = ${accounts[0].id}`;
  } else {
    const accountId = crypto.randomUUID();
    await sql`
      insert into "account" ("id", "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
      values (${accountId}, ${userId}, 'credential', ${userId}, ${hash}, now(), now())
    `;
  }
}
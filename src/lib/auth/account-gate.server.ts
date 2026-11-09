import type { Sql } from "@/lib/db";

const idleMs = 4 * 60 * 60 * 1000;

const setupFns = new Set([
  "getMailConfirm",
  "confirmMailCode",
  "resendMailCode",
  "getMfaStatus",
  "beginMfa",
  "confirmMfa",
  "verifyMfa",
]);

export function isAccountSetupFn(name: string): boolean {
  return setupFns.has(name);
}

function verified(value: unknown): boolean {
  return value === true || value === "t" || value === "true";
}

async function microsoftSession(sql: Sql, sessionId: string): Promise<boolean> {
  if (!sessionId || sessionId === "dev") return false;
  const rows = await sql<{ ok: number }>`select 1 as ok from microsoft_sessions where session_id = ${sessionId} limit 1`;
  return Boolean(rows[0]);
}

async function needsMfa(sql: Sql, userId: string, email: string): Promise<boolean> {
  const secrets = await sql<{ enabled: boolean | string }>`select enabled from mfa_secrets where user_id = ${userId}`;
  const enabled = secrets[0]?.enabled;
  if (!(enabled === true || enabled === "t" || enabled === "true")) return false;
  const { ownerEmail } = await import("@/lib/owner.server");
  if (email && email === ownerEmail()) return true;
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} limit 1`;
  if (admin[0]) return true;
  if (email) {
    await sql`
      update teachers set user_id = ${userId}
      where lower(email) = ${email} and (user_id is null or user_id = ${userId})
    `;
  }
  const teacher = await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`;
  return Boolean(teacher[0]);
}

async function deviceFresh(sql: Sql, userId: string, sessionId: string): Promise<boolean> {
  if (!sessionId) return false;
  const secrets = await sql<{ enabled: boolean }>`select enabled from mfa_secrets where user_id = ${userId}`;
  if (!secrets[0]?.enabled) return false;
  const rows = await sql<{ seen_at: string | Date }>`
    select seen_at from mfa_sessions where user_id = ${userId} and session_id = ${sessionId}
  `;
  const seen = rows[0]?.seen_at ? new Date(rows[0].seen_at).getTime() : 0;
  if (!seen || Date.now() - seen > idleMs) {
    await sql`delete from mfa_sessions where user_id = ${userId} and session_id = ${sessionId}`;
    return false;
  }
  await sql`update mfa_sessions set seen_at = now() where user_id = ${userId} and session_id = ${sessionId}`;
  return true;
}

/** Email confirmed, and a fresh 4-hour device code for staff who did not sign in with Microsoft. */
export async function assertAccountReady(sql: Sql, userId: string, sessionId: string): Promise<void> {
  if (sessionId === "dev") return;
  const users = await sql<{ email: string; verified: boolean | string }>`
    select email, "emailVerified" as verified from "user" where id = ${userId} limit 1
  `;
  const user = users[0];
  if (!user) throw new Error("Bevestig eerst je schoolmail.");
  const email = (user.email ?? "").trim().toLowerCase();
  if (!verified(user.verified)) throw new Error("Bevestig eerst je schoolmail.");
  if (!(await needsMfa(sql, userId, email))) return;
  if (await microsoftSession(sql, sessionId)) return;
  if (!(await deviceFresh(sql, userId, sessionId))) throw new Error("Bevestig eerst je tweestapsverificatie.");
}

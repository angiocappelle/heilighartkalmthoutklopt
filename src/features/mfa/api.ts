import { createServerFn } from "@tanstack/react-start";
import { recordAudit } from "@/features/audit/log";
import { passwordProblem } from "@/features/profile/password-rules";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { makeSecret, otpauthUri, verifyTotp } from "@/features/mfa/totp";
import { CODE_LIMIT, emailAccepted, mustUseMfa, mustVerifyEmail, protectedDecision, type Person } from "@/features/security/access-policy";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

export type MfaState = {
  staff: boolean;
  owner: boolean;
  rescue: boolean;
  microsoft: boolean;
  mode: "pilot" | "required";
  enrolled: boolean;
  verified: boolean;
  secret: string;
  email: string;
  qr: string;
  emailDue: boolean;
};

export type MfaPerson = { userId: string; name: string; email: string };

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

async function personOf(sql: Sql, userId: string): Promise<Person> {
  const users = await sql<{ email: string }>`select email from "user" where id = ${userId} limit 1`;
  const address = users[0]?.email?.trim().toLowerCase() ?? "";
  if (address) {
    await sql`
      update teachers set user_id = ${userId}
      where lower(email) = ${address} and (user_id is null or user_id = ${userId})
    `;
  }
  const duty = await sql<{ duty: string }>`select duty from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  const teacher = await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`;
  const student = await sql<{ id: string }>`select id from students where user_id = ${userId} limit 1`;
  const parent = await sql<{ id: string }>`select id from guardians where user_id = ${userId} limit 1`;
  return {
    teacher: Boolean(teacher[0]),
    duty: duty[0]?.duty ?? "",
    student: Boolean(student[0]),
    parent: Boolean(parent[0]),
  };
}

async function staffOf(sql: Sql, userId: string): Promise<boolean> {
  return mustUseMfa(await personOf(sql, userId));
}

async function modeOf(sql: Sql): Promise<"pilot" | "required"> {
  const rows = await sql<{ mode: string }>`select mode from mfa_policy where id = 'school'`;
  return rows[0]?.mode === "required" ? "required" : "pilot";
}

const idleMs = 4 * 60 * 60 * 1000;

async function sessionFresh(sql: Sql, userId: string, sessionId: string): Promise<boolean> {
  if (!sessionId) return false;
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

async function rememberSession(sql: Sql, userId: string, sessionId: string) {
  if (!sessionId) return;
  await sql`
    insert into mfa_sessions (user_id, session_id, seen_at)
    values (${userId}, ${sessionId}, now())
    on conflict (user_id, session_id) do update set seen_at = now()
  `;
}

async function noteAttempt(sql: Sql, userId: string) {
  await sql`delete from mfa_attempts where user_id = ${userId} and tried_at < now() - interval '15 minutes'`;
  const rows = await sql<{ n: number | string }>`select count(*) as n from mfa_attempts where user_id = ${userId} and tried_at >= now() - interval '15 minutes'`;
  if (Number(rows[0]?.n ?? 0) >= CODE_LIMIT) throw new Error("Te veel codes. Wacht 15 minuten. Je account blijft bestaan. Een herstelcode of een andere beheerder helpt verder.");
  await sql`insert into mfa_attempts (id, user_id) values (${crypto.randomUUID()}, ${userId})`;
}

async function clearAttempts(sql: Sql, userId: string) {
  await sql`delete from mfa_attempts where user_id = ${userId}`;
}

async function microsoftSession(sql: Sql, sessionId: string): Promise<boolean> {
  if (!sessionId) return false;
  const rows = await sql<{ ok: number }>`select 1 as ok from microsoft_sessions where session_id = ${sessionId} limit 1`;
  return Boolean(rows[0]);
}

function isOn(value: unknown): boolean {
  return value === true || value === "t" || value === "true" || value === 1 || value === "1";
}

export async function assertStaffMfa(sql: Sql, userId: string): Promise<void> {
  const person = await personOf(sql, userId);
  if (!mustVerifyEmail(person) && !mustUseMfa(person)) return;
  const users = await sql<{ verified: boolean | string }>`select "emailVerified" as verified from "user" where id = ${userId} limit 1`;
  const verified = isOn(users[0]?.verified);
  const { requestAuth } = await import("@/lib/auth/request-auth.server");
  const sessionId = requestAuth.getStore()?.sessionId ?? "";
  const microsoft = await microsoftSession(sql, sessionId);
  const rows = await sql<{ enabled: boolean | string }>`select enabled from mfa_secrets where user_id = ${userId}`;
  const enrolled = isOn(rows[0]?.enabled);
  const sessionFreshNow = enrolled ? await sessionFresh(sql, userId, sessionId) : false;
  const decision = protectedDecision({ person, verified, microsoft, enrolled, sessionFresh: sessionFreshNow });
  if (!decision.ok) throw new Error(decision.message);
}

function codeOf(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s/g, "").slice(0, 6) : "";
}

function loginCode(value: unknown): string {
  const compact = (typeof value === "string" ? value : "").replace(/[\s-]/g, "").toUpperCase();
  if (/^\d{6}$/.test(compact)) return compact;
  if (/^[A-Z2-9]{8}$/.test(compact)) return `${compact.slice(0, 4)}-${compact.slice(4)}`;
  throw new Error("Die code klopt niet.");
}

async function setupOf(email: string, secret: string): Promise<{ secret: string; qr: string; email: string }> {
  const { toDataURL } = await import("qrcode");
  const qr = await toDataURL(otpauthUri(email, secret), {
    margin: 1,
    width: 280,
    errorCorrectionLevel: "M",
    color: { dark: "#1E293B", light: "#FFFFFF" },
  });
  return { secret, qr, email };
}

async function freshCodes(sql: Sql, userId: string): Promise<string[]> {
  const { createHash, randomInt } = await import("node:crypto");
  await sql`delete from mfa_recovery where user_id = ${userId}`;
  const codes: string[] = [];
  for (let index = 0; index < 8; index += 1) {
    let chunk = "";
    for (let place = 0; place < 8; place += 1) chunk += alphabet[randomInt(alphabet.length)];
    const code = `${chunk.slice(0, 4)}-${chunk.slice(4)}`;
    codes.push(code);
    const hash = createHash("sha256").update(chunk).digest("hex");
    await sql`insert into mfa_recovery (id, user_id, code_hash) values (${crypto.randomUUID()}, ${userId}, ${hash})`;
  }
  return codes;
}

async function useRecovery(sql: Sql, userId: string, code: string): Promise<boolean> {
  const { createHash } = await import("node:crypto");
  const hash = createHash("sha256").update(code.replace(/-/g, "")).digest("hex");
  const rows = await sql<{ id: string }>`
    select id from mfa_recovery where user_id = ${userId} and code_hash = ${hash} and used_at is null limit 1
  `;
  if (!rows[0]) return false;
  await sql`update mfa_recovery set used_at = now() where id = ${rows[0].id}`;
  return true;
}

export const getMfaStatus = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<MfaState> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const person = await personOf(sql, context.userId);
    const staff = mustUseMfa(person);
    const rows = await sql<{ secret: string; enabled: boolean; verified_session: string }>`
      select secret, enabled, verified_session from mfa_secrets where user_id = ${context.userId}
    `;
    const users = await sql<{ email: string; verified: boolean | string }>`select email, "emailVerified" as verified from "user" where id = ${context.userId} limit 1`;
    const email = users[0]?.email ?? "";
    const { ownerEmail, ownerUsesRescuePassword } = await import("@/lib/owner.server");
    const owner = email.trim().toLowerCase() === ownerEmail();
    const pending = rows[0] && !isOn(rows[0].enabled) && rows[0].secret ? await setupOf(email, rows[0].secret) : null;
    const sessionId = context.sessionId;
    const microsoft = await microsoftSession(sql, sessionId);
    const enrolled = isOn(rows[0]?.enabled);
    const verifiedMail = isOn(users[0]?.verified);
    return {
      staff,
      owner,
      rescue: owner && (await ownerUsesRescuePassword(sql, context.userId)),
      microsoft,
      mode: await modeOf(sql),
      enrolled,
      verified: microsoft || (enrolled && (await sessionFresh(sql, context.userId, sessionId))),
      secret: pending?.secret ?? "",
      email,
      qr: pending?.qr ?? "",
      emailDue: mustVerifyEmail(person) && !emailAccepted({ verified: verifiedMail, microsoft }),
    };
  });

export const replaceOwnerPassword = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((password: string) => (typeof password === "string" ? password : ""))
  .handler(async ({ context, data }) => {
    const problem = passwordProblem(data);
    if (problem) throw new Error(problem);
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const { replaceOwnerRescuePassword } = await import("@/lib/owner.server");
    await replaceOwnerRescuePassword(sql, context.userId, data);
  });

export const beginMfa = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    if (!(await staffOf(sql, context.userId))) throw new Error("Tweestapsverificatie is er voor leerkrachten, het secretariaat en beheerders.");
    const users = await sql<{ email: string }>`select email from "user" where id = ${context.userId} limit 1`;
    const secret = makeSecret();
    const existing = await sql<{ enabled: boolean | string }>`select enabled from mfa_secrets where user_id = ${context.userId}`;
    if (isOn(existing[0]?.enabled)) {
      throw new Error("De authenticator staat al aan. Een nieuwe QR-code vraagt eerst de huidige 6 cijfers of een herstelcode. Zonder telefoon zet een andere beheerder ze uit.");
    }
    await sql`
      insert into mfa_secrets (user_id, secret, enabled, verified_until)
      values (${context.userId}, ${secret}, false, null)
      on conflict (user_id) do update set secret = excluded.secret, enabled = false, verified_until = null, verified_session = ''
    `;
    await sql`delete from mfa_recovery where user_id = ${context.userId}`;
    await sql`delete from mfa_sessions where user_id = ${context.userId}`;
    return setupOf(users[0]?.email ?? "", secret);
  });

export const replaceMfa = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((code: string) => loginCode(code))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    if (!(await staffOf(sql, context.userId))) throw new Error("Tweestapsverificatie is er voor leerkrachten, het secretariaat en beheerders.");
    const rows = await sql<{ secret: string; enabled: boolean | string }>`select secret, enabled from mfa_secrets where user_id = ${context.userId}`;
    if (!isOn(rows[0]?.enabled) || !rows[0]?.secret) throw new Error("Stel eerst de authenticator in.");
    await noteAttempt(sql, context.userId);
    const totp = /^\d{6}$/.test(data) && verifyTotp(rows[0].secret, data);
    const recovery = totp ? false : await useRecovery(sql, context.userId, data);
    if (!totp && !recovery) throw new Error("Die code klopt niet. De oude authenticator blijft gewoon aan.");
    await clearAttempts(sql, context.userId);
    const secret = makeSecret();
    await sql`update mfa_secrets set pending_secret = ${secret} where user_id = ${context.userId}`;
    const users = await sql<{ email: string }>`select email from "user" where id = ${context.userId} limit 1`;
    await recordAudit(sql, { actorId: context.userId, area: "beveiliging", action: "nieuwe qr gevraagd", target: "eigen account", detail: "oude authenticator blijft tot bevestiging" });
    return setupOf(users[0]?.email ?? "", secret);
  });

export const confirmMfa = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((code: string) => codeOf(code))
  .handler(async ({ context, data }): Promise<{ codes: string[] }> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ secret: string; enabled: boolean | string; pending_secret: string }>`
      select secret, enabled, pending_secret from mfa_secrets where user_id = ${context.userId}
    `;
    await noteAttempt(sql, context.userId);
    const pending = rows[0]?.pending_secret ?? "";
    if (pending) {
      if (!verifyTotp(pending, data)) throw new Error("Die code klopt niet. Scan de nieuwe QR-code. De oude authenticator blijft aan tot deze code klopt.");
      await clearAttempts(sql, context.userId);
      await rememberSession(sql, context.userId, context.sessionId);
      await sql`
        update mfa_secrets
        set secret = ${pending}, pending_secret = '', enabled = true, verified_session = ${context.sessionId}
        where user_id = ${context.userId}
      `;
      const codes = await freshCodes(sql, context.userId);
      await recordAudit(sql, { actorId: context.userId, area: "beveiliging", action: "authenticator vervangen", target: "eigen account", detail: "8 herstelcodes" });
      return { codes };
    }
    if (!rows[0] || isOn(rows[0].enabled) || !verifyTotp(rows[0].secret, data)) throw new Error("Die code klopt niet. Kijk de tijd op je telefoon na.");
    await clearAttempts(sql, context.userId);
    await rememberSession(sql, context.userId, context.sessionId);
    await sql`update mfa_secrets set enabled = true, verified_session = ${context.sessionId} where user_id = ${context.userId}`;
    const codes = await freshCodes(sql, context.userId);
    await recordAudit(sql, { actorId: context.userId, area: "beveiliging", action: "authenticator aan", target: "eigen account", detail: "8 herstelcodes" });
    return { codes };
  });

export const verifyMfa = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((code: string) => loginCode(code))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ secret: string; enabled: boolean }>`select secret, enabled from mfa_secrets where user_id = ${context.userId}`;
    await noteAttempt(sql, context.userId);
    if (!rows[0]?.enabled) throw new Error("Die code klopt niet.");
    const totp = /^\d{6}$/.test(data) && verifyTotp(rows[0].secret, data);
    const recovery = totp ? false : await useRecovery(sql, context.userId, data);
    if (!totp && !recovery) throw new Error("Die code klopt niet.");
    await clearAttempts(sql, context.userId);
    await rememberSession(sql, context.userId, context.sessionId);
    await sql`update mfa_secrets set verified_session = ${context.sessionId} where user_id = ${context.userId}`;
    if (recovery) {
      await recordAudit(sql, { actorId: context.userId, area: "beveiliging", action: "herstelcode", target: "eigen account", detail: "eenmalig gebruikt" });
    }
  });

export const disableMfa = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((code: string) => loginCode(code))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    if ((await modeOf(sql)) === "required") throw new Error("Tweestapsverificatie is verplicht en kan niet uit. Een andere beheerder kan ze uitzetten.");
    const rows = await sql<{ secret: string; enabled: boolean }>`select secret, enabled from mfa_secrets where user_id = ${context.userId}`;
    await noteAttempt(sql, context.userId);
    const totp = Boolean(rows[0]?.enabled) && /^\d{6}$/.test(data) && verifyTotp(rows[0].secret, data);
    const recovery = totp ? false : rows[0]?.enabled ? await useRecovery(sql, context.userId, data) : false;
    if (!totp && !recovery) throw new Error("Die code klopt niet.");
    await clearAttempts(sql, context.userId);
    await sql`delete from mfa_secrets where user_id = ${context.userId}`;
    await sql`delete from mfa_recovery where user_id = ${context.userId}`;
    await sql`delete from mfa_sessions where user_id = ${context.userId}`;
    await recordAudit(sql, { actorId: context.userId, area: "beveiliging", action: "authenticator uit", target: "eigen account", detail: "" });
  });

export const setMfaMode = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((mode: string) => (mode === "required" ? "required" : "pilot"))
  .handler(async ({ context, data }) => {
    const { requireAdmin } = await import("@/features/admin/access");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    if (data !== "required") throw new Error("Tweestapsverificatie blijft verplicht voor leerkrachten, het secretariaat en beheerders.");
    await sql`
      insert into mfa_policy (id, mode) values ('school', ${data})
      on conflict (id) do update set mode = excluded.mode
    `;
    await recordAudit(sql, {
      actorId: context.userId,
      area: "beveiliging",
      action: "stand",
      target: "tweestapsverificatie",
      detail: "verplicht",
    });
  });

export const listMfaStaff = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<MfaPerson[]> => {
    const { requireAdmin } = await import("@/features/admin/access");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ id: string; name: string; email: string }>`
      select u.id, u.name, u.email
      from mfa_secrets m
      join "user" u on u.id = m.user_id
      where m.enabled = true
      order by u.name
    `;
    return rows.map((row) => ({ userId: row.id, name: row.name, email: row.email }));
  });

export const clearStaffMfa = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((userId: string) => {
    const id = typeof userId === "string" ? userId.trim() : "";
    if (!/^[\w.-]+$/.test(id) || id.length > 80) throw new Error("Die persoon bestaat niet.");
    return id;
  })
  .handler(async ({ context, data }) => {
    const { requireAdmin } = await import("@/features/admin/access");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    if (data === context.userId) throw new Error("Je eigen code zet je uit met een code uit de app of een herstelcode.");
    const people = await sql<{ name: string }>`select name from "user" where id = ${data} limit 1`;
    if (!people[0]) throw new Error("Die persoon bestaat niet.");
    await sql`delete from mfa_secrets where user_id = ${data}`;
    await sql`delete from mfa_recovery where user_id = ${data}`;
    await sql`delete from mfa_sessions where user_id = ${data}`;
    await recordAudit(sql, {
      actorId: context.userId,
      area: "beveiliging",
      action: "authenticator uit",
      target: people[0].name,
      detail: "door een beheerder",
    });
  });

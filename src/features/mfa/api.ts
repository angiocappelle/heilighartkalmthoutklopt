import { createServerFn } from "@tanstack/react-start";
import { recordAudit } from "@/features/audit/log";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { makeSecret, otpauthUri, verifyTotp } from "@/features/mfa/totp";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

export type MfaState = {
  staff: boolean;
  mode: "pilot" | "required";
  enrolled: boolean;
  verified: boolean;
  secret: string;
  email: string;
  qr: string;
};

export type MfaPerson = { userId: string; name: string; email: string };

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

async function staffOf(sql: Sql, userId: string): Promise<boolean> {
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  if (admin[0]) return true;
  const teacher = await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`;
  return Boolean(teacher[0]);
}

async function modeOf(sql: Sql): Promise<"pilot" | "required"> {
  const rows = await sql<{ mode: string }>`select mode from mfa_policy where id = 'school'`;
  return rows[0]?.mode === "required" ? "required" : "pilot";
}

export async function assertStaffMfa(sql: Sql, userId: string): Promise<void> {
  if (!(await staffOf(sql, userId))) return;
  const rows = await sql<{ enabled: boolean; verified_until: string | Date | null; verified_session: string }>`
    select enabled, verified_until, verified_session from mfa_secrets where user_id = ${userId}
  `;
  const row = rows[0];
  if (!row?.enabled) throw new Error("Bevestig eerst je tweestapsverificatie.");
  const { requestAuth } = await import("@/lib/auth/request-auth.server");
  const sessionId = requestAuth.getStore()?.sessionId ?? "";
  if (sessionId) {
    if (row.verified_session !== sessionId) throw new Error("Bevestig eerst je tweestapsverificatie.");
    return;
  }
  const until = row.verified_until ? new Date(row.verified_until).getTime() : 0;
  if (until < Date.now()) throw new Error("Bevestig eerst je tweestapsverificatie.");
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
    const staff = await staffOf(sql, context.userId);
    const rows = await sql<{ secret: string; enabled: boolean; verified_session: string }>`
      select secret, enabled, verified_session from mfa_secrets where user_id = ${context.userId}
    `;
    const users = await sql<{ email: string }>`select email from "user" where id = ${context.userId} limit 1`;
    const email = users[0]?.email ?? "";
    const pending = rows[0] && !rows[0].enabled && rows[0].secret ? await setupOf(email, rows[0].secret) : null;
    const sessionId = context.sessionId;
    return {
      staff,
      mode: await modeOf(sql),
      enrolled: Boolean(rows[0]?.enabled),
      verified: Boolean(rows[0]?.enabled) && sessionId !== "" && rows[0]?.verified_session === sessionId,
      secret: pending?.secret ?? "",
      email,
      qr: pending?.qr ?? "",
    };
  });

export const beginMfa = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    if (!(await staffOf(sql, context.userId))) throw new Error("Tweestapsverificatie is er voor beheerders en leerkrachten.");
    const users = await sql<{ email: string }>`select email from "user" where id = ${context.userId} limit 1`;
    const secret = makeSecret();
    await sql`
      insert into mfa_secrets (user_id, secret, enabled, verified_until)
      values (${context.userId}, ${secret}, false, null)
      on conflict (user_id) do update set secret = excluded.secret, enabled = false, verified_until = null, verified_session = ''
    `;
    await sql`delete from mfa_recovery where user_id = ${context.userId}`;
    return setupOf(users[0]?.email ?? "", secret);
  });

export const confirmMfa = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((code: string) => codeOf(code))
  .handler(async ({ context, data }): Promise<{ codes: string[] }> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ secret: string }>`select secret from mfa_secrets where user_id = ${context.userId}`;
    if (!rows[0] || !verifyTotp(rows[0].secret, data)) throw new Error("Die code klopt niet. Kijk de tijd op je telefoon na.");
    const until = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
    await sql`update mfa_secrets set enabled = true, verified_until = ${until}, verified_session = ${context.sessionId} where user_id = ${context.userId}`;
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
    if (!rows[0]?.enabled) throw new Error("Die code klopt niet.");
    const totp = /^\d{6}$/.test(data) && verifyTotp(rows[0].secret, data);
    const recovery = totp ? false : await useRecovery(sql, context.userId, data);
    if (!totp && !recovery) throw new Error("Die code klopt niet.");
    const until = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
    await sql`update mfa_secrets set verified_until = ${until}, verified_session = ${context.sessionId} where user_id = ${context.userId}`;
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
    const totp = Boolean(rows[0]?.enabled) && /^\d{6}$/.test(data) && verifyTotp(rows[0].secret, data);
    const recovery = totp ? false : rows[0]?.enabled ? await useRecovery(sql, context.userId, data) : false;
    if (!totp && !recovery) throw new Error("Die code klopt niet.");
    await sql`delete from mfa_secrets where user_id = ${context.userId}`;
    await sql`delete from mfa_recovery where user_id = ${context.userId}`;
    await recordAudit(sql, { actorId: context.userId, area: "beveiliging", action: "authenticator uit", target: "eigen account", detail: "" });
  });

export const setMfaMode = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((mode: string) => (mode === "required" ? "required" : "pilot"))
  .handler(async ({ context, data }) => {
    const { requireAdmin } = await import("@/features/admin/access");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`
      insert into mfa_policy (id, mode) values ('school', ${data})
      on conflict (id) do update set mode = excluded.mode
    `;
    await recordAudit(sql, {
      actorId: context.userId,
      area: "beveiliging",
      action: "stand",
      target: "tweestapsverificatie",
      detail: data === "required" ? "niemand mag zelf uitzetten" : "zelf uitzetten mag",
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
    await recordAudit(sql, {
      actorId: context.userId,
      area: "beveiliging",
      action: "authenticator uit",
      target: people[0].name,
      detail: "door een beheerder",
    });
  });

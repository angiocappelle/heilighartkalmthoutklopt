import { SCHOOL_LOGIN_COOKIE } from "@/lib/auth/school-login";
import type { Sql } from "@/lib/db";

const amp = "&" + "amp;";
const lt = "&" + "lt;";
const gt = "&" + "gt;";

function escapeHtml(value: string): string {
  return value.replaceAll("&", amp).replaceAll("<", lt).replaceAll(">", gt);
}

export function loginPage(title: string, text: string, status = 400): Response {
  const body = `<!doctype html><meta charset="utf-8"><title>${escapeHtml(title)}</title><body style="font-family:sans-serif;max-width:32rem;margin:3rem auto;padding:0 1rem"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(text)}</p><p><a href="/login">Terug naar aanmelden</a></p></body>`;
  return new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8" } });
}

async function signValue(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const raw = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  let binary = "";
  for (const byte of new Uint8Array(raw)) binary += String.fromCharCode(byte);
  return `${value}.${btoa(binary)}`;
}

/** Bekende leerling, leerkracht of ouder komt binnen. Onbekend krijgt een aanvraag, geen sessie. */
export async function finishExternalLogin(sql: Sql, input: {
  title: string;
  email: string;
  name: string;
  externalId: string;
  provider: "microsoft" | "smartschool";
  stateCookie: string;
}): Promise<Response> {
  const email = input.email.trim().toLowerCase();
  const name = input.name.replace(/[<>]/g, "").slice(0, 80) || email.split("@")[0] || "Gebruiker";
  const externalId = input.externalId.slice(0, 120) || email;
  const { ownerEmail } = await import("@/lib/owner.server");
  const owner = ownerEmail();
  const known = await sql<{ ok: number }>`
    select 1 as ok from students where lower(email) = ${email}
    union all select 1 from teachers where lower(email) = ${email}
    union all select 1 from guardians where lower(email) = ${email}
    union all select 1 from "user" u join staff_roles r on r.user_id = u.id where lower(u.email) = ${email}
    limit 1
  `;
  const { outlookPath } = await import("@/features/join/path");
  const pending = await sql<{ id: string }>`select id from join_requests where lower(email) = ${email} and status = 'pending' limit 1`;
  const path = outlookPath(Boolean(known[0] || email === owner), Boolean(pending[0]));
  if (path !== "in") {
    const headers = new Headers();
    headers.append("set-cookie", `${input.stateCookie}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
    if (path === "wait") {
      headers.set("location", "/aanvraag?wacht=1");
      return new Response(null, { status: 302, headers });
    }
    const { sealTicket } = await import("@/features/join/ticket.server");
    headers.set("location", `/aanvraag?ticket=${encodeURIComponent(sealTicket({ email, name, oid: externalId }))}`);
    return new Response(null, { status: 302, headers });
  }
  const { auth } = await import("@/lib/auth/server");
  const ctx = await auth.$context;
  const existing = await sql<{ id: string }>`select id from "user" where lower(email) = ${email} limit 1`;
  let userId = existing[0]?.id ?? "";
  if (!userId) {
    const created = await ctx.internalAdapter.createUser({ id: crypto.randomUUID(), name, email, emailVerified: true });
    userId = String(created.id);
  } else {
    await sql`update "user" set "emailVerified" = true where id = ${userId}`;
  }
  await sql`delete from mail_confirms where email = ${email}`;
  const linked = await sql<{ id: string }>`select id from "account" where "userId" = ${userId} and "providerId" = ${input.provider} limit 1`;
  if (!linked[0]) {
    await ctx.internalAdapter.linkAccount({ userId, providerId: input.provider, accountId: externalId });
  }
  if (email !== owner) {
    await sql`update students set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
    await sql`update guardians set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
  }
  await sql`update teachers set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
  const session = await ctx.internalAdapter.createSession(userId);
  const tokenValue = String(session.token ?? "");
  let sessionId = String(session.id ?? "");
  if (!sessionId && tokenValue) {
    const rows = await sql<{ id: string }>`select id from "session" where token = ${tokenValue} limit 1`;
    sessionId = rows[0]?.id ?? "";
  }
  if (!tokenValue || !sessionId) return loginPage(input.title, "Aanmelden lukte niet. Gebruik het wachtwoord van Klopt.");
  await sql`insert into microsoft_sessions (session_id, user_id) values (${sessionId}, ${userId}) on conflict (session_id) do nothing`;
  const secret = typeof ctx.secret === "string" ? ctx.secret : "";
  if (!secret) return loginPage(input.title, "Aanmelden lukte niet. Gebruik het wachtwoord van Klopt.");
  const cookieName = ctx.authCookies.sessionToken.name;
  const signed = await signValue(tokenValue, secret);
  const headers = new Headers({ location: "/" });
  headers.append("set-cookie", `${cookieName}=${encodeURIComponent(signed)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`);
  headers.append("set-cookie", `${SCHOOL_LOGIN_COOKIE}=1; Path=/; Secure; SameSite=Lax; Max-Age=2592000`);
  headers.append("set-cookie", `${input.stateCookie}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
  return new Response(null, { status: 302, headers });
}

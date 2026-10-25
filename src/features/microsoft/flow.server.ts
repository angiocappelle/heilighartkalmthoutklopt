import { createHash, randomBytes } from "node:crypto";
import { SCHOOL_LOGIN_COOKIE } from "@/lib/auth/school-login";
import { ensureSchoolSchema } from "@/features/profile/schema";

const stateCookie = "klopt_ms";
const amp = "&" + "amp;";
const lt = "&" + "lt;";
const gt = "&" + "gt;";

type Link = { tenant: string; clientId: string; clientSecret: string };

function escapeHtml(value: string): string {
  return value.replaceAll("&", amp).replaceAll("<", lt).replaceAll(">", gt);
}

function page(title: string, text: string, status = 400): Response {
  const body = `<!doctype html><meta charset="utf-8"><title>${escapeHtml(title)}</title><body style="font-family:sans-serif;max-width:32rem;margin:3rem auto;padding:0 1rem"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(text)}</p><p><a href="/login">Terug naar aanmelden</a></p></body>`;
  return new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8" } });
}

function originOf(request: Request): string {
  const url = new URL(request.url);
  const forwarded = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwarded || request.headers.get("host") || url.host;
  const protoHeader = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const local = host.startsWith("localhost") || host.startsWith("127.") || host.startsWith("[::1]");
  const proto = protoHeader || (local ? "http" : "https");
  return `${proto}://${host}`;
}

function callbackUrl(request: Request): string {
  return `${originOf(request)}/api/microsoft/callback`;
}

function readCookie(header: string, name: string): string {
  const match = header.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  if (!match) return "";
  try {
    return decodeURIComponent(match.slice(name.length + 1));
  } catch {
    return "";
  }
}

async function signValue(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const raw = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  let binary = "";
  for (const byte of new Uint8Array(raw)) binary += String.fromCharCode(byte);
  return `${value}.${btoa(binary)}`;
}

export async function microsoftReady(): Promise<boolean> {
  return Boolean(await loadLink());
}

export async function microsoftSettings(): Promise<{ tenant: string; clientId: string; hasSecret: boolean; enabled: boolean }> {
  await ensureSchoolSchema();
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<{ tenant: string; client_id: string; client_secret: string; enabled: boolean }>`
    select tenant, client_id, client_secret, enabled from entra_link where id = 'school' limit 1
  `;
  const row = rows[0];
  return {
    tenant: row?.tenant ?? "",
    clientId: row?.client_id ?? "",
    hasSecret: Boolean(row?.client_secret),
    enabled: Boolean(row?.enabled),
  };
}

export async function saveMicrosoftSettings(input: { tenant: string; clientId: string; secret: string; enabled: boolean }): Promise<void> {
  await ensureSchoolSchema();
  const tenant = input.tenant.trim();
  const clientId = input.clientId.trim();
  if (input.enabled && (!tenant || !clientId)) throw new Error("Vul de tenant en de client-id in.");
  if (tenant && !/^[\w.-]{1,80}$/.test(tenant)) throw new Error("De tenant klopt niet. Gebruik de directory-id of organizations.");
  const { seal, open } = await import("@/lib/secret-box.server");
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const current = await sql<{ client_secret: string }>`select client_secret from entra_link where id = 'school' limit 1`;
  const kept = current[0]?.client_secret ? seal(open(current[0].client_secret)) : "";
  const secret = input.secret ? seal(input.secret) : kept;
  if (input.enabled && !secret && !process.env.MICROSOFT_CLIENT_SECRET?.trim()) {
    throw new Error("Vul ook het clientgeheim in.");
  }
  await sql`
    insert into entra_link (id, tenant, client_id, client_secret, enabled)
    values ('school', ${tenant}, ${clientId}, ${secret}, ${input.enabled})
    on conflict (id) do update set tenant = excluded.tenant, client_id = excluded.client_id, client_secret = excluded.client_secret, enabled = excluded.enabled
  `;
}

async function loadLink(): Promise<Link | null> {
  await ensureSchoolSchema();
  const { getSql } = await import("@/lib/db");
  const { open } = await import("@/lib/secret-box.server");
  const sql = await getSql();
  const rows = await sql<{ tenant: string; client_id: string; client_secret: string; enabled: boolean }>`
    select tenant, client_id, client_secret, enabled from entra_link where id = 'school' limit 1
  `;
  const row = rows[0];
  if (!row?.enabled) return null;
  const tenant = (row.tenant || process.env.MICROSOFT_TENANT_ID || "").trim();
  const clientId = (row.client_id || process.env.MICROSOFT_CLIENT_ID || "").trim();
  const clientSecret = (row.client_secret ? open(row.client_secret) : "") || process.env.MICROSOFT_CLIENT_SECRET?.trim() || "";
  if (!tenant || !clientId || !clientSecret || !/^[\w.-]{1,80}$/.test(tenant)) return null;
  return { tenant, clientId, clientSecret };
}

export async function beginMicrosoft(request: Request): Promise<Response> {
  const link = await loadLink();
  if (!link) return page("Microsoft 365", "Microsoft 365 is nog niet gekoppeld. Het secretariaat vult dat in onder Beveiliging.");
  const state = randomBytes(16).toString("hex");
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const redirect = callbackUrl(request);
  const url = new URL(`https://login.microsoftonline.com/${link.tenant}/oauth2/v2.0/authorize`);
  url.searchParams.set("client_id", link.clientId);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", redirect);
  url.searchParams.set("response_mode", "query");
  url.searchParams.set("scope", "openid profile email");
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("prompt", "select_account");
  const headers = new Headers({ location: url.toString() });
  headers.append("set-cookie", `${stateCookie}=${encodeURIComponent(`${state}.${verifier}`)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  return new Response(null, { status: 302, headers });
}

function claimEmail(payload: Record<string, unknown>): string {
  const raw = String(payload.email || payload.preferred_username || payload.upn || "").trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) ? raw : "";
}

export async function finishMicrosoft(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const problem = url.searchParams.get("error_description") || url.searchParams.get("error");
  if (problem) return page("Microsoft 365", "Microsoft heeft het aanmelden gestopt. Probeer opnieuw, of gebruik het wachtwoord van Klopt.");
  const code = url.searchParams.get("code") ?? "";
  const state = url.searchParams.get("state") ?? "";
  const packed = readCookie(request.headers.get("cookie") ?? "", stateCookie);
  const splitAt = packed.indexOf(".");
  const savedState = splitAt > 0 ? packed.slice(0, splitAt) : "";
  const verifier = splitAt > 0 ? packed.slice(splitAt + 1) : "";
  if (!code || !state || state !== savedState || !verifier) {
    return page("Microsoft 365", "Deze aanmelding is verlopen. Ga terug en probeer opnieuw.");
  }
  const link = await loadLink();
  if (!link) return page("Microsoft 365", "Microsoft 365 is nog niet gekoppeld.");
  const redirect = callbackUrl(request);
  const tokenResponse = await fetch(`https://login.microsoftonline.com/${link.tenant}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: link.clientId,
      client_secret: link.clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: redirect,
      code_verifier: verifier,
    }),
  });
  if (!tokenResponse.ok) return page("Microsoft 365", "De koppeling met Microsoft lukte niet. Controleer tenant, client-id en geheim onder Beveiliging.");
  const token = await tokenResponse.json() as { id_token?: string };
  const part = token.id_token?.split(".")[1] ?? "";
  let payload: Record<string, unknown> = {};
  try {
    payload = JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as Record<string, unknown>;
  } catch {
    return page("Microsoft 365", "Microsoft gaf geen bruikbaar account terug.");
  }
  const email = claimEmail(payload);
  if (!email) return page("Microsoft 365", "Microsoft gaf geen schooladres terug.");
  await ensureSchoolSchema();
  const { getSql } = await import("@/lib/db");
  const { ownerEmail } = await import("@/lib/owner.server");
  const sql = await getSql();
  const known = await sql<{ ok: number }>`
    select 1 as ok from students where lower(email) = ${email}
    union all select 1 from teachers where lower(email) = ${email}
    union all select 1 from guardians where lower(email) = ${email}
    limit 1
  `;
  const owner = ownerEmail();
  if (!known[0] && email !== owner) {
    return page("Microsoft 365", "Dit Microsoft-adres staat nog niet in de school. Het secretariaat voegt je eerst toe.");
  }
  const { auth } = await import("@/lib/auth/server");
  const ctx = await auth.$context;
  const existing = await sql<{ id: string }>`select id from "user" where lower(email) = ${email} limit 1`;
  let userId = existing[0]?.id ?? "";
  const name = String(payload.name || email.split("@")[0] || "Gebruiker").replace(/[<>]/g, "").slice(0, 80);
  const oid = String(payload.oid || payload.sub || email).slice(0, 120);
  if (!userId) {
    const created = await ctx.internalAdapter.createUser({ id: crypto.randomUUID(), name, email, emailVerified: true });
    userId = String(created.id);
  } else {
    await sql`update "user" set "emailVerified" = true where id = ${userId}`;
  }
  await sql`delete from mail_confirms where email = ${email}`;
  const linked = await sql<{ id: string }>`select id from "account" where "userId" = ${userId} and "providerId" = 'microsoft' limit 1`;
  if (!linked[0]) {
    await ctx.internalAdapter.linkAccount({ userId, providerId: "microsoft", accountId: oid });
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
  if (!tokenValue || !sessionId) return page("Microsoft 365", "Aanmelden lukte niet. Gebruik het wachtwoord van Klopt.");
  await sql`insert into microsoft_sessions (session_id, user_id) values (${sessionId}, ${userId}) on conflict (session_id) do nothing`;
  const secret = typeof ctx.secret === "string" ? ctx.secret : "";
  if (!secret) return page("Microsoft 365", "Aanmelden lukte niet. Gebruik het wachtwoord van Klopt.");
  const cookieName = ctx.authCookies.sessionToken.name;
  const signed = await signValue(tokenValue, secret);
  const headers = new Headers({ location: "/" });
  headers.append("set-cookie", `${cookieName}=${encodeURIComponent(signed)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`);
  headers.append("set-cookie", `${SCHOOL_LOGIN_COOKIE}=1; Path=/; Secure; SameSite=Lax; Max-Age=2592000`);
  headers.append("set-cookie", `${stateCookie}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
  return new Response(null, { status: 302, headers });
}

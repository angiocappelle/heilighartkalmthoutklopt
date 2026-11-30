import { randomBytes } from "node:crypto";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { loginPage } from "@/features/join/enter.server";
import { smartschoolHost } from "@/features/smartschool/host";

const stateCookie = "klopt_ss";

type Link = { platform: string; clientId: string; clientSecret: string };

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
  return `${originOf(request)}/api/smartschool/callback`;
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

async function loadLink(): Promise<Link | null> {
  await ensureSchoolSchema();
  const { getSql } = await import("@/lib/db");
  const { open } = await import("@/lib/secret-box.server");
  const sql = await getSql();
  const rows = await sql<{ platform: string; client_id: string; client_secret: string; enabled: boolean }>`
    select platform, client_id, client_secret, enabled from smartschool_link where id = 'school' limit 1
  `;
  const row = rows[0];
  if (!row?.enabled) return null;
  let platform = "";
  try {
    platform = smartschoolHost(row.platform);
  } catch {
    return null;
  }
  const clientId = row.client_id.trim();
  const clientSecret = row.client_secret ? open(row.client_secret) : "";
  if (!clientId || !clientSecret) return null;
  return { platform, clientId, clientSecret };
}

export async function smartschoolReady(): Promise<boolean> {
  return Boolean(await loadLink());
}

export async function smartschoolSettings(): Promise<{ platform: string; clientId: string; hasSecret: boolean; enabled: boolean }> {
  await ensureSchoolSchema();
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<{ platform: string; client_id: string; client_secret: string; enabled: boolean }>`
    select platform, client_id, client_secret, enabled from smartschool_link where id = 'school' limit 1
  `;
  const row = rows[0];
  return {
    platform: row?.platform ?? "",
    clientId: row?.client_id ?? "",
    hasSecret: Boolean(row?.client_secret),
    enabled: Boolean(row?.enabled),
  };
}

export async function saveSmartschoolSettings(input: { platform: string; clientId: string; secret: string; enabled: boolean }): Promise<void> {
  await ensureSchoolSchema();
  const platform = input.platform.trim() ? smartschoolHost(input.platform) : "";
  const clientId = input.clientId.trim().slice(0, 80);
  if (input.enabled && (!platform || !clientId)) throw new Error("Vul het platformadres en de client-id in.");
  const { seal, open } = await import("@/lib/secret-box.server");
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const current = await sql<{ client_secret: string }>`select client_secret from smartschool_link where id = 'school' limit 1`;
  const kept = current[0]?.client_secret ? seal(open(current[0].client_secret)) : "";
  const secret = input.secret ? seal(input.secret) : kept;
  if (input.enabled && !secret) throw new Error("Vul ook het clientgeheim in.");
  await sql`
    insert into smartschool_link (id, platform, client_id, client_secret, enabled)
    values ('school', ${platform}, ${clientId}, ${secret}, ${input.enabled})
    on conflict (id) do update set platform = excluded.platform, client_id = excluded.client_id, client_secret = excluded.client_secret, enabled = excluded.enabled
  `;
}

export async function beginSmartschool(request: Request): Promise<Response> {
  const link = await loadLink();
  if (!link) return loginPage("Smartschool", "Smartschool is nog niet gekoppeld. Een beheerder vult dat in onder Beveiliging.");
  const state = randomBytes(16).toString("hex");
  const redirect = callbackUrl(request);
  const url = new URL(`https://${link.platform}/OAuth`);
  url.searchParams.set("client_id", link.clientId);
  url.searchParams.set("redirect_uri", redirect);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "userinfo fulluserinfo");
  url.searchParams.set("state", state);
  const headers = new Headers({ location: url.toString() });
  headers.append("set-cookie", `${stateCookie}=${encodeURIComponent(state)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  return new Response(null, { status: 302, headers });
}

function textOf(data: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = data[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

async function readProfile(platform: string, accessToken: string): Promise<Record<string, unknown> | null> {
  for (const path of ["/Api/V1/fulluserinfo", "/Api/V1/userinfo"]) {
    const response = await fetch(`https://${platform}${path}?access_token=${encodeURIComponent(accessToken)}`, {
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
    });
    if (response.status >= 300 && response.status < 400) return null;
    if (!response.ok) continue;
    const raw = await response.text();
    if (raw.length > 100_000) return null;
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (parsed && typeof parsed === "object") return parsed;
    } catch {
      return null;
    }
  }
  return null;
}

export async function finishSmartschool(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const problem = url.searchParams.get("error_description") || url.searchParams.get("error");
  if (problem) return loginPage("Smartschool", "Smartschool heeft het aanmelden gestopt. Probeer opnieuw, of gebruik het wachtwoord van Klopt.");
  const code = url.searchParams.get("code") ?? "";
  const state = url.searchParams.get("state") ?? "";
  const saved = readCookie(request.headers.get("cookie") ?? "", stateCookie);
  if (!code || !state || state !== saved) return loginPage("Smartschool", "Deze aanmelding is verlopen. Ga terug en probeer opnieuw.");
  const link = await loadLink();
  if (!link) return loginPage("Smartschool", "Smartschool is nog niet gekoppeld.");
  const redirect = callbackUrl(request);
  const tokenResponse = await fetch(`https://${link.platform}/OAuth/index/token`, {
    method: "POST",
    redirect: "manual",
    signal: AbortSignal.timeout(8000),
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: link.clientId,
      client_secret: link.clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: redirect,
    }),
  });
  if (tokenResponse.status >= 300 && tokenResponse.status < 400) return loginPage("Smartschool", "Smartschool stuurde het antwoord ergens anders heen. Controleer het platformadres.");
  if (!tokenResponse.ok) return loginPage("Smartschool", "De koppeling met Smartschool lukte niet. Controleer platform, client-id en geheim onder Beveiliging.");
  const tokenBody = await tokenResponse.text();
  if (tokenBody.length > 20_000) return loginPage("Smartschool", "Smartschool gaf geen bruikbaar antwoord.");
  let accessToken = "";
  try {
    const parsed = JSON.parse(tokenBody) as { access_token?: string };
    accessToken = typeof parsed.access_token === "string" ? parsed.access_token : "";
  } catch {
    const fromForm = new URLSearchParams(tokenBody).get("access_token");
    accessToken = fromForm ?? "";
  }
  if (!accessToken) return loginPage("Smartschool", "Smartschool gaf geen toegangssleutel terug.");
  const profile = await readProfile(link.platform, accessToken);
  if (!profile) return loginPage("Smartschool", "Het profiel van Smartschool kon niet gelezen worden. Vraag de scopes userinfo en fulluserinfo aan.");
  const emailRaw = textOf(profile, ["email", "emailadres", "mail"]).toLowerCase();
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw) ? emailRaw : "";
  if (!email) return loginPage("Smartschool", "Smartschool gaf geen e-mailadres terug. Zonder dat adres kan Klopt je niet in de juiste klas zetten. Vraag de scope fulluserinfo aan, of meld aan met je schooladres.");
  const name = `${textOf(profile, ["name", "voornaam"])} ${textOf(profile, ["surname", "naam", "familienaam"])}`.trim();
  const externalId = textOf(profile, ["userID", "userId", "id", "username", "gebruikersnaam"]) || email;
  await ensureSchoolSchema();
  const { getSql } = await import("@/lib/db");
  const { finishExternalLogin } = await import("@/features/join/enter.server");
  return finishExternalLogin(await getSql(), {
    title: "Smartschool",
    email,
    name,
    externalId,
    provider: "smartschool",
    stateCookie,
  });
}

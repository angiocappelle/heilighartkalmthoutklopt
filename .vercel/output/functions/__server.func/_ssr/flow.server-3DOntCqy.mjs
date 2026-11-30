import { t as ensureSchoolSchema } from "./schema-D-1fQrdc.mjs";
import { loginPage } from "./enter.server-CTKGPXLo.mjs";
import { randomBytes } from "node:crypto";
//#region node_modules/.nitro/vite/services/ssr/assets/flow.server-3DOntCqy.js
function smartschoolHost(value) {
	const host = value.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0]?.split(":")[0] ?? "";
	if (!/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?)*\.smartschool\.be$/.test(host)) throw new Error("Gebruik het adres van jullie platform, zoals school.smartschool.be.");
	return host;
}
var stateCookie = "klopt_ss";
function originOf(request) {
	const url = new URL(request.url);
	const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host") || url.host;
	const protoHeader = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
	const local = host.startsWith("localhost") || host.startsWith("127.") || host.startsWith("[::1]");
	return `${protoHeader || (local ? "http" : "https")}://${host}`;
}
function callbackUrl(request) {
	return `${originOf(request)}/api/smartschool/callback`;
}
function readCookie(header, name) {
	const match = header.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
	if (!match) return "";
	try {
		return decodeURIComponent(match.slice(name.length + 1));
	} catch {
		return "";
	}
}
async function loadLink() {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Z1vS0kG-.mjs").then((n) => n.t).then((n) => n.t);
	const { open } = await import("./secret-box.server-e0yx-AYX.mjs").then((n) => n.r).then((n) => n.r);
	const row = (await (await getSql())`
    select platform, client_id, client_secret, enabled from smartschool_link where id = 'school' limit 1
  `)[0];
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
	return {
		platform,
		clientId,
		clientSecret
	};
}
async function smartschoolReady() {
	return Boolean(await loadLink());
}
async function smartschoolSettings() {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Z1vS0kG-.mjs").then((n) => n.t).then((n) => n.t);
	const row = (await (await getSql())`
    select platform, client_id, client_secret, enabled from smartschool_link where id = 'school' limit 1
  `)[0];
	return {
		platform: row?.platform ?? "",
		clientId: row?.client_id ?? "",
		hasSecret: Boolean(row?.client_secret),
		enabled: Boolean(row?.enabled)
	};
}
async function saveSmartschoolSettings(input) {
	await ensureSchoolSchema();
	const platform = input.platform.trim() ? smartschoolHost(input.platform) : "";
	const clientId = input.clientId.trim().slice(0, 80);
	if (input.enabled && (!platform || !clientId)) throw new Error("Vul het platformadres en de client-id in.");
	const { seal, open } = await import("./secret-box.server-e0yx-AYX.mjs").then((n) => n.r).then((n) => n.r);
	const { getSql } = await import("./db-Z1vS0kG-.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const current = await sql`select client_secret from smartschool_link where id = 'school' limit 1`;
	const kept = current[0]?.client_secret ? seal(open(current[0].client_secret)) : "";
	const secret = input.secret ? seal(input.secret) : kept;
	if (input.enabled && !secret) throw new Error("Vul ook het clientgeheim in.");
	await sql`
    insert into smartschool_link (id, platform, client_id, client_secret, enabled)
    values ('school', ${platform}, ${clientId}, ${secret}, ${input.enabled})
    on conflict (id) do update set platform = excluded.platform, client_id = excluded.client_id, client_secret = excluded.client_secret, enabled = excluded.enabled
  `;
}
async function beginSmartschool(request) {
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
	return new Response(null, {
		status: 302,
		headers
	});
}
function textOf(data, keys) {
	for (const key of keys) {
		const value = data[key];
		if (typeof value === "string" && value.trim()) return value.trim();
	}
	return "";
}
async function readProfile(platform, accessToken) {
	for (const path of ["/Api/V1/fulluserinfo", "/Api/V1/userinfo"]) {
		const response = await fetch(`https://${platform}${path}?access_token=${encodeURIComponent(accessToken)}`, {
			redirect: "manual",
			signal: AbortSignal.timeout(8e3)
		});
		if (response.status >= 300 && response.status < 400) return null;
		if (!response.ok) continue;
		const raw = await response.text();
		if (raw.length > 1e5) return null;
		try {
			const parsed = JSON.parse(raw);
			if (parsed && typeof parsed === "object") return parsed;
		} catch {
			return null;
		}
	}
	return null;
}
async function finishSmartschool(request) {
	const url = new URL(request.url);
	if (url.searchParams.get("error_description") || url.searchParams.get("error")) return loginPage("Smartschool", "Smartschool heeft het aanmelden gestopt. Probeer opnieuw, of gebruik het wachtwoord van Klopt.");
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
		signal: AbortSignal.timeout(8e3),
		headers: { "content-type": "application/x-www-form-urlencoded" },
		body: new URLSearchParams({
			client_id: link.clientId,
			client_secret: link.clientSecret,
			grant_type: "authorization_code",
			code,
			redirect_uri: redirect
		})
	});
	if (tokenResponse.status >= 300 && tokenResponse.status < 400) return loginPage("Smartschool", "Smartschool stuurde het antwoord ergens anders heen. Controleer het platformadres.");
	if (!tokenResponse.ok) return loginPage("Smartschool", "De koppeling met Smartschool lukte niet. Controleer platform, client-id en geheim onder Beveiliging.");
	const tokenBody = await tokenResponse.text();
	if (tokenBody.length > 2e4) return loginPage("Smartschool", "Smartschool gaf geen bruikbaar antwoord.");
	let accessToken = "";
	try {
		const parsed = JSON.parse(tokenBody);
		accessToken = typeof parsed.access_token === "string" ? parsed.access_token : "";
	} catch {
		accessToken = new URLSearchParams(tokenBody).get("access_token") ?? "";
	}
	if (!accessToken) return loginPage("Smartschool", "Smartschool gaf geen toegangssleutel terug.");
	const profile = await readProfile(link.platform, accessToken);
	if (!profile) return loginPage("Smartschool", "Het profiel van Smartschool kon niet gelezen worden. Vraag de scopes userinfo en fulluserinfo aan.");
	const emailRaw = textOf(profile, [
		"email",
		"emailadres",
		"mail"
	]).toLowerCase();
	const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw) ? emailRaw : "";
	if (!email) return loginPage("Smartschool", "Smartschool gaf geen e-mailadres terug. Zonder dat adres kan Klopt je niet in de juiste klas zetten. Vraag de scope fulluserinfo aan, of meld aan met je schooladres.");
	const name = `${textOf(profile, ["name", "voornaam"])} ${textOf(profile, [
		"surname",
		"naam",
		"familienaam"
	])}`.trim();
	const externalId = textOf(profile, [
		"userID",
		"userId",
		"id",
		"username",
		"gebruikersnaam"
	]) || email;
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Z1vS0kG-.mjs").then((n) => n.t).then((n) => n.t);
	const { finishExternalLogin } = await import("./enter.server-CTKGPXLo.mjs");
	return finishExternalLogin(await getSql(), {
		title: "Smartschool",
		email,
		name,
		externalId,
		provider: "smartschool",
		stateCookie
	});
}
//#endregion
export { beginSmartschool, finishSmartschool, saveSmartschoolSettings, smartschoolReady, smartschoolSettings };

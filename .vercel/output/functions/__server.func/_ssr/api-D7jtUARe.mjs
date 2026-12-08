import { o as __toESM } from "../_runtime.mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { a as mustUseMfa, n as emailAccepted, o as mustVerifyEmail } from "./access-policy-CzhOAdQH.mjs";
import { t as passwordProblem } from "./password-rules-BZc6sMRP.mjs";
import { t as ensureSchoolSchema } from "./schema-DW3vYcTN.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { recordAudit } from "./log-BGFVQZg7.mjs";
import { createHmac, randomBytes } from "node:crypto";
//#region node_modules/.nitro/vite/services/ssr/assets/api-D7jtUARe.js
var alphabet$1 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function makeSecret() {
	return encodeBase32(randomBytes(20));
}
function verifyTotp(secret, code, now = Date.now()) {
	const clean = code.replace(/\s/g, "");
	if (!/^\d{6}$/.test(clean)) return false;
	const key = decodeBase32(secret);
	const counter = Math.floor(now / 3e4);
	for (let drift = -1; drift <= 1; drift += 1) if (hotp(key, counter + drift) === clean) return true;
	return false;
}
function hotp(key, counter) {
	const buffer = Buffer.alloc(8);
	buffer.writeBigUInt64BE(BigInt(counter));
	const hmac = createHmac("sha1", key).update(buffer).digest();
	const offset = hmac[hmac.length - 1] & 15;
	const binary = (hmac[offset] & 127) << 24 | hmac[offset + 1] << 16 | hmac[offset + 2] << 8 | hmac[offset + 3];
	return String(binary % 1e6).padStart(6, "0");
}
function otpauthUri(email, secret) {
	const account = email.trim() || "account";
	return `otpauth://totp/${encodeURIComponent(`Klopt:${account}`)}?${new URLSearchParams({
		secret,
		issuer: "Klopt",
		algorithm: "SHA1",
		digits: "6",
		period: "30"
	}).toString()}`;
}
function encodeBase32(bytes) {
	let bits = 0;
	let value = 0;
	let out = "";
	for (const byte of bytes) {
		value = value << 8 | byte;
		bits += 8;
		while (bits >= 5) {
			bits -= 5;
			out += alphabet$1[value >> bits & 31];
		}
	}
	if (bits > 0) out += alphabet$1[value << 5 - bits & 31];
	return out;
}
function decodeBase32(input) {
	const clean = input.toUpperCase().replace(/=+$/g, "").replace(/\s/g, "");
	let bits = 0;
	let value = 0;
	const out = [];
	for (const char of clean) {
		const index = alphabet$1.indexOf(char);
		if (index < 0) continue;
		value = value << 5 | index;
		bits += 5;
		if (bits >= 8) {
			bits -= 8;
			out.push(value >> bits & 255);
		}
	}
	return Buffer.from(out);
}
var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
async function personOf(sql, userId) {
	const address = (await sql`select email from "user" where id = ${userId} limit 1`)[0]?.email?.trim().toLowerCase() ?? "";
	if (address) await sql`
      update teachers set user_id = ${userId}
      where lower(email) = ${address} and (user_id is null or user_id = ${userId})
    `;
	const duty = await sql`select duty from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
	const teacher = await sql`select id from teachers where user_id = ${userId} limit 1`;
	const student = await sql`select id from students where user_id = ${userId} limit 1`;
	const parent = await sql`select id from guardians where user_id = ${userId} limit 1`;
	return {
		teacher: Boolean(teacher[0]),
		duty: duty[0]?.duty ?? "",
		student: Boolean(student[0]),
		parent: Boolean(parent[0])
	};
}
async function staffOf(sql, userId) {
	return mustUseMfa(await personOf(sql, userId));
}
async function modeOf(sql) {
	return (await sql`select mode from mfa_policy where id = 'school'`)[0]?.mode === "required" ? "required" : "pilot";
}
var idleMs = 144e5;
async function sessionFresh(sql, userId, sessionId) {
	if (!sessionId) return false;
	const rows = await sql`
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
async function rememberSession(sql, userId, sessionId) {
	if (!sessionId) return;
	await sql`
    insert into mfa_sessions (user_id, session_id, seen_at)
    values (${userId}, ${sessionId}, now())
    on conflict (user_id, session_id) do update set seen_at = now()
  `;
}
async function noteAttempt(sql, userId) {
	await sql`delete from mfa_attempts where user_id = ${userId} and tried_at < now() - interval '15 minutes'`;
	const rows = await sql`select count(*) as n from mfa_attempts where user_id = ${userId} and tried_at >= now() - interval '15 minutes'`;
	if (Number(rows[0]?.n ?? 0) >= 8) throw new Error("Te veel codes. Wacht 15 minuten. Je account blijft bestaan. Een herstelcode of een andere beheerder helpt verder.");
	await sql`insert into mfa_attempts (id, user_id) values (${crypto.randomUUID()}, ${userId})`;
}
async function clearAttempts(sql, userId) {
	await sql`delete from mfa_attempts where user_id = ${userId}`;
}
async function microsoftSession(sql, sessionId) {
	if (!sessionId) return false;
	const rows = await sql`select 1 as ok from microsoft_sessions where session_id = ${sessionId} limit 1`;
	return Boolean(rows[0]);
}
function isOn(value) {
	return value === true || value === "t" || value === "true" || value === 1 || value === "1";
}
function codeOf(value) {
	return typeof value === "string" ? value.replace(/\s/g, "").slice(0, 6) : "";
}
function loginCode(value) {
	const compact = (typeof value === "string" ? value : "").replace(/[\s-]/g, "").toUpperCase();
	if (/^\d{6}$/.test(compact)) return compact;
	if (/^[A-Z2-9]{8}$/.test(compact)) return `${compact.slice(0, 4)}-${compact.slice(4)}`;
	throw new Error("Die code klopt niet.");
}
async function setupOf(email, secret) {
	const { toDataURL } = await import("../_libs/qrcode.mjs").then((n) => /* @__PURE__ */ __toESM(n.t()));
	return {
		secret,
		qr: await toDataURL(otpauthUri(email, secret), {
			margin: 1,
			width: 280,
			errorCorrectionLevel: "M",
			color: {
				dark: "#1E293B",
				light: "#FFFFFF"
			}
		}),
		email
	};
}
async function freshCodes(sql, userId) {
	const { createHash, randomInt } = await import("node:crypto");
	await sql`delete from mfa_recovery where user_id = ${userId}`;
	const codes = [];
	for (let index = 0; index < 8; index += 1) {
		let chunk = "";
		for (let place = 0; place < 8; place += 1) chunk += alphabet[randomInt(32)];
		const code = `${chunk.slice(0, 4)}-${chunk.slice(4)}`;
		codes.push(code);
		const hash = createHash("sha256").update(chunk).digest("hex");
		await sql`insert into mfa_recovery (id, user_id, code_hash) values (${crypto.randomUUID()}, ${userId}, ${hash})`;
	}
	return codes;
}
async function useRecovery(sql, userId, code) {
	const { createHash } = await import("node:crypto");
	const rows = await sql`
    select id from mfa_recovery where user_id = ${userId} and code_hash = ${createHash("sha256").update(code.replace(/-/g, "")).digest("hex")} and used_at is null limit 1
  `;
	if (!rows[0]) return false;
	await sql`update mfa_recovery set used_at = now() where id = ${rows[0].id}`;
	return true;
}
var getMfaStatus_createServerFn_handler = createServerRpc({
	id: "6dcaaaea3d93c5e46332edd1bae70e3efa0fec72f8691508e97b653e4ad9d3b3",
	name: "getMfaStatus",
	filename: "src/features/mfa/api.ts"
}, (opts) => getMfaStatus.__executeServer(opts));
var getMfaStatus = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMfaStatus_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const person = await personOf(sql, context.userId);
	const staff = mustUseMfa(person);
	const rows = await sql`
      select secret, enabled, verified_session from mfa_secrets where user_id = ${context.userId}
    `;
	const users = await sql`select email, "emailVerified" as verified from "user" where id = ${context.userId} limit 1`;
	const email = users[0]?.email ?? "";
	const { ownerEmail, ownerUsesRescuePassword } = await import("./owner.server-BqT7sJRg.mjs");
	const owner = email.trim().toLowerCase() === ownerEmail();
	const pending = rows[0] && !isOn(rows[0].enabled) && rows[0].secret ? await setupOf(email, rows[0].secret) : null;
	const sessionId = context.sessionId;
	const microsoft = await microsoftSession(sql, sessionId);
	const enrolled = isOn(rows[0]?.enabled);
	const verifiedMail = isOn(users[0]?.verified);
	return {
		staff,
		owner,
		rescue: owner && await ownerUsesRescuePassword(sql, context.userId),
		microsoft,
		mode: await modeOf(sql),
		enrolled,
		verified: microsoft || enrolled && await sessionFresh(sql, context.userId, sessionId),
		secret: pending?.secret ?? "",
		email,
		qr: pending?.qr ?? "",
		emailDue: mustVerifyEmail(person) && !emailAccepted({
			verified: verifiedMail,
			microsoft
		})
	};
});
var replaceOwnerPassword_createServerFn_handler = createServerRpc({
	id: "7696d86777f274e32f59cbf9a69166f9c581b77421567444f183e371152d1019",
	name: "replaceOwnerPassword",
	filename: "src/features/mfa/api.ts"
}, (opts) => replaceOwnerPassword.__executeServer(opts));
var replaceOwnerPassword = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((password) => typeof password === "string" ? password : "").handler(replaceOwnerPassword_createServerFn_handler, async ({ context, data }) => {
	const problem = passwordProblem(data);
	if (problem) throw new Error(problem);
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const { replaceOwnerRescuePassword } = await import("./owner.server-BqT7sJRg.mjs");
	await replaceOwnerRescuePassword(sql, context.userId, data);
});
var beginMfa_createServerFn_handler = createServerRpc({
	id: "a55964fbb62a1453cb41f5846c9de38e0ec74ae355c8913f63f3b314e9e00d6f",
	name: "beginMfa",
	filename: "src/features/mfa/api.ts"
}, (opts) => beginMfa.__executeServer(opts));
var beginMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(beginMfa_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (!await staffOf(sql, context.userId)) throw new Error("Tweestapsverificatie is er voor leerkrachten, het secretariaat en beheerders.");
	const users = await sql`select email from "user" where id = ${context.userId} limit 1`;
	const secret = makeSecret();
	if (isOn((await sql`select enabled from mfa_secrets where user_id = ${context.userId}`)[0]?.enabled)) throw new Error("De authenticator staat al aan. Een nieuwe QR-code vraagt eerst de huidige 6 cijfers of een herstelcode. Zonder telefoon zet een andere beheerder ze uit.");
	await sql`
      insert into mfa_secrets (user_id, secret, enabled, verified_until)
      values (${context.userId}, ${secret}, false, null)
      on conflict (user_id) do update set secret = excluded.secret, enabled = false, verified_until = null, verified_session = ''
    `;
	await sql`delete from mfa_recovery where user_id = ${context.userId}`;
	await sql`delete from mfa_sessions where user_id = ${context.userId}`;
	return setupOf(users[0]?.email ?? "", secret);
});
var replaceMfa_createServerFn_handler = createServerRpc({
	id: "ad34d47d48964793e6885f42e6f78f41f962a26379b366f97ab734766dba5251",
	name: "replaceMfa",
	filename: "src/features/mfa/api.ts"
}, (opts) => replaceMfa.__executeServer(opts));
var replaceMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => loginCode(code)).handler(replaceMfa_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (!await staffOf(sql, context.userId)) throw new Error("Tweestapsverificatie is er voor leerkrachten, het secretariaat en beheerders.");
	const rows = await sql`select secret, enabled from mfa_secrets where user_id = ${context.userId}`;
	if (!isOn(rows[0]?.enabled) || !rows[0]?.secret) throw new Error("Stel eerst de authenticator in.");
	await noteAttempt(sql, context.userId);
	const totp = /^\d{6}$/.test(data) && verifyTotp(rows[0].secret, data);
	const recovery = totp ? false : await useRecovery(sql, context.userId, data);
	if (!totp && !recovery) throw new Error("Die code klopt niet. De oude authenticator blijft gewoon aan.");
	await clearAttempts(sql, context.userId);
	const secret = makeSecret();
	await sql`update mfa_secrets set pending_secret = ${secret} where user_id = ${context.userId}`;
	const users = await sql`select email from "user" where id = ${context.userId} limit 1`;
	await recordAudit(sql, {
		actorId: context.userId,
		area: "beveiliging",
		action: "nieuwe qr gevraagd",
		target: "eigen account",
		detail: "oude authenticator blijft tot bevestiging"
	});
	return setupOf(users[0]?.email ?? "", secret);
});
var confirmMfa_createServerFn_handler = createServerRpc({
	id: "25a593c94bff3dd4402c31f9e4f275cd22ae0ab45b2fcdde57f83df01a955a1d",
	name: "confirmMfa",
	filename: "src/features/mfa/api.ts"
}, (opts) => confirmMfa.__executeServer(opts));
var confirmMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => codeOf(code)).handler(confirmMfa_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const rows = await sql`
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
		await recordAudit(sql, {
			actorId: context.userId,
			area: "beveiliging",
			action: "authenticator vervangen",
			target: "eigen account",
			detail: "8 herstelcodes"
		});
		return { codes };
	}
	if (!rows[0] || isOn(rows[0].enabled) || !verifyTotp(rows[0].secret, data)) throw new Error("Die code klopt niet. Kijk de tijd op je telefoon na.");
	await clearAttempts(sql, context.userId);
	await rememberSession(sql, context.userId, context.sessionId);
	await sql`update mfa_secrets set enabled = true, verified_session = ${context.sessionId} where user_id = ${context.userId}`;
	const codes = await freshCodes(sql, context.userId);
	await recordAudit(sql, {
		actorId: context.userId,
		area: "beveiliging",
		action: "authenticator aan",
		target: "eigen account",
		detail: "8 herstelcodes"
	});
	return { codes };
});
var verifyMfa_createServerFn_handler = createServerRpc({
	id: "64cba14e7630fb3734cdfc2cb9b90ee487d979c807d1c93d009dba1d9c2c33ca",
	name: "verifyMfa",
	filename: "src/features/mfa/api.ts"
}, (opts) => verifyMfa.__executeServer(opts));
var verifyMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => loginCode(code)).handler(verifyMfa_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const rows = await sql`select secret, enabled from mfa_secrets where user_id = ${context.userId}`;
	await noteAttempt(sql, context.userId);
	if (!rows[0]?.enabled) throw new Error("Die code klopt niet.");
	const totp = /^\d{6}$/.test(data) && verifyTotp(rows[0].secret, data);
	const recovery = totp ? false : await useRecovery(sql, context.userId, data);
	if (!totp && !recovery) throw new Error("Die code klopt niet.");
	await clearAttempts(sql, context.userId);
	await rememberSession(sql, context.userId, context.sessionId);
	await sql`update mfa_secrets set verified_session = ${context.sessionId} where user_id = ${context.userId}`;
	if (recovery) await recordAudit(sql, {
		actorId: context.userId,
		area: "beveiliging",
		action: "herstelcode",
		target: "eigen account",
		detail: "eenmalig gebruikt"
	});
});
var disableMfa_createServerFn_handler = createServerRpc({
	id: "7320df881fd36c0436937ad9a14fd3b57df813e69e219f107ec2069c395f8cd4",
	name: "disableMfa",
	filename: "src/features/mfa/api.ts"
}, (opts) => disableMfa.__executeServer(opts));
var disableMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => loginCode(code)).handler(disableMfa_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (await modeOf(sql) === "required") throw new Error("Tweestapsverificatie is verplicht en kan niet uit. Een andere beheerder kan ze uitzetten.");
	const rows = await sql`select secret, enabled from mfa_secrets where user_id = ${context.userId}`;
	await noteAttempt(sql, context.userId);
	const totp = Boolean(rows[0]?.enabled) && /^\d{6}$/.test(data) && verifyTotp(rows[0].secret, data);
	const recovery = totp ? false : rows[0]?.enabled ? await useRecovery(sql, context.userId, data) : false;
	if (!totp && !recovery) throw new Error("Die code klopt niet.");
	await clearAttempts(sql, context.userId);
	await sql`delete from mfa_secrets where user_id = ${context.userId}`;
	await sql`delete from mfa_recovery where user_id = ${context.userId}`;
	await sql`delete from mfa_sessions where user_id = ${context.userId}`;
	await recordAudit(sql, {
		actorId: context.userId,
		area: "beveiliging",
		action: "authenticator uit",
		target: "eigen account",
		detail: ""
	});
});
var setMfaMode_createServerFn_handler = createServerRpc({
	id: "6cfb62b9d9bc5532f07479f7be0a25627831669ff1705ee88f1e3f401ea8ccb3",
	name: "setMfaMode",
	filename: "src/features/mfa/api.ts"
}, (opts) => setMfaMode.__executeServer(opts));
var setMfaMode = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((mode) => mode === "required" ? "required" : "pilot").handler(setMfaMode_createServerFn_handler, async ({ context, data }) => {
	const { requireAdmin } = await import("./access-jvvvPtOg.mjs");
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
		detail: "verplicht"
	});
});
var listMfaStaff_createServerFn_handler = createServerRpc({
	id: "272450f6a618993c84afc3935075cd702853541abf698377e5b1cd84d94dec52",
	name: "listMfaStaff",
	filename: "src/features/mfa/api.ts"
}, (opts) => listMfaStaff.__executeServer(opts));
var listMfaStaff = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listMfaStaff_createServerFn_handler, async ({ context }) => {
	const { requireAdmin } = await import("./access-jvvvPtOg.mjs");
	await ensureSchoolSchema();
	return (await (await requireAdmin(context.userId))`
      select u.id, u.name, u.email
      from mfa_secrets m
      join "user" u on u.id = m.user_id
      where m.enabled = true
      order by u.name
    `).map((row) => ({
		userId: row.id,
		name: row.name,
		email: row.email
	}));
});
var clearStaffMfa_createServerFn_handler = createServerRpc({
	id: "d85bf24f0906479f1daa0600116da9ce1abede36fbe76bec872377dfaf3a343e",
	name: "clearStaffMfa",
	filename: "src/features/mfa/api.ts"
}, (opts) => clearStaffMfa.__executeServer(opts));
var clearStaffMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((userId) => {
	const id = typeof userId === "string" ? userId.trim() : "";
	if (!/^[\w.-]+$/.test(id) || id.length > 80) throw new Error("Die persoon bestaat niet.");
	return id;
}).handler(clearStaffMfa_createServerFn_handler, async ({ context, data }) => {
	const { requireAdmin } = await import("./access-jvvvPtOg.mjs");
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	if (data === context.userId) throw new Error("Je eigen code zet je uit met een code uit de app of een herstelcode.");
	const people = await sql`select name from "user" where id = ${data} limit 1`;
	if (!people[0]) throw new Error("Die persoon bestaat niet.");
	await sql`delete from mfa_secrets where user_id = ${data}`;
	await sql`delete from mfa_recovery where user_id = ${data}`;
	await sql`delete from mfa_sessions where user_id = ${data}`;
	await recordAudit(sql, {
		actorId: context.userId,
		area: "beveiliging",
		action: "authenticator uit",
		target: people[0].name,
		detail: "door een beheerder"
	});
});
//#endregion
export { beginMfa_createServerFn_handler, clearStaffMfa_createServerFn_handler, confirmMfa_createServerFn_handler, disableMfa_createServerFn_handler, getMfaStatus_createServerFn_handler, listMfaStaff_createServerFn_handler, replaceMfa_createServerFn_handler, replaceOwnerPassword_createServerFn_handler, setMfaMode_createServerFn_handler, verifyMfa_createServerFn_handler };

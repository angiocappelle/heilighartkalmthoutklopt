import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { a as mustUseMfa, c as protectedDecision, o as mustVerifyEmail } from "./access-policy-CzhOAdQH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-ZSM84B0G.js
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
async function microsoftSession(sql, sessionId) {
	if (!sessionId) return false;
	const rows = await sql`select 1 as ok from microsoft_sessions where session_id = ${sessionId} limit 1`;
	return Boolean(rows[0]);
}
function isOn(value) {
	return value === true || value === "t" || value === "true" || value === 1 || value === "1";
}
async function assertStaffMfa(sql, userId) {
	const person = await personOf(sql, userId);
	if (!mustVerifyEmail(person) && !mustUseMfa(person)) return;
	const verified = isOn((await sql`select "emailVerified" as verified from "user" where id = ${userId} limit 1`)[0]?.verified);
	const { requestAuth } = await import("./request-auth.server-DaF2Ej2t.mjs");
	const sessionId = requestAuth.getStore()?.sessionId ?? "";
	const microsoft = await microsoftSession(sql, sessionId);
	const enrolled = isOn((await sql`select enabled from mfa_secrets where user_id = ${userId}`)[0]?.enabled);
	const sessionFreshNow = enrolled ? await sessionFresh(sql, userId, sessionId) : false;
	const decision = protectedDecision({
		person,
		verified,
		microsoft,
		enrolled,
		sessionFresh: sessionFreshNow
	});
	if (!decision.ok) throw new Error(decision.message);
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
var getMfaStatus = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6dcaaaea3d93c5e46332edd1bae70e3efa0fec72f8691508e97b653e4ad9d3b3"));
var replaceOwnerPassword = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((password) => typeof password === "string" ? password : "").handler(createSsrRpc("7696d86777f274e32f59cbf9a69166f9c581b77421567444f183e371152d1019"));
var beginMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("a55964fbb62a1453cb41f5846c9de38e0ec74ae355c8913f63f3b314e9e00d6f"));
var replaceMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => loginCode(code)).handler(createSsrRpc("ad34d47d48964793e6885f42e6f78f41f962a26379b366f97ab734766dba5251"));
var confirmMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => codeOf(code)).handler(createSsrRpc("25a593c94bff3dd4402c31f9e4f275cd22ae0ab45b2fcdde57f83df01a955a1d"));
var verifyMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => loginCode(code)).handler(createSsrRpc("64cba14e7630fb3734cdfc2cb9b90ee487d979c807d1c93d009dba1d9c2c33ca"));
var disableMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => loginCode(code)).handler(createSsrRpc("7320df881fd36c0436937ad9a14fd3b57df813e69e219f107ec2069c395f8cd4"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((mode) => mode === "required" ? "required" : "pilot").handler(createSsrRpc("6cfb62b9d9bc5532f07479f7be0a25627831669ff1705ee88f1e3f401ea8ccb3"));
var listMfaStaff = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("272450f6a618993c84afc3935075cd702853541abf698377e5b1cd84d94dec52"));
var clearStaffMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((userId) => {
	const id = typeof userId === "string" ? userId.trim() : "";
	if (!/^[\w.-]+$/.test(id) || id.length > 80) throw new Error("Die persoon bestaat niet.");
	return id;
}).handler(createSsrRpc("d85bf24f0906479f1daa0600116da9ce1abede36fbe76bec872377dfaf3a343e"));
//#endregion
export { disableMfa as a, replaceMfa as c, confirmMfa as i, replaceOwnerPassword as l, beginMfa as n, getMfaStatus as o, clearStaffMfa as r, listMfaStaff as s, assertStaffMfa as t, verifyMfa as u };

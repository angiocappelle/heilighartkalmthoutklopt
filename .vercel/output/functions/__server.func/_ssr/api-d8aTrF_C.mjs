import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-B1gsLvHQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-d8aTrF_C.js
async function staffOf(sql, userId) {
	if ((await sql`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`)[0]) return true;
	const teacher = await sql`select id from teachers where user_id = ${userId} limit 1`;
	return Boolean(teacher[0]);
}
async function assertStaffMfa(sql, userId) {
	if (!await staffOf(sql, userId)) return;
	const row = (await sql`
    select enabled, verified_until, verified_session from mfa_secrets where user_id = ${userId}
  `)[0];
	if (!row?.enabled) throw new Error("Bevestig eerst je tweestapsverificatie.");
	const { requestAuth } = await import("./request-auth.server-DaF2Ej2t.mjs");
	const sessionId = requestAuth.getStore()?.sessionId ?? "";
	if (sessionId) {
		if (row.verified_session !== sessionId) throw new Error("Bevestig eerst je tweestapsverificatie.");
		return;
	}
	if ((row.verified_until ? new Date(row.verified_until).getTime() : 0) < Date.now()) throw new Error("Bevestig eerst je tweestapsverificatie.");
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
var beginMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("a55964fbb62a1453cb41f5846c9de38e0ec74ae355c8913f63f3b314e9e00d6f"));
var confirmMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => codeOf(code)).handler(createSsrRpc("25a593c94bff3dd4402c31f9e4f275cd22ae0ab45b2fcdde57f83df01a955a1d"));
var verifyMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => loginCode(code)).handler(createSsrRpc("64cba14e7630fb3734cdfc2cb9b90ee487d979c807d1c93d009dba1d9c2c33ca"));
var disableMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => loginCode(code)).handler(createSsrRpc("7320df881fd36c0436937ad9a14fd3b57df813e69e219f107ec2069c395f8cd4"));
var setMfaMode = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((mode) => mode === "required" ? "required" : "pilot").handler(createSsrRpc("6cfb62b9d9bc5532f07479f7be0a25627831669ff1705ee88f1e3f401ea8ccb3"));
var listMfaStaff = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("272450f6a618993c84afc3935075cd702853541abf698377e5b1cd84d94dec52"));
var clearStaffMfa = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((userId) => {
	const id = typeof userId === "string" ? userId.trim() : "";
	if (!/^[\w.-]+$/.test(id) || id.length > 80) throw new Error("Die persoon bestaat niet.");
	return id;
}).handler(createSsrRpc("d85bf24f0906479f1daa0600116da9ce1abede36fbe76bec872377dfaf3a343e"));
//#endregion
export { disableMfa as a, setMfaMode as c, confirmMfa as i, verifyMfa as l, beginMfa as n, getMfaStatus as o, clearStaffMfa as r, listMfaStaff as s, assertStaffMfa as t };

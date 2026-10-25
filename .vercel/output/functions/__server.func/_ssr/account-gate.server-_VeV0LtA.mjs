//#region node_modules/.nitro/vite/services/ssr/assets/account-gate.server-_VeV0LtA.js
var idleMs = 144e5;
var setupFns = /* @__PURE__ */ new Set([
	"getMailConfirm",
	"confirmMailCode",
	"resendMailCode",
	"getMfaStatus",
	"beginMfa",
	"confirmMfa",
	"verifyMfa"
]);
function isAccountSetupFn(name) {
	return setupFns.has(name);
}
function verified(value) {
	return value === true || value === "t" || value === "true";
}
async function microsoftSession(sql, sessionId) {
	if (!sessionId || sessionId === "dev") return false;
	const rows = await sql`select 1 as ok from microsoft_sessions where session_id = ${sessionId} limit 1`;
	return Boolean(rows[0]);
}
async function needsMfa(sql, userId, email) {
	const { ownerEmail } = await import("./owner.server-C6NH8Q8z.mjs");
	if (email && email === ownerEmail()) return true;
	if ((await sql`select user_id from staff_roles where user_id = ${userId} limit 1`)[0]) return true;
	if (email) await sql`
      update teachers set user_id = ${userId}
      where lower(email) = ${email} and (user_id is null or user_id = ${userId})
    `;
	const teacher = await sql`select id from teachers where user_id = ${userId} limit 1`;
	return Boolean(teacher[0]);
}
async function deviceFresh(sql, userId, sessionId) {
	if (!sessionId) return false;
	if (!(await sql`select enabled from mfa_secrets where user_id = ${userId}`)[0]?.enabled) return false;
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
/** Email confirmed, and a fresh 4-hour device code for staff who did not sign in with Microsoft. */
async function assertAccountReady(sql, userId, sessionId) {
	if (sessionId === "dev") return;
	const user = (await sql`
    select email, "emailVerified" as verified from "user" where id = ${userId} limit 1
  `)[0];
	if (!user) throw new Error("Bevestig eerst je schoolmail.");
	const email = (user.email ?? "").trim().toLowerCase();
	if (!verified(user.verified)) throw new Error("Bevestig eerst je schoolmail.");
	if (!await needsMfa(sql, userId, email)) return;
	if (await microsoftSession(sql, sessionId)) return;
	if (!await deviceFresh(sql, userId, sessionId)) throw new Error("Bevestig eerst je tweestapsverificatie.");
}
//#endregion
export { assertAccountReady, isAccountSetupFn };

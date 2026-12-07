import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { requireAdmin } from "./access-HNngiGM9.mjs";
import { t as ensureSchoolSchema } from "./schema-BQiqpyFS.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-D2cFX7oQ.js
var getJoinAlert_createServerFn_handler = createServerRpc({
	id: "c8d41bf60517dc0258533f8c0757523067028ad6f812cb0ff2075e03c9988f3e",
	name: "getJoinAlert",
	filename: "src/features/join/api.ts"
}, (opts) => getJoinAlert.__executeServer(opts));
var getJoinAlert = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getJoinAlert_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (!(await sql`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`)[0]) return { count: 0 };
	const rows = await sql`select count(*)::int as count from join_requests where status = 'pending'`;
	return { count: Number(rows[0]?.count ?? 0) };
});
var getPasswordDue_createServerFn_handler = createServerRpc({
	id: "0705d5a988734e566e59a9c53154935125bc6aa014ad5ac4ccd52e2f14a3beb1",
	name: "getPasswordDue",
	filename: "src/features/join/api.ts"
}, (opts) => getPasswordDue.__executeServer(opts));
var getPasswordDue = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getPasswordDue_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const { passwordDue } = await import("./store.server-CT5nVV26.mjs");
	return { due: await passwordDue(await getSql(), context.userId) };
});
var setFirstPassword_createServerFn_handler = createServerRpc({
	id: "08ae8d544252746345a1179d1a5a4d3b4d8c468101b9a8ac0addce6a01a169c7",
	name: "setFirstPassword",
	filename: "src/features/join/api.ts"
}, (opts) => setFirstPassword.__executeServer(opts));
var setFirstPassword = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((password) => typeof password === "string" ? password : "").handler(setFirstPassword_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const { setOwnPassword } = await import("./store.server-CT5nVV26.mjs");
	await setOwnPassword(await getSql(), context.userId, data);
});
var readJoinTicket_createServerFn_handler = createServerRpc({
	id: "21b6dd4371e30e55d4c8321e6309740fd0fdee5c72a3338863c2fb58b7fb8f06",
	name: "readJoinTicket",
	filename: "src/features/join/api.ts"
}, (opts) => readJoinTicket.__executeServer(opts));
var readJoinTicket = createServerFn({ method: "GET" }).validator((ticket) => typeof ticket === "string" ? ticket.slice(0, 2e3) : "").handler(readJoinTicket_createServerFn_handler, async ({ data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const { ticketView } = await import("./store.server-CT5nVV26.mjs");
	return ticketView(await getSql(), data);
});
var sendJoinRequest_createServerFn_handler = createServerRpc({
	id: "0434612085fe8be815653755a033795e55a312b9344831d54f2379f4f2c5bec0",
	name: "sendJoinRequest",
	filename: "src/features/join/api.ts"
}, (opts) => sendJoinRequest.__executeServer(opts));
var sendJoinRequest = createServerFn({ method: "POST" }).validator((input) => ({
	ticket: typeof input.ticket === "string" ? input.ticket.slice(0, 2e3) : "",
	firstName: typeof input.firstName === "string" ? input.firstName : "",
	lastName: typeof input.lastName === "string" ? input.lastName : "",
	kind: typeof input.kind === "string" ? input.kind : "",
	classHint: typeof input.classHint === "string" ? input.classHint : ""
})).handler(sendJoinRequest_createServerFn_handler, async ({ data }) => {
	const { assertSameSiteRequest } = await import("./isolation.server-CS69eWlY.mjs");
	assertSameSiteRequest();
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const { submitJoin } = await import("./store.server-CT5nVV26.mjs");
	await submitJoin(await getSql(), data);
});
var getJoinDesk_createServerFn_handler = createServerRpc({
	id: "e7259c10f6c3ad1959d18e7b3a2c1fe0ef10fb39ba47aa3945c4b4357aa391cd",
	name: "getJoinDesk",
	filename: "src/features/join/api.ts"
}, (opts) => getJoinDesk.__executeServer(opts));
var getJoinDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getJoinDesk_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const { listPending } = await import("./store.server-CT5nVV26.mjs");
	return listPending(sql);
});
var allowJoin_createServerFn_handler = createServerRpc({
	id: "7fdda6e5c51e3766525eea51681e375ac910ba6df44fa7ff7459e7514e10937e",
	name: "allowJoin",
	filename: "src/features/join/api.ts"
}, (opts) => allowJoin.__executeServer(opts));
var allowJoin = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: typeof input.id === "string" ? input.id.trim() : "",
	classId: typeof input.classId === "string" ? input.classId.trim() : ""
})).handler(allowJoin_createServerFn_handler, async ({ context, data }) => {
	if (!data.id) throw new Error("Die aanvraag ontbreekt.");
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const { approveJoin } = await import("./store.server-CT5nVV26.mjs");
	await approveJoin(sql, context.userId, data.id, data.classId);
});
var denyJoin_createServerFn_handler = createServerRpc({
	id: "d6a335fdd7ce0087dd7d2cb63959a5fb0880d02c58ef3994f437ce2105af4c88",
	name: "denyJoin",
	filename: "src/features/join/api.ts"
}, (opts) => denyJoin.__executeServer(opts));
var denyJoin = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => typeof id === "string" ? id.trim() : "").handler(denyJoin_createServerFn_handler, async ({ context, data }) => {
	if (!data) throw new Error("Die aanvraag ontbreekt.");
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const { refuseJoin } = await import("./store.server-CT5nVV26.mjs");
	await refuseJoin(sql, context.userId, data);
});
//#endregion
export { allowJoin_createServerFn_handler, denyJoin_createServerFn_handler, getJoinAlert_createServerFn_handler, getJoinDesk_createServerFn_handler, getPasswordDue_createServerFn_handler, readJoinTicket_createServerFn_handler, sendJoinRequest_createServerFn_handler, setFirstPassword_createServerFn_handler };

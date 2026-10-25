import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-iRBCdEIk.mjs";
import { requireAdmin } from "./access-DjDdDOpF.mjs";
import { t as ensureSchoolSchema } from "./schema-IamwLCj6.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/staff-Dcjv96oA.js
var duties = /* @__PURE__ */ new Set([
	"beheerder",
	"secretariaat",
	"directie"
]);
function cleanEmail(value) {
	if (typeof value !== "string") throw new Error("Geef een e-mailadres.");
	const email = value.trim().toLowerCase();
	if (!email.includes("@") || email.length > 120) throw new Error("Dat e-mailadres klopt niet.");
	return email;
}
var listStaffAccess_createServerFn_handler = createServerRpc({
	id: "a310647d3aa1e8ffe763176b0b1d380a60c69786d7db3eade1a44c84a4a2e81a",
	name: "listStaffAccess",
	filename: "src/features/admin/staff.ts"
}, (opts) => listStaffAccess.__executeServer(opts));
var listStaffAccess = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listStaffAccess_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	return (await (await requireAdmin(context.userId))`
      select r.user_id, u.name, u.email, r.duty
      from staff_roles r
      join "user" u on u.id = r.user_id
      where r.role = 'admin'
      order by u.name
    `).map((row) => ({
		userId: row.user_id,
		name: row.name,
		email: row.email,
		duty: duties.has(row.duty) ? row.duty : "beheerder"
	}));
});
var saveStaffAccess_createServerFn_handler = createServerRpc({
	id: "c12afdb88846fc540e509c0592aae48a95b8c155549fa8652bf99df91f19bfb1",
	name: "saveStaffAccess",
	filename: "src/features/admin/staff.ts"
}, (opts) => saveStaffAccess.__executeServer(opts));
var saveStaffAccess = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const duty = duties.has(input.duty) ? input.duty : null;
	if (!duty) throw new Error("Kies beheerder, secretariaat of directie.");
	return {
		email: cleanEmail(input.email),
		duty
	};
}).handler(saveStaffAccess_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const users = await sql`select id from "user" where lower(email) = ${data.email} limit 1`;
	if (!users[0]) throw new Error("Die persoon moet eerst één keer aangemeld zijn. Daarna kun je de functie geven.");
	await sql`
      insert into staff_roles (user_id, role, duty)
      values (${users[0].id}, 'admin', ${data.duty})
      on conflict (user_id) do update set role = 'admin', duty = ${data.duty}
    `;
});
var removeStaffAccess_createServerFn_handler = createServerRpc({
	id: "b69e80e44665407c66fb9a19993d5e196445172471c8589a36466ebf327f6b38",
	name: "removeStaffAccess",
	filename: "src/features/admin/staff.ts"
}, (opts) => removeStaffAccess.__executeServer(opts));
var removeStaffAccess = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((userId) => {
	if (typeof userId !== "string" || userId.length < 8) throw new Error("Persoon ontbreekt.");
	return userId;
}).handler(removeStaffAccess_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	if (data === context.userId) throw new Error("Je kunt je eigen toegang niet wegnemen.");
	if ((await sql`select user_id from staff_roles where role = 'admin'`).length <= 1) throw new Error("Er moet minstens één persoon met volledige toegang blijven.");
	await sql`delete from staff_roles where user_id = ${data} and role = 'admin'`;
});
//#endregion
export { listStaffAccess_createServerFn_handler, removeStaffAccess_createServerFn_handler, saveStaffAccess_createServerFn_handler };

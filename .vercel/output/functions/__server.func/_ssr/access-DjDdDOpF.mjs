import { t as assertStaffMfa } from "./api-DzHctrA6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/access-DjDdDOpF.js
async function requireAdmin(userId) {
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const mine = await sql`select role from staff_roles where user_id = ${userId}`;
	if (mine[0]?.role === "admin") {
		await assertStaffMfa(sql, userId);
		return sql;
	}
	if (mine[0]) throw new Error("Enkel een beheerder kan dit aanpassen.");
	throw new Error("Enkel een beheerder kan dit aanpassen.");
}
//#endregion
export { requireAdmin };

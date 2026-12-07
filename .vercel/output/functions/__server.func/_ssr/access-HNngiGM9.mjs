import { t as assertStaffMfa } from "./api-ZSM84B0G.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/access-HNngiGM9.js
async function requireAdmin(userId) {
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const { claimOwner } = await import("./owner.server-BqT7sJRg.mjs");
	await claimOwner(sql, userId);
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

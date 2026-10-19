import { t as assertStaffMfa } from "./api-d8aTrF_C.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/access-BRndUhJF.js
async function requireAdmin(userId) {
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const mine = await sql`select role from staff_roles where user_id = ${userId}`;
	if (mine[0]?.role === "admin") {
		await assertStaffMfa(sql, userId);
		return sql;
	}
	if (mine[0]) throw new Error("Enkel een beheerder kan dit aanpassen.");
	if ((await sql`select user_id from staff_roles where role = 'admin' limit 1`).length > 0) throw new Error("Enkel een beheerder kan dit aanpassen.");
	await sql`insert into staff_roles (user_id, role) values (${userId}, 'admin') on conflict (user_id) do nothing`;
	return sql;
}
//#endregion
export { requireAdmin };

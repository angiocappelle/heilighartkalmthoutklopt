//#region node_modules/.nitro/vite/services/ssr/assets/log-BGFVQZg7.js
async function recordAudit(sql, input) {
	const actor = ((await sql`select name from "user" where id = ${input.actorId} limit 1`)[0]?.name || "Onbekend").slice(0, 80);
	await sql`
    insert into audit_log (id, actor_id, actor_name, area, action, target, detail)
    values (
      ${crypto.randomUUID()},
      ${input.actorId},
      ${actor},
      ${input.area.slice(0, 40)},
      ${input.action.slice(0, 80)},
      ${(input.target ?? "").slice(0, 160)},
      ${(input.detail ?? "").slice(0, 300)}
    )
  `;
}
async function recentAudit(sql) {
	return (await sql`
    select id, at, actor_name, area, action, target, detail
    from audit_log
    order by at desc
    limit 40
  `).map((row) => ({
		id: row.id,
		at: row.at instanceof Date ? row.at.toISOString() : String(row.at),
		actor: row.actor_name,
		area: row.area,
		action: row.action,
		target: row.target,
		detail: row.detail
	}));
}
//#endregion
export { recentAudit, recordAudit };

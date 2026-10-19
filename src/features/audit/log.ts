import type { Sql } from "@/lib/db";

export type AuditLine = {
  id: string;
  at: string;
  actor: string;
  area: string;
  action: string;
  target: string;
  detail: string;
};

export async function recordAudit(
  sql: Sql,
  input: { actorId: string; area: string; action: string; target?: string; detail?: string },
): Promise<void> {
  const rows = await sql<{ name: string }>`select name from "user" where id = ${input.actorId} limit 1`;
  const actor = (rows[0]?.name || "Onbekend").slice(0, 80);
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

export async function recentAudit(sql: Sql): Promise<AuditLine[]> {
  const rows = await sql<{ id: string; at: string | Date; actor_name: string; area: string; action: string; target: string; detail: string }>`
    select id, at, actor_name, area, action, target, detail
    from audit_log
    order by at desc
    limit 40
  `;
  return rows.map((row) => ({
    id: row.id,
    at: row.at instanceof Date ? row.at.toISOString() : String(row.at),
    actor: row.actor_name,
    area: row.area,
    action: row.action,
    target: row.target,
    detail: row.detail,
  }));
}

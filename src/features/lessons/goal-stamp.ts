import type { Sql } from "@/lib/db";
import { SCHOOL_SCOPE } from "@/features/lessons/llinkid";

export async function goalSnapshot(sql: Sql, goalId: string): Promise<{ planId: string; version: string } | null> {
  const rows = await sql<{ id: string; plan_id: string; version: string }>`
    select g.id, coalesce(g.plan_id, '') as plan_id,
      coalesce(nullif(g.version_label, ''), nullif(p.version_label, ''), '') as version
    from curriculum_goals g
    left join curriculum_plans p on p.id = g.plan_id and p.school_id = ${SCHOOL_SCOPE}
    where g.id = ${goalId} and g.school_id = ${SCHOOL_SCOPE}
    limit 1
  `;
  const row = rows[0];
  if (!row) return null;
  return { planId: row.plan_id ?? "", version: row.version ?? "" };
}

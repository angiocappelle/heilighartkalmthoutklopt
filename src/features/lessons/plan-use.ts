import type { Sql } from "@/lib/db";
import {
  SCHOOL_SCOPE,
  finaliteitKey,
  goalFitsPlan,
  graadKey,
  matchPlans,
  stroomKey,
  type PlanContext,
} from "@/features/lessons/llinkid";
import { loadCurriculumPlans } from "@/features/lessons/plans-api";

export async function contextForClass(sql: Sql, classId: string, subjectId: string, subjectName: string): Promise<PlanContext | null> {
  if (!classId) return null;
  const classes = await sql<{ name: string; grade: string; stroom: string; finaliteit: string; richting: string }>`
    select name, grade, stroom, finaliteit, richting from school_classes where id = ${classId} limit 1
  `;
  const klas = classes[0];
  if (!klas) return null;
  let name = subjectName.split("·")[0]?.trim() ?? subjectName;
  if (subjectId) {
    const named = await sql<{ name: string }>`select name from subjects where id = ${subjectId} limit 1`;
    if (named[0]) name = named[0].name;
  }
  return {
    schoolId: SCHOOL_SCOPE,
    subjectId,
    subjectName: name,
    graad: graadKey(klas.grade || klas.name || ""),
    stroom: stroomKey(klas.stroom || ""),
    finaliteit: finaliteitKey(klas.finaliteit || ""),
    richting: klas.richting || "",
  };
}

export async function contextForSlot(sql: Sql, slotId: string): Promise<PlanContext | null> {
  const slots = await sql<{ class_id: string; subject_id: string | null; subject_label: string }>`
    select class_id, subject_id, subject_label from schedule_slots where id = ${slotId} limit 1
  `;
  const slot = slots[0];
  if (!slot) return null;
  return contextForClass(sql, slot.class_id, slot.subject_id ?? "", slot.subject_label);
}

export async function resolveGoalStamps(
  sql: Sql,
  context: PlanContext,
  goalIds: string[],
  mode: "throw" | "skip",
  keepIds: string[] = [],
): Promise<{ id: string; planId: string; version: string }[]> {
  const plans = await loadCurriculumPlans(sql);
  const choice = matchPlans(plans, context);
  const keep = new Set(keepIds);
  const out: { id: string; planId: string; version: string }[] = [];
  for (const goalId of goalIds) {
    const rows = await sql<{ id: string; plan_id: string; school_id: string; version: string }>`
      select g.id, coalesce(g.plan_id, '') as plan_id, g.school_id,
        coalesce(nullif(g.version_label, ''), nullif(p.version_label, ''), '') as version
      from curriculum_goals g
      left join curriculum_plans p on p.id = g.plan_id and p.school_id = g.school_id
      where g.id = ${goalId}
      limit 1
    `;
    const row = rows[0];
    if (!row || row.school_id !== SCHOOL_SCOPE) {
      if (mode === "throw" && !keep.has(goalId)) throw new Error("Dat doel hoort niet bij deze school.");
      continue;
    }
    const fit = goalFitsPlan(choice, row.plan_id);
    if (!fit.ok && !keep.has(row.id)) {
      if (mode === "throw") throw new Error(fit.reason);
      continue;
    }
    out.push({ id: row.id, planId: row.plan_id, version: row.version });
  }
  return out;
}

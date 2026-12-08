import { c as goalFitsPlan, f as matchPlans, l as graadKey, n as SCHOOL_SCOPE, o as finaliteitKey, x as stroomKey } from "./llinkid-ChelgitT.mjs";
import { o as loadCurriculumPlans } from "./plans-api-JZ90i1Ba.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/plan-use-DmIYQA9P.js
async function contextForClass(sql, classId, subjectId, subjectName) {
	if (!classId) return null;
	const klas = (await sql`
    select name, grade, stroom, finaliteit, richting from school_classes where id = ${classId} limit 1
  `)[0];
	if (!klas) return null;
	let name = subjectName.split("·")[0]?.trim() ?? subjectName;
	if (subjectId) {
		const named = await sql`select name from subjects where id = ${subjectId} limit 1`;
		if (named[0]) name = named[0].name;
	}
	return {
		schoolId: SCHOOL_SCOPE,
		subjectId,
		subjectName: name,
		graad: graadKey(klas.grade || klas.name || ""),
		stroom: stroomKey(klas.stroom || ""),
		finaliteit: finaliteitKey(klas.finaliteit || ""),
		richting: klas.richting || ""
	};
}
async function contextForSlot(sql, slotId) {
	const slot = (await sql`
    select class_id, subject_id, subject_label from schedule_slots where id = ${slotId} limit 1
  `)[0];
	if (!slot) return null;
	return contextForClass(sql, slot.class_id, slot.subject_id ?? "", slot.subject_label);
}
async function resolveGoalStamps(sql, context, goalIds, mode, keepIds = []) {
	const plans = await loadCurriculumPlans(sql);
	const choice = matchPlans(plans, context);
	const keep = new Set(keepIds);
	const out = [];
	for (const goalId of goalIds) {
		const row = (await sql`
      select g.id, coalesce(g.plan_id, '') as plan_id, g.school_id,
        coalesce(nullif(g.version_label, ''), nullif(p.version_label, ''), '') as version
      from curriculum_goals g
      left join curriculum_plans p on p.id = g.plan_id and p.school_id = g.school_id
      where g.id = ${goalId}
      limit 1
    `)[0];
		if (!row || row.school_id !== "school") {
			if (mode === "throw" && !keep.has(goalId)) throw new Error("Dat doel hoort niet bij deze school.");
			continue;
		}
		const fit = goalFitsPlan(choice, row.plan_id);
		if (!fit.ok && !keep.has(row.id)) {
			if (mode === "throw") throw new Error(fit.reason);
			continue;
		}
		out.push({
			id: row.id,
			planId: row.plan_id,
			version: row.version
		});
	}
	return out;
}
//#endregion
export { contextForClass, contextForSlot, resolveGoalStamps };

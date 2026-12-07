import { f as yearTotal, u as subjectResult } from "./calc-CKUP2mai.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/carry-DJFTqAy5.js
function num(value) {
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : 0;
}
function asKind(value) {
	if (value === "jaar" || value === "tussentijds") return value;
	return "trimester";
}
async function sourcesOf(sql, periodId) {
	const row = await sql`
    select year_label, report_kind from evaluation_periods where id = ${periodId} limit 1
  `;
	const kind = asKind(row[0]?.report_kind);
	if (kind !== "jaar" || !row[0]) return {
		kind,
		sources: []
	};
	const linked = await sql`
    select p.id, p.name, p.weight
    from period_sources s
    join evaluation_periods p on p.id = s.source_id
    where s.period_id = ${periodId}
    order by p.starts_on
  `;
	return {
		kind,
		sources: (linked.length > 0 ? linked : await sql`
        select id, name, weight from evaluation_periods
        where id <> ${periodId} and report_kind <> 'jaar' and year_label = ${row[0].year_label}
        order by starts_on
      `).map((item) => ({
			id: item.id,
			name: item.name,
			weight: num(item.weight) || 1
		}))
	};
}
async function carriedTotals(sql, classId, subjectId, sources, rule) {
	const out = /* @__PURE__ */ new Map();
	if (sources.length === 0) return out;
	const rows = await sql`
    select a.period_id, e.student_id, a.kind, a.max_score, a.weight, e.score, e.status, e.letter
    from assessments a
    join score_entries e on e.assessment_id = a.id
    where a.class_id = ${classId} and a.subject_id = ${subjectId} and a.period_id = any(${sources.map((item) => item.id)}::text[])
  `;
	const byStudent = /* @__PURE__ */ new Map();
	for (const item of rows) {
		const periods = byStudent.get(item.student_id) ?? /* @__PURE__ */ new Map();
		const marks = periods.get(item.period_id) ?? [];
		marks.push({
			kind: item.kind,
			score: item.score === null || item.score === void 0 ? null : num(item.score),
			max: num(item.max_score),
			weight: num(item.weight),
			status: item.status ?? "",
			letter: item.letter ?? ""
		});
		periods.set(item.period_id, marks);
		byStudent.set(item.student_id, periods);
	}
	for (const [studentId, periods] of byStudent) {
		const parts = sources.map((source) => ({
			value: subjectResult(periods.get(source.id) ?? [], rule).total,
			weight: source.weight
		}));
		out.set(studentId, yearTotal(parts, rule));
	}
	return out;
}
//#endregion
export { carriedTotals as n, sourcesOf as r, asKind as t };

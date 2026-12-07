import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { h as plansForSchool, l as graadKey, n as SCHOOL_SCOPE, o as finaliteitKey, x as stroomKey } from "./llinkid-ChelgitT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/plans-api-CWkg5C_E.js
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}
function day(value, label) {
	const text = plain(value, 10);
	if (!text) return "";
	if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) throw new Error(`${label} is geen datum. Laat leeg als die onbekend is.`);
	return text;
}
function flag(value) {
	return value === true || value === "t" || value === "true" || value === 1;
}
function statusOf(value) {
	if (value === "gecontroleerd" || value === "controle") return value;
	return "bron";
}
function toPlan(row) {
	return {
		id: row.id,
		schoolId: row.school_id,
		subjectId: row.subject_id,
		subjectName: row.subject_name,
		graad: row.graad,
		stroom: row.stroom,
		finaliteit: row.finaliteit,
		richting: row.richting,
		title: row.title,
		planCode: row.plan_code,
		versionLabel: row.version_label,
		validFrom: row.valid_from,
		validUntil: row.valid_until,
		sourceUrl: row.source_url,
		status: statusOf(row.status),
		active: flag(row.active),
		supersededBy: row.superseded_by,
		goalCount: Number(row.goal_count ?? 0)
	};
}
async function loadCurriculumPlans(sql) {
	const rows = await sql`
    select p.id, p.school_id, p.subject_id, p.subject_name, p.graad, p.stroom, p.finaliteit, p.richting,
      p.title, p.plan_code, p.version_label, p.valid_from, p.valid_until, p.source_url, p.status,
      p.confirmed_by, p.confirmed_name, p.confirmed_at, p.superseded_by, p.active,
      (select count(*) from curriculum_goals g where g.plan_id = p.id and g.school_id = p.school_id) as goal_count
    from curriculum_plans p
    where p.school_id = ${SCHOOL_SCOPE}
    order by p.subject_name, p.graad, p.confirmed_at
  `;
	return plansForSchool(rows.map(toPlan), SCHOOL_SCOPE);
}
var getCurriculumDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("69c8e806fde76a8f79d852ac955e9499dc8ef18382df99cdf7a59156560ca6ed"));
var saveClassTrack = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: plain(input.classId, 80),
	stroom: stroomKey(plain(input.stroom, 20)),
	finaliteit: finaliteitKey(plain(input.finaliteit, 20)),
	richting: plain(input.richting, 80)
})).handler(createSsrRpc("50d130d7be1efd44e2fc22d18c5f89a1ab3108b7a752f33adebf81b6bdd0d448"));
var confirmCurriculumPlan = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	subjectId: plain(input.subjectId, 80),
	graad: graadKey(plain(input.graad, 40)),
	stroom: stroomKey(plain(input.stroom, 20)),
	finaliteit: finaliteitKey(plain(input.finaliteit, 20)),
	richting: plain(input.richting, 80),
	title: plain(input.title, 160),
	planCode: plain(input.planCode, 40),
	versionLabel: plain(input.versionLabel, 40),
	validFrom: day(input.validFrom, "Geldig van"),
	validUntil: day(input.validUntil, "Geldig tot"),
	sourceUrl: plain(input.sourceUrl, 400),
	acceptVersion: input.acceptVersion === true
})).handler(createSsrRpc("ee809bcb285c2e065699db1b0f1bead1d24b5f3828399eae5f4d66c505d9b12b"));
var previewCurriculumImport = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	planId: plain(input.planId, 80),
	text: typeof input.text === "string" ? input.text.slice(0, 2e5) : ""
})).handler(createSsrRpc("89389955d097764eb8567a97f80ddaaf16074ee29fe8fee67eaf56f3adb255bf"));
var commitCurriculumImport = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	planId: plain(input.planId, 80),
	text: typeof input.text === "string" ? input.text.slice(0, 2e5) : "",
	markMissing: input.markMissing === true
})).handler(createSsrRpc("744394ea9432d0b8bdc46bc74e9efda63c997d7128572a5b52ff3bcb3114939f"));
var reviewCurriculumPlan = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((planId) => plain(planId, 80)).handler(createSsrRpc("dbe57dd7206b75e891fe8952020c0015637e4d5f43330a50acf819c80df933b0"));
var lessonPlanChoice = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input?.slotId, 80),
	classId: plain(input?.classId, 80),
	subjectId: plain(input?.subjectId, 80),
	subject: plain(input?.subject, 80)
})).handler(createSsrRpc("63acf5667cb5107a6f59f2f1e44778a5508416b5c595552e9f83725e17e6f8ef"));
var listPlanHints = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	subjectName: plain(input?.subjectName, 80),
	graad: graadKey(plain(input?.graad, 40)),
	stroom: stroomKey(plain(input?.stroom, 20)),
	finaliteit: finaliteitKey(plain(input?.finaliteit, 20))
})).handler(createSsrRpc("d59cef757f28d8f7acf74327317cfbf6608f7c0d8447676eb882d661fc07de16"));
//#endregion
export { listPlanHints as a, reviewCurriculumPlan as c, lessonPlanChoice as i, saveClassTrack as l, confirmCurriculumPlan as n, loadCurriculumPlans as o, getCurriculumDesk as r, previewCurriculumImport as s, commitCurriculumImport as t };

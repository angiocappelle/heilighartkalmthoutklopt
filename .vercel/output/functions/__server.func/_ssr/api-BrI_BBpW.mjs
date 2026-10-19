import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-B1gsLvHQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-BrI_BBpW.js
var kinds = /* @__PURE__ */ new Set([
	"permanent",
	"task",
	"test",
	"exam"
]);
function iso(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Datum is ongeldig.");
	return value;
}
function optionalIso(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}
function scoreOf(value) {
	if (value === null || value === void 0 || value === "") return null;
	const parsed = typeof value === "number" ? value : Number(String(value).replace(",", "."));
	if (!Number.isFinite(parsed)) throw new Error("Geen geldig cijfer.");
	return Math.round(parsed * 10) / 10;
}
var getScoreBook = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input?.periodId === "string" ? input.periodId : "",
	classId: typeof input?.classId === "string" ? input.classId : "",
	subjectId: typeof input?.subjectId === "string" ? input.subjectId : "",
	childId: typeof input?.childId === "string" ? input.childId : ""
})).handler(createSsrRpc("0045f6f218c0a5c1436617dc8bce91dbc884abeaaeafe8d5d2095e94063f1828"));
function weighted(items) {
	let total = 0;
	let weight = 0;
	for (const item of items) {
		if (item.score === null || item.max <= 0 || item.weight <= 0) continue;
		total += item.score / item.max * 20 * item.weight;
		weight += item.weight;
	}
	if (weight === 0) return null;
	return Math.round(total / weight * 10) / 10;
}
var savePeriod = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = plain(input.name, 80);
	if (name.length < 2) throw new Error("Geef de periode een naam.");
	const startsOn = iso(input.startsOn);
	const endsOn = iso(input.endsOn);
	if (endsOn < startsOn) throw new Error("De einddatum ligt voor de startdatum.");
	return {
		name,
		startsOn,
		endsOn
	};
}).handler(createSsrRpc("163d0aa158c11488b2f31d3158cb1d986a2d09e4d8ded90ca856a00dae0741f3"));
var publishPeriod = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	published: Boolean(input.published)
})).handler(createSsrRpc("f810c58d509f56695e003e8a25d435cf6f840de835f8d324e35a703950151845"));
var saveAssessment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 120);
	if (title.length < 2) throw new Error("Geef de toets een titel.");
	if (!kinds.has(input.kind)) throw new Error("Kies een type toets.");
	const maxScore = scoreOf(input.maxScore);
	const weight = scoreOf(input.weight);
	if (maxScore === null || maxScore <= 0 || maxScore > 200) throw new Error("Maximum moet tussen 1 en 200 liggen.");
	if (weight === null || weight <= 0 || weight > 20) throw new Error("Weging moet tussen 0,1 en 20 liggen.");
	return {
		periodId: input.periodId,
		classId: input.classId,
		subjectId: input.subjectId,
		title,
		kind: input.kind,
		maxScore,
		weight,
		date: iso(input.date),
		visibleOn: optionalIso(input.visibleOn)
	};
}).handler(createSsrRpc("c00a6b4e7f020024d68f782976d3a7fe366613712bc0e5116af5ab4d6a894730"));
var setScoreRelease = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: typeof input.id === "string" ? input.id : "",
	visibleOn: optionalIso(input.visibleOn)
})).handler(createSsrRpc("5ca605c5c329e9a2279c95e5483c48526c3dbc956dd2a70da7f36295e51b2673"));
var setScoreBlackout = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((hide) => Boolean(hide)).handler(createSsrRpc("9265f41cec117ac4955984a4aa6a7f1e6ceac348c6356a98a95fbc346ec336cc"));
var deleteAssessment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Toets ontbreekt.");
	return id;
}).handler(createSsrRpc("451745a56bfa869ac6fd766038bdf29860b19c63a87d4597c7745b97860164ec"));
var saveScores = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (typeof input?.assessmentId !== "string" || !Array.isArray(input.marks) || input.marks.length === 0 || input.marks.length > 80) throw new Error("Cijfers ontbreken.");
	return {
		assessmentId: input.assessmentId,
		marks: input.marks.map((mark) => ({
			studentId: typeof mark.studentId === "string" ? mark.studentId : "",
			score: scoreOf(mark.score),
			comment: plain(mark.comment, 240)
		}))
	};
}).handler(createSsrRpc("695d163d824779d8937a31d981f2d56c8f50b5e1e3cc7c4ae2d09b923eafc098"));
var saveConduct = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	studentId: typeof input.studentId === "string" ? input.studentId : "",
	conduct: plain(input.conduct, 400)
})).handler(createSsrRpc("ce5011cb5aab6512681a36891d437b181b71bc05692ef506c06cb89efb42170b"));
//#endregion
export { saveConduct as a, setScoreBlackout as c, saveAssessment as i, setScoreRelease as l, getScoreBook as n, savePeriod as o, publishPeriod as r, saveScores as s, deleteAssessment as t, weighted as u };

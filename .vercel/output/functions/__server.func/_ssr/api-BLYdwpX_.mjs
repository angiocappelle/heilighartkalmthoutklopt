import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { a as normalizeKind } from "./calc-CKUP2mai.mjs";
import { t as asKind } from "./carry-DJFTqAy5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-BLYdwpX_.js
var kindInput = /* @__PURE__ */ new Set([
	"quiz",
	"synthesis",
	"task",
	"practice",
	"exam",
	"permanent",
	"test"
]);
var statuses = /* @__PURE__ */ new Set([
	"",
	"WA",
	"OA",
	"VRIJ",
	"NA"
]);
var letters = /* @__PURE__ */ new Set([
	"",
	"V",
	"G",
	"ONV"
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
var savePeriod = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = plain(input.name, 80);
	if (name.length < 2) throw new Error("Geef de periode een naam.");
	const startsOn = iso(input.startsOn);
	const endsOn = iso(input.endsOn);
	if (endsOn < startsOn) throw new Error("De einddatum ligt voor de startdatum.");
	return {
		name,
		startsOn,
		endsOn,
		kind: asKind(input.kind)
	};
}).handler(createSsrRpc("163d0aa158c11488b2f31d3158cb1d986a2d09e4d8ded90ca856a00dae0741f3"));
var savePeriodMeta = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const weight = scoreOf(input.weight);
	if (!weight || weight <= 0 || weight > 100) throw new Error("Het gewicht moet tussen 0,1 en 100 liggen.");
	const periodId = typeof input.periodId === "string" ? input.periodId : "";
	if (!periodId) throw new Error("Periode ontbreekt.");
	const sourceIds = [...new Set((Array.isArray(input.sourceIds) ? input.sourceIds : []).filter((id) => typeof id === "string" && id && id !== periodId))].slice(0, 12);
	return {
		periodId,
		weight,
		frozen: Boolean(input.frozen),
		kind: asKind(input.kind),
		sourceIds
	};
}).handler(createSsrRpc("65db01d87a1d05838e13cc8d232e70ba22a93909cbaf15f0a1dcc58e3019d6b4"));
var deletePeriod = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const periodId = typeof input.periodId === "string" ? input.periodId.trim() : "";
	const confirm = typeof input.confirm === "string" ? input.confirm.trim() : "";
	if (!periodId) throw new Error("Periode ontbreekt.");
	if (confirm !== "WISSEN") throw new Error("Typ WISSEN om deze periode te verwijderen.");
	return { periodId };
}).handler(createSsrRpc("c685a95b2855105500a0077cdcf88286679f186c25afe258b377ca2c208d6040"));
var publishPeriod = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	published: Boolean(input.published)
})).handler(createSsrRpc("f810c58d509f56695e003e8a25d435cf6f840de835f8d324e35a703950151845"));
var saveScoreRule = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const subjectId = typeof input.subjectId === "string" ? input.subjectId : "";
	if (subjectId.length < 4) throw new Error("Vak ontbreekt.");
	const dwShare = Math.round(Number(input.dwShare));
	if (!Number.isFinite(dwShare) || dwShare < 0 || dwShare > 100) throw new Error("Dagelijks werk moet tussen 0 en 100 procent liggen.");
	const reportBase = Number(input.reportBase) === 100 ? 100 : 20;
	const roundMode = input.roundMode === "up" || input.roundMode === "down" ? input.roundMode : "math";
	const roundTo = input.roundTo === "whole" ? "whole" : "tenth";
	return {
		subjectId,
		dwShare,
		noExam: Boolean(input.noExam),
		reportBase,
		roundMode,
		roundTo
	};
}).handler(createSsrRpc("05a1aeceb8531eef4280b0e0736fa460536d2d024e19781775f448d381dc9b47"));
var saveAssessment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 120);
	if (title.length < 2) throw new Error("Geef de toets een titel.");
	if (!kindInput.has(input.kind)) throw new Error("Kies een soort evaluatie.");
	const maxScore = scoreOf(input.maxScore);
	const weight = scoreOf(input.weight);
	if (maxScore === null || maxScore <= 0 || maxScore > 1e3) throw new Error("Maximum moet tussen 1 en 1000 liggen.");
	if (weight === null || weight <= 0 || weight > 100) throw new Error("Weging moet tussen 0,1 en 100 liggen.");
	return {
		periodId: input.periodId,
		classId: input.classId,
		subjectId: input.subjectId,
		title,
		kind: normalizeKind(input.kind),
		maxScore,
		weight,
		date: iso(input.date),
		visibleOn: optionalIso(input.visibleOn),
		goalIds: Array.isArray(input.goalIds) ? input.goalIds.filter((id) => typeof id === "string").slice(0, 24) : []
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
		marks: input.marks.map((mark) => {
			const status = typeof mark.status === "string" ? mark.status.trim().toUpperCase() : "";
			const letter = typeof mark.letter === "string" ? mark.letter.trim().toUpperCase() : "";
			if (!statuses.has(status)) throw new Error("Die code ken ik niet. Gebruik WA, OA, VRIJ of NA.");
			if (!letters.has(letter)) throw new Error("Die letter ken ik niet. Gebruik V, G of ONV.");
			const scored = status || letter ? null : scoreOf(mark.score);
			return {
				studentId: typeof mark.studentId === "string" ? mark.studentId : "",
				score: scored,
				comment: plain(mark.comment, 240),
				status,
				letter: status ? "" : letter
			};
		})
	};
}).handler(createSsrRpc("695d163d824779d8937a31d981f2d56c8f50b5e1e3cc7c4ae2d09b923eafc098"));
var saveConduct = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	studentId: typeof input.studentId === "string" ? input.studentId : "",
	conduct: plain(input.conduct, 400)
})).handler(createSsrRpc("ce5011cb5aab6512681a36891d437b181b71bc05692ef506c06cb89efb42170b"));
//#endregion
export { saveAssessment as a, savePeriodMeta as c, setScoreBlackout as d, setScoreRelease as f, publishPeriod as i, saveScoreRule as l, deletePeriod as n, saveConduct as o, getScoreBook as r, savePeriod as s, deleteAssessment as t, saveScores as u };

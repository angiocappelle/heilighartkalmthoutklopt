import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-3ZLr4-Oh.js
var api_exports = /* @__PURE__ */ __exportAll({
	addCareMember: () => addCareMember,
	deleteCareNote: () => deleteCareNote,
	getCareDesk: () => getCareDesk,
	markStudentLeft: () => markStudentLeft,
	removeCareMember: () => removeCareMember,
	saveCareMeasure: () => saveCareMeasure,
	saveCareNote: () => saveCareNote,
	saveIncident: () => saveIncident,
	setMeasureFlags: () => setMeasureFlags,
	stilAlerts: () => stilAlerts
});
var categories = /* @__PURE__ */ new Set([
	"care",
	"discipline",
	"medical",
	"parents",
	"council",
	"clb"
]);
var measureKinds = /* @__PURE__ */ new Set([
	"stimulate",
	"compensate",
	"remediate",
	"dispense"
]);
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().slice(0, max);
}
function idOf(value) {
	if (typeof value !== "string" || value.length < 8 || value.length > 80) throw new Error("Leerling ontbreekt.");
	return value;
}
function optionalDay(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
/** Staff may open a dossier. Family never does. */
var getCareDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	studentId: typeof input?.studentId === "string" ? input.studentId : "",
	category: categories.has(input?.category) ? input?.category : "",
	from: optionalDay(input?.from),
	to: optionalDay(input?.to),
	query: plain(input?.query, 60).replace(/[%_]/g, "")
})).handler(createSsrRpc("f6fa88564c0d10283522d9cc4d8130ab47e897bbc5a1dc0c354f1350370ff7e4"));
var saveCareNote = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 140);
	const body = plain(input.body, 4e3);
	if (title.length < 2) throw new Error("Geef de fiche een titel.");
	if (!categories.has(input.category)) throw new Error("Kies een categorie.");
	const audience = input.audience === "teachers" || input.audience === "internal" ? input.audience : input.confidential ? "internal" : "family";
	return {
		studentId: idOf(input.studentId),
		category: input.category,
		title,
		body,
		audience,
		notedOn: optionalDay(input.notedOn)
	};
}).handler(createSsrRpc("0e56bf9d7d3cd9d295faba951f132a2cbd56fb0a6e9dd9fd45d7c541f553f6ae"));
var deleteCareNote = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => idOf(id)).handler(createSsrRpc("5ebf585a6979f0a76c94a502b9249a0966771c5edba0dded3670b0bf78f18821"));
var saveCareMeasure = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 140);
	if (title.length < 2) throw new Error("Geef de maatregel een naam.");
	if (!measureKinds.has(input.kind)) throw new Error("Kies een STICORDI-soort.");
	return {
		studentId: idOf(input.studentId),
		kind: input.kind,
		title,
		detail: plain(input.detail, 1e3),
		shared: Boolean(input.shared)
	};
}).handler(createSsrRpc("58d8d69b6319701d2382912eb28cc22ac001c40aa960f63f9f936d3ef0331c1e"));
var setMeasureFlags = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: idOf(input.id),
	active: Boolean(input.active),
	shared: Boolean(input.shared)
})).handler(createSsrRpc("d352a90b385677b17e36f63a17b487a6ecb7bf5bef279f65c7d243bbc74c312f"));
var addCareMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((email) => {
	const clean = plain(email, 120).toLowerCase();
	if (!clean.includes("@")) throw new Error("Geef het e-mailadres van een personeelslid.");
	return clean;
}).handler(createSsrRpc("b66a6fe973545fdcb0a9dba225c11a5b70a39f4604cdace55d5bc7bfaa82dfb9"));
var removeCareMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((userId) => idOf(userId)).handler(createSsrRpc("a8d990f5b8aa8df05ff61b09a1ea4441193412edeb22f7265a32478ce3fa4d6e"));
async function stilAlerts(sql, studentIds) {
	const map = /* @__PURE__ */ new Map();
	if (studentIds.length === 0) return map;
	const rows = await sql`
    select student_id, title from care_measures
    where active = true and shared = true
      and student_id in (select * from unnest(${studentIds}::text[]))
    order by title
  `;
	for (const row of rows) {
		const prev = map.get(row.student_id);
		map.set(row.student_id, prev ? `${prev} · ${row.title}` : row.title);
	}
	return map;
}
var saveIncident = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const fact = plain(input.fact, 500);
	if (fact.length < 3) throw new Error("Schrijf kort wat er gebeurde.");
	const kinds = /* @__PURE__ */ new Set([
		"pesten",
		"gsm",
		"telaat",
		"materiaal",
		"andere"
	]);
	const sanctions = /* @__PURE__ */ new Set([
		"",
		"nota",
		"strafstudie",
		"schorsing"
	]);
	return {
		studentId: idOf(input.studentId),
		kind: kinds.has(input.kind) ? input.kind : "andere",
		fact,
		sanction: sanctions.has(input.sanction) ? input.sanction : "",
		notedOn: optionalDay(input.notedOn),
		detentionOn: optionalDay(input.detentionOn)
	};
}).handler(createSsrRpc("1d7f8cbc719571d9682f405a3cdb826cecc12396344a189caddc4ef2630b1b96"));
var markStudentLeft = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	studentId: idOf(input.studentId),
	left: Boolean(input.left)
})).handler(createSsrRpc("bffd310c0a9d8131b81c9a8d3448e9e1c28e05cf4a21c03693bd9e83005d723c"));
//#endregion
export { markStudentLeft as a, saveCareNote as c, getCareDesk as i, saveIncident as l, api_exports as n, removeCareMember as o, deleteCareNote as r, saveCareMeasure as s, addCareMember as t, setMeasureFlags as u };

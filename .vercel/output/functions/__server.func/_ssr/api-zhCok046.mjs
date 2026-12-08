import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-zhCok046.js
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().slice(0, max);
}
function day(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
var getYearDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("ba69cc99fbfcebd04642bf083941523d83dcebdd8b0f5ddd402d1fcde213614d"));
var saveYearLabels = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const openStart = day(input.openStart);
	const openEnd = day(input.openEnd);
	const nextStart = day(input.nextStart);
	const nextEnd = day(input.nextEnd);
	if (!openStart || !openEnd || !nextStart || !nextEnd) throw new Error("Vul begin- en einddatum in.");
	if (openEnd < openStart || nextEnd < nextStart) throw new Error("De einddatum ligt voor de startdatum.");
	return {
		openLabel: plain(input.openLabel, 40) || "Schooljaar",
		openStart,
		openEnd,
		nextLabel: plain(input.nextLabel, 40) || "Volgend schooljaar",
		nextStart,
		nextEnd
	};
}).handler(createSsrRpc("9719205c8efc99c7a2c10b50aaed20618563a9898bbb5b844aa8a09817b148e3"));
var saveNextClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = plain(input.name, 20);
	if (name.length < 1) throw new Error("Geef de klas een naam.");
	return {
		name,
		grade: plain(input.grade, 8)
	};
}).handler(createSsrRpc("c87c524fa92225ade33910955f731e8300d64fc5cd372e2f4447477fa8325b14"));
var deleteNextClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(createSsrRpc("1abb2c8455228c6e19830e764631e72445a5e99f80f5615d59923e75af3247ad"));
var saveNextStudent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const firstName = plain(input.firstName, 60);
	const lastName = plain(input.lastName, 60);
	if (!firstName || !lastName) throw new Error("Voor- en achternaam zijn verplicht.");
	return {
		firstName,
		lastName,
		number: plain(input.number, 32),
		email: plain(input.email, 120).toLowerCase(),
		classId: plain(input.classId, 80)
	};
}).handler(createSsrRpc("177b393e8714f03f4c7d17cb2959d2e9ed6a159970beeab9bf883e4d1a4a34b9"));
var placeNextStudent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: plain(input.id, 80),
	classId: plain(input.classId, 80)
})).handler(createSsrRpc("33f4f00dd8110fe788becfdeb9fb435d5b7458c1ddcc540b9c132705bbeddcbb"));
var deleteNextStudent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(createSsrRpc("7e6900a1cc7902c69b9cf92632c0c1667a45d7c6c6d1cfcc9c8adfa5ea09d43b"));
var importNextStudents = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const text = typeof input === "string" ? input : input?.text;
	if (typeof text !== "string" || text.length < 2 || text.length > 1e6) throw new Error("Het bestand is leeg of te groot.");
	return {
		text,
		full: typeof input === "string" ? false : Boolean(input?.full)
	};
}).handler(createSsrRpc("948830ca90b0bffdc51d8194ec5626aa07b7261621fe3255ad54d907657436ed"));
var carryLiveYear = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("2bd03ea7b1fe64e40a3214311ca215c39e6013d00dcf5f3ef66041c375655e06"));
var startNextYear = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("1269155f72b3afa3cf7ca05691af4a6afc4c96752b5401b38370d30742afc413"));
var getArchive = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	yearId: plain(input?.yearId, 80),
	studentId: plain(input?.studentId, 80)
})).handler(createSsrRpc("04a293beda65bcf3beb2fdc74ededc81aa72d36649510c6cd76b09d909766e42"));
//#endregion
export { getYearDesk as a, saveNextClass as c, startNextYear as d, getArchive as i, saveNextStudent as l, deleteNextClass as n, importNextStudents as o, deleteNextStudent as r, placeNextStudent as s, carryLiveYear as t, saveYearLabels as u };

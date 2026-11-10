import { t as createMiddleware } from "./ssr.mjs";
import { n as emptyBody } from "./model-weZmr66v.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lane-DVJAnERr.js
/**
* Zet de toetsbaan open vóór de gewone aanmeldcontrole.
* Zonder deze baan weigert een actieve deelnemer elk serververzoek.
*/
var examLaneMiddleware = createMiddleware({ type: "function" }).server(async ({ next }) => {
	const { runExamLane } = await import("./lane.server-Pu8V1hit.mjs").then((n) => n.n).then((n) => n.n);
	return runExamLane(() => next());
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/policy-CT8-nJNn.js
var ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function normalizeCode(raw) {
	return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}
function validCode(code) {
	return /^[A-HJ-NP-Z2-9]{6}$/.test(code);
}
function makeCode(random = Math.random) {
	let code = "";
	for (let i = 0; i < 6; i += 1) code += ALPHABET[Math.floor(random() * 32)] ?? "A";
	return code;
}
function cleanTitle(value) {
	if (typeof value !== "string") throw new Error("Geef de toets een titel.");
	const title = value.trim().replace(/\s+/g, " ");
	if (title.length < 2 || title.length > 80) throw new Error("De titel is 2 tot 80 tekens.");
	return title;
}
function cleanDuration(value) {
	const minutes = typeof value === "number" ? value : Number(value);
	if (!Number.isInteger(minutes) || minutes < 10 || minutes > 240) throw new Error("Kies een duur tussen 10 en 240 minuten.");
	return minutes;
}
function cleanPreset(value) {
	if (value === "wetenschappelijk" || value === "grafisch") return value;
	throw new Error("Kies wetenschappelijk of grafisch.");
}
/**
* Alleen een beëindigde sessie geeft leerlingen weer vrij.
* De geplande eindtijd en de klok van het toestel doen dat niet.
*/
function lockHolds(status, _nowMs, _plannedEndMs) {
	return status === "active";
}
function liveStatus(input) {
	if (input.done) return "klaar";
	if (input.lastSeen == null) return "wacht";
	if (input.now - input.lastSeen <= 25e3) return "aan";
	return "onzeker";
}
function statusLabel(status) {
	if (status === "wacht") return "Nog niet aangesloten";
	if (status === "aan") return "Aangesloten";
	if (status === "onzeker") return "Verbinding onzeker";
	return "Afgerond";
}
function mayJoin(input) {
	return input.codeOk && input.onRoster && input.sessionActive;
}
/** Een vlag van de browser geeft nooit beheerrechten. */
function mayEnd(input) {
	if (input.clientSaysAdmin && !input.isAdmin && input.actorId !== input.ownerId) return false;
	return input.isAdmin || input.actorId === input.ownerId;
}
function mayStart(input) {
	if (input.clientSaysAdmin && !input.isAdmin && !input.teachesClass) return false;
	return input.isAdmin || input.teachesClass;
}
function overlapMessage(rows) {
	return `Deze leerlingen zitten al in een toets: ${rows.slice(0, 5).map((row) => `${row.name} (${row.title})`).join(", ")}${rows.length > 5 ? ` en ${rows.length - 5} anderen` : ""}. Beëindig die toets eerst.`;
}
function examStorageKey(userId, sessionId) {
	return `klopt-exam-v1:${userId}:${sessionId}`;
}
function presetAllows(preset) {
	if (preset === "grafisch") return {
		graph: true,
		table: true,
		stats: true
	};
	return {
		graph: false,
		table: false,
		stats: false
	};
}
/** Wetenschappelijk bewaart geen grafiek, tabel of statistiek. */
function applyPreset(body, preset) {
	if (preset === "grafisch") return body;
	const blank = emptyBody();
	return {
		...body,
		tab: "rekenen",
		functions: blank.functions,
		statsText: "",
		fit: "none",
		window: blank.window,
		table: blank.table
	};
}
//#endregion
export { examLaneMiddleware as _, examStorageKey as a, makeCode as c, mayStart as d, normalizeCode as f, validCode as g, statusLabel as h, cleanTitle as i, mayEnd as l, presetAllows as m, cleanDuration as n, liveStatus as o, overlapMessage as p, cleanPreset as r, lockHolds as s, applyPreset as t, mayJoin as u };

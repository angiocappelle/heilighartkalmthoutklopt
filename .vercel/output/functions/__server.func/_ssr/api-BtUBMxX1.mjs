import { n as createServerFn, t as createMiddleware } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-DgGJOn8r.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { _ as examLaneMiddleware, i as cleanTitle, n as cleanDuration, r as cleanPreset } from "./policy-CT8-nJNn.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-BtUBMxX1.js
var examSessionMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) => {
	const { getBearerToken } = await import("./client-dg5-ZeQb.mjs").then((n) => n.r).then((n) => n.r);
	return next({ sendContext: { bearerToken: getBearerToken() ?? void 0 } });
}).server(async ({ next, context }) => {
	const { getSessionUser } = await import("./verify.server-BzTApqCc.mjs");
	return next({ context: { userId: (await getSessionUser(context.bearerToken))?.id ?? "" } });
});
var getExamGate_createServerFn_handler = createServerRpc({
	id: "3cd2c34e39cd38c5657f73327c3ff3aca03ce3deacd81985cf651c1cd68675e3",
	name: "getExamGate",
	filename: "src/features/exam/api.ts"
}, (opts) => getExamGate.__executeServer(opts));
var getExamGate = createServerFn({ method: "GET" }).middleware([examSessionMiddleware]).handler(getExamGate_createServerFn_handler, async ({ context }) => {
	if (!context.userId) return { locked: false };
	const { ownGate } = await import("./store.server-Bz1YXxTu.mjs");
	return ownGate(context.userId);
});
var getExamHome_createServerFn_handler = createServerRpc({
	id: "50a63920d8799422c32cc30943747cee316279fa743abea7a785b3117924421f",
	name: "getExamHome",
	filename: "src/features/exam/api.ts"
}, (opts) => getExamHome.__executeServer(opts));
var getExamHome = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getExamHome_createServerFn_handler, async ({ context }) => {
	const { examHome } = await import("./store.server-Bz1YXxTu.mjs");
	return examHome(context.userId);
});
var previewExamClass_createServerFn_handler = createServerRpc({
	id: "c112b6319eb441229d6de4df745bdf9c736fa69f9302884f2dbf2aac23b7842c",
	name: "previewExamClass",
	filename: "src/features/exam/api.ts"
}, (opts) => previewExamClass.__executeServer(opts));
var previewExamClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((classId) => {
	if (typeof classId !== "string" || classId.trim().length < 4) throw new Error("Kies een klas.");
	return classId.trim();
}).handler(previewExamClass_createServerFn_handler, async ({ context, data }) => {
	const { previewRoster } = await import("./store.server-Bz1YXxTu.mjs");
	return previewRoster(context.userId, data);
});
var startExam_createServerFn_handler = createServerRpc({
	id: "831726053f6146c496a5bd35241d95b31d79a09edc4b7e00d4081d618ccf63c7",
	name: "startExam",
	filename: "src/features/exam/api.ts"
}, (opts) => startExam.__executeServer(opts));
var startExam = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	title: cleanTitle(input?.title),
	classId: typeof input?.classId === "string" ? input.classId.trim() : "",
	durationMin: cleanDuration(input?.durationMin),
	preset: cleanPreset(input?.preset),
	ack: input?.ack === true
})).handler(startExam_createServerFn_handler, async ({ context, data }) => {
	const { startSession } = await import("./store.server-Bz1YXxTu.mjs");
	return startSession(context.userId, data);
});
var endExam_createServerFn_handler = createServerRpc({
	id: "cff4dbc2319922c5afd93f3f2e181bedc9b09de24c9448670bd783d8ad355be3",
	name: "endExam",
	filename: "src/features/exam/api.ts"
}, (opts) => endExam.__executeServer(opts));
var endExam = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	sessionId: typeof input?.sessionId === "string" ? input.sessionId.trim() : "",
	clientSaysAdmin: input?.admin === true
})).handler(endExam_createServerFn_handler, async ({ context, data }) => {
	const { endSession } = await import("./store.server-Bz1YXxTu.mjs");
	return endSession(context.userId, data.sessionId, data.clientSaysAdmin);
});
var joinExam_createServerFn_handler = createServerRpc({
	id: "d6e52f3a5b74ddc49fefe22117c664c50ceca63517df89f5493491c63a7db6eb",
	name: "joinExam",
	filename: "src/features/exam/api.ts"
}, (opts) => joinExam.__executeServer(opts));
var joinExam = createServerFn({ method: "POST" }).middleware([examLaneMiddleware, authMiddleware]).validator((code) => typeof code === "string" ? code : "").handler(joinExam_createServerFn_handler, async ({ context, data }) => {
	const { joinSession } = await import("./store.server-Bz1YXxTu.mjs");
	return joinSession(context.userId, data);
});
var pulseExam_createServerFn_handler = createServerRpc({
	id: "d1716d2f93014ffe4785ae99bc449479dd4578124e52f9ad56140fe285bd87c6",
	name: "pulseExam",
	filename: "src/features/exam/api.ts"
}, (opts) => pulseExam.__executeServer(opts));
var pulseExam = createServerFn({ method: "POST" }).middleware([examLaneMiddleware, authMiddleware]).validator((sessionId) => typeof sessionId === "string" ? sessionId : "").handler(pulseExam_createServerFn_handler, async ({ context, data }) => {
	const { pulseSession } = await import("./store.server-Bz1YXxTu.mjs");
	return pulseSession(context.userId, data);
});
var finishExam_createServerFn_handler = createServerRpc({
	id: "6c00c8dc20b9adec03013a13645a507c9dee8aaae50bef2926bb889f653ef6ec",
	name: "finishExam",
	filename: "src/features/exam/api.ts"
}, (opts) => finishExam.__executeServer(opts));
var finishExam = createServerFn({ method: "POST" }).middleware([examLaneMiddleware, authMiddleware]).validator((sessionId) => typeof sessionId === "string" ? sessionId : "").handler(finishExam_createServerFn_handler, async ({ context, data }) => {
	const { finishSession } = await import("./store.server-Bz1YXxTu.mjs");
	return finishSession(context.userId, data);
});
var loadExamWork_createServerFn_handler = createServerRpc({
	id: "aa2220d70f5f2942bc985e2a7daf682bbdceeb3bc5b75995ba043d9b3a15a686",
	name: "loadExamWork",
	filename: "src/features/exam/api.ts"
}, (opts) => loadExamWork.__executeServer(opts));
var loadExamWork = createServerFn({ method: "POST" }).middleware([examLaneMiddleware, authMiddleware]).validator((sessionId) => typeof sessionId === "string" ? sessionId : "").handler(loadExamWork_createServerFn_handler, async ({ context, data }) => {
	const { loadWork } = await import("./store.server-Bz1YXxTu.mjs");
	return loadWork(context.userId, data);
});
var saveExamWork_createServerFn_handler = createServerRpc({
	id: "e244ff182efde32e23b107691567ef9e0ec4f2e1c2e60ca0050c0d674c9d55c7",
	name: "saveExamWork",
	filename: "src/features/exam/api.ts"
}, (opts) => saveExamWork.__executeServer(opts));
var saveExamWork = createServerFn({ method: "POST" }).middleware([examLaneMiddleware, authMiddleware]).validator((input) => ({
	sessionId: typeof input?.sessionId === "string" ? input.sessionId : "",
	revision: Number.isInteger(input?.revision) && input.revision >= 0 && input.revision < 1e9 ? input.revision : 0,
	body: input?.body
})).handler(saveExamWork_createServerFn_handler, async ({ context, data }) => {
	const { saveWork } = await import("./store.server-Bz1YXxTu.mjs");
	return saveWork(context.userId, data);
});
//#endregion
export { endExam_createServerFn_handler, finishExam_createServerFn_handler, getExamGate_createServerFn_handler, getExamHome_createServerFn_handler, joinExam_createServerFn_handler, loadExamWork_createServerFn_handler, previewExamClass_createServerFn_handler, pulseExam_createServerFn_handler, saveExamWork_createServerFn_handler, startExam_createServerFn_handler };

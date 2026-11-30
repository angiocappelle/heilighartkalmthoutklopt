import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BTLLP3WT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assign-BDai5o8h.js
function cleanName(value) {
	if (typeof value !== "string") throw new Error("Vak ontbreekt.");
	const name = value.trim().replace(/\s+/g, " ");
	if (name.length < 1 || name.length > 60) throw new Error("Vak is ongeldig.");
	return name;
}
function cleanId(value, label) {
	if (typeof value !== "string") throw new Error(`${label} ontbreekt.`);
	const id = value.trim();
	if (id.length < 4 || id.length > 80) throw new Error(`${label} ontbreekt.`);
	return id;
}
var getMyTeaching = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("8c65c6321fec2aeabfacef2ffa1daffc8bcc0f2a98da79085afaa7f61aa64a9c"));
var addMySubject = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const classIds = [...new Set((input.classIds ?? []).map((id) => cleanId(id, "Klas")))];
	if (classIds.length < 1) throw new Error("Kies minstens één klas.");
	if (classIds.length > 80) throw new Error("Te veel klassen.");
	return {
		name: cleanName(input.name),
		classIds
	};
}).handler(createSsrRpc("0a42de0817a0c5213fd9e179898d9def0e4eab301334c1def6645f15fdb1a0cb"));
var addMyClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	assignmentId: cleanId(input.assignmentId, "Vak"),
	classId: cleanId(input.classId, "Klas")
})).handler(createSsrRpc("2ba33d9343752daf51355157da76276009ceb67898d75b0079345cc165f75a9a"));
var removeMyClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	assignmentId: cleanId(input.assignmentId, "Vak"),
	classId: cleanId(input.classId, "Klas")
})).handler(createSsrRpc("9e100861b03c3bef970e91a18148448421b2112813b19efe230a6876d3ad8a81"));
var addColleague = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	assignmentId: cleanId(input.assignmentId, "Vak"),
	teacherId: cleanId(input.teacherId, "Collega")
})).handler(createSsrRpc("fb1a6fd1f6ad6c8b40657284cbec03baa29882ebdc783efc25abb9de6efa071d"));
var removeColleague = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	assignmentId: cleanId(input.assignmentId, "Vak"),
	teacherId: cleanId(input.teacherId, "Collega")
})).handler(createSsrRpc("9c0fc67353857f2cb5077457d0e36924390c8d3042e04122b7da1a4eb64e8bd6"));
var dropMySubject = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => cleanId(id, "Vak")).handler(createSsrRpc("20249626e4103ae64708402053d837f3fb8243ff01ed56aeb37bb9274370dd65"));
//#endregion
export { getMyTeaching as a, dropMySubject as i, addMyClass as n, removeColleague as o, addMySubject as r, removeMyClass as s, addColleague as t };

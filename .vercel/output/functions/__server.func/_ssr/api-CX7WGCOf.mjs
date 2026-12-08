import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-CX7WGCOf.js
var getJoinAlert = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("c8d41bf60517dc0258533f8c0757523067028ad6f812cb0ff2075e03c9988f3e"));
var getPasswordDue = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("0705d5a988734e566e59a9c53154935125bc6aa014ad5ac4ccd52e2f14a3beb1"));
var setFirstPassword = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((password) => typeof password === "string" ? password : "").handler(createSsrRpc("08ae8d544252746345a1179d1a5a4d3b4d8c468101b9a8ac0addce6a01a169c7"));
var readJoinTicket = createServerFn({ method: "GET" }).validator((ticket) => typeof ticket === "string" ? ticket.slice(0, 2e3) : "").handler(createSsrRpc("21b6dd4371e30e55d4c8321e6309740fd0fdee5c72a3338863c2fb58b7fb8f06"));
var sendJoinRequest = createServerFn({ method: "POST" }).validator((input) => ({
	ticket: typeof input.ticket === "string" ? input.ticket.slice(0, 2e3) : "",
	firstName: typeof input.firstName === "string" ? input.firstName : "",
	lastName: typeof input.lastName === "string" ? input.lastName : "",
	kind: typeof input.kind === "string" ? input.kind : "",
	classHint: typeof input.classHint === "string" ? input.classHint : ""
})).handler(createSsrRpc("0434612085fe8be815653755a033795e55a312b9344831d54f2379f4f2c5bec0"));
var getJoinDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e7259c10f6c3ad1959d18e7b3a2c1fe0ef10fb39ba47aa3945c4b4357aa391cd"));
var allowJoin = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: typeof input.id === "string" ? input.id.trim() : "",
	classId: typeof input.classId === "string" ? input.classId.trim() : ""
})).handler(createSsrRpc("7fdda6e5c51e3766525eea51681e375ac910ba6df44fa7ff7459e7514e10937e"));
var denyJoin = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => typeof id === "string" ? id.trim() : "").handler(createSsrRpc("d6a335fdd7ce0087dd7d2cb63959a5fb0880d02c58ef3994f437ce2105af4c88"));
//#endregion
export { getPasswordDue as a, setFirstPassword as c, getJoinDesk as i, denyJoin as n, readJoinTicket as o, getJoinAlert as r, sendJoinRequest as s, allowJoin as t };

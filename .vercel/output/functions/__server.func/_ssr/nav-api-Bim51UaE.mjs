import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { r as readLens } from "./lens-C9vCe8Yd.mjs";
import { a as studentPins, n as parentPins, o as teacherPins, r as pinChoices } from "./modules-BpXdfiSO.mjs";
import { t as ensureSchoolSchema } from "./schema-BQiqpyFS.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/nav-api-Bim51UaE.js
var allowed = new Set(pinChoices);
function chosen(raw) {
	if (raw == null || raw === "") return null;
	if (raw === "-") return [];
	return raw.split(",").map((item) => item.trim()).filter((item) => allowed.has(item));
}
var getNavBar_createServerFn_handler = createServerRpc({
	id: "6a669de229334decc9f5e6782712a773ef82053481a19076316c9e01f9ae6931",
	name: "getNavBar",
	filename: "src/features/platform/nav-api.ts"
}, (opts) => getNavBar.__executeServer(opts));
var getNavBar = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getNavBar_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const { flushQuietMail } = await import("./notify-C56q86rR.mjs");
	await flushQuietMail(sql).catch(() => void 0);
	const admin = await sql`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
	const teacher = await sql`select id from teachers where user_id = ${context.userId} limit 1`;
	const realAdmin = Boolean(admin[0]);
	const canPin = Boolean(admin[0] || teacher[0]);
	const saved = chosen((await sql`select nav_pins from user_settings where user_id = ${context.userId}`)[0]?.nav_pins);
	const lens = await readLens(sql, context.userId);
	const pupil = await sql`select id from students where user_id = ${context.userId} limit 1`;
	const parent = await sql`select id from guardians where user_id = ${context.userId} limit 1`;
	const staff = lens?.kind === "teacher" || (Boolean(admin[0]) || Boolean(teacher[0])) && lens?.kind !== "student" && lens?.kind !== "parent";
	const family = !staff && (lens?.kind === "student" || lens?.kind === "parent" || Boolean(pupil[0] || parent[0]) || !admin[0]);
	if (lens?.kind === "student" || !staff && pupil[0] && !parent[0] && !teacher[0]) return {
		canPin: false,
		pins: [...studentPins],
		contact: false,
		desk: false,
		staff: false
	};
	if (lens?.kind === "parent" || !staff && parent[0] && !teacher[0] && !admin[0]) return {
		canPin: false,
		pins: [...parentPins],
		contact: true,
		desk: false,
		staff: false
	};
	if (lens?.kind === "teacher") return {
		canPin: false,
		pins: saved ?? [...teacherPins],
		contact: true,
		desk: false,
		staff: true
	};
	if (canPin) return {
		canPin: true,
		pins: saved ?? [...teacherPins],
		contact: true,
		desk: realAdmin,
		staff: true
	};
	if (pupil[0]) return {
		canPin: false,
		pins: (saved ?? [...studentPins]).filter((id) => id !== "oudercontact"),
		contact: false,
		desk: false,
		staff: false
	};
	if (parent[0]) return {
		canPin: false,
		pins: saved ?? [...parentPins],
		contact: true,
		desk: false,
		staff: false
	};
	if (saved) return {
		canPin: false,
		pins: saved.filter((id) => family ? id !== "reservaties" : true),
		contact: false,
		desk: false,
		staff: false
	};
	return {
		canPin: false,
		pins: [...studentPins],
		contact: false,
		desk: false,
		staff: false
	};
});
var saveNavPins_createServerFn_handler = createServerRpc({
	id: "9162f2328f2238ee90961d06b9ab9e38d2524db066e77490dfc57df6106b59b9",
	name: "saveNavPins",
	filename: "src/features/platform/nav-api.ts"
}, (opts) => saveNavPins.__executeServer(opts));
var saveNavPins = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	return { pins: [...new Set((Array.isArray(input.pins) ? input.pins : []).filter((id) => allowed.has(id)))] };
}).handler(saveNavPins_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const admin = await sql`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
	const teacher = await sql`select id from teachers where user_id = ${context.userId} limit 1`;
	if (!admin[0] && !teacher[0]) throw new Error("Alleen een leerkracht zet iets vast in de balk.");
	const value = data.pins.length === 0 ? "-" : data.pins.join(",");
	await sql`
      insert into user_settings (user_id, nav_pins) values (${context.userId}, ${value})
      on conflict (user_id) do update set nav_pins = excluded.nav_pins
    `;
	return { pins: data.pins };
});
//#endregion
export { getNavBar_createServerFn_handler, saveNavPins_createServerFn_handler };

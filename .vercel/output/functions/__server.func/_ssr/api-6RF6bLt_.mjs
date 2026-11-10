import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-DgGJOn8r.mjs";
import { t as ensureSchoolSchema } from "./schema-D-ykyXyG.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { a as mayUseCalculator, r as isBlank, s as sanitizeBody } from "./model-weZmr66v.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-6RF6bLt_.js
var MIN_GAP_MS = 1500;
function stamp(value) {
	if (value instanceof Date) return value.getTime();
	if (typeof value === "string") {
		const parsed = Date.parse(value);
		return Number.isFinite(parsed) ? parsed : 0;
	}
	return 0;
}
function gate() {
	const slot = globalThis;
	slot.__calcSaveAt__ ??= /* @__PURE__ */ new Map();
	return slot.__calcSaveAt__;
}
async function open(userId) {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-FdyHKmFz.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const [student, teacher, staff, guardian] = await Promise.all([
		sql`select id from students where user_id = ${userId} limit 1`,
		sql`select id from teachers where user_id = ${userId} limit 1`,
		sql`select user_id from staff_roles where user_id = ${userId} limit 1`,
		sql`select id from guardians where user_id = ${userId} limit 1`
	]);
	if (!mayUseCalculator({
		student: Boolean(student[0]),
		teacher: Boolean(teacher[0]),
		staff: Boolean(staff[0]),
		guardian: Boolean(guardian[0])
	})) throw new Error("Het rekentoestel is voor leerlingen en leerkrachten.");
	return sql;
}
async function readOwn(sql, userId) {
	const row = (await sql`select revision, payload, updated_at from calc_workspaces where user_id = ${userId}`)[0];
	if (!row) return null;
	let parsed;
	try {
		parsed = JSON.parse(row.payload);
	} catch {
		return null;
	}
	const body = sanitizeBody(parsed);
	if ("error" in body) return null;
	return {
		revision: Number(row.revision) || 0,
		updatedAt: stamp(row.updated_at),
		body
	};
}
async function meter(sql, kind, durationMs) {
	try {
		await sql`
      insert into calc_metrics (bucket, kind, hits, duration_ms)
      values (date_trunc('hour', now()), ${kind}, 1, ${Math.max(0, Math.round(durationMs))})
      on conflict (bucket, kind) do update
      set hits = calc_metrics.hits + 1,
          duration_ms = calc_metrics.duration_ms + ${Math.max(0, Math.round(durationMs))}
    `;
		await sql`delete from calc_metrics where bucket < now() - interval '14 days'`;
	} catch {}
}
var loadCalcWorkspace_createServerFn_handler = createServerRpc({
	id: "d11b3a7817d6150eb905b8527b5964ef1b52d489a69123b6a6246a610cfb8c77",
	name: "loadCalcWorkspace",
	filename: "src/features/calculator/api.ts"
}, (opts) => loadCalcWorkspace.__executeServer(opts));
var loadCalcWorkspace = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(loadCalcWorkspace_createServerFn_handler, async ({ context }) => {
	const started = Date.now();
	const sql = await open(context.userId);
	const row = await readOwn(sql, context.userId);
	await meter(sql, "load", Date.now() - started);
	return {
		revision: row?.revision ?? 0,
		updatedAt: row?.updatedAt ?? 0,
		body: row?.body ?? null
	};
});
var saveCalcWorkspace_createServerFn_handler = createServerRpc({
	id: "3b8385fe8f81e598e9523081b0a139c7375e4d91e63f2419c6ff947c524ee8ab",
	name: "saveCalcWorkspace",
	filename: "src/features/calculator/api.ts"
}, (opts) => saveCalcWorkspace.__executeServer(opts));
var saveCalcWorkspace = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const body = sanitizeBody(input?.body);
	if ("error" in body) throw new Error(body.error);
	return {
		revision: Number.isInteger(input?.revision) && input.revision >= 0 && input.revision < 1e9 ? input.revision : 0,
		body
	};
}).handler(saveCalcWorkspace_createServerFn_handler, async ({ context, data }) => {
	const started = Date.now();
	const sql = await open(context.userId);
	const current = await readOwn(sql, context.userId);
	const now = Date.now();
	if (now - (gate().get(context.userId) ?? 0) < MIN_GAP_MS) return {
		ok: true,
		throttled: true,
		conflict: false,
		revision: current?.revision ?? data.revision,
		updatedAt: current?.updatedAt ?? 0,
		body: null
	};
	if (current && data.revision !== current.revision) return {
		ok: false,
		throttled: false,
		conflict: true,
		revision: current.revision,
		updatedAt: current.updatedAt,
		body: current.body
	};
	if (current && data.revision === 0 && isBlank(data.body) && !isBlank(current.body)) return {
		ok: false,
		throttled: false,
		conflict: true,
		revision: current.revision,
		updatedAt: current.updatedAt,
		body: current.body
	};
	const next = (current?.revision ?? 0) + 1;
	const payload = JSON.stringify(data.body);
	await sql`
      insert into calc_workspaces (user_id, revision, payload, updated_at)
      values (${context.userId}, ${next}, ${payload}, now())
      on conflict (user_id) do update
      set revision = excluded.revision, payload = excluded.payload, updated_at = now()
    `;
	gate().set(context.userId, now);
	await meter(sql, "save", Date.now() - started);
	return {
		ok: true,
		throttled: false,
		conflict: false,
		revision: next,
		updatedAt: now,
		body: null
	};
});
//#endregion
export { loadCalcWorkspace_createServerFn_handler, saveCalcWorkspace_createServerFn_handler };

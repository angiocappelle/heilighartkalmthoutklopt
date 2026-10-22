import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-z3BQdFhC.mjs";
import { requireAdmin } from "./access-DU7YyjNN.mjs";
import { t as readLens } from "./lens-BMWDZfjF.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { t as ensureSchoolSchema } from "./schema-DRi43wQj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-D7csCjdA.js
var getViewState_createServerFn_handler = createServerRpc({
	id: "9a5ae737cc0421633d9460bbe3fdfde433c8a61ae295b6bf0ae8849728c9b5e3",
	name: "getViewState",
	filename: "src/features/preview/api.ts"
}, (opts) => getViewState.__executeServer(opts));
var getViewState = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getViewState_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-D5d7K-l0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (!(await sql`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`)[0]) return {
		admin: false,
		viewing: null,
		students: [],
		teachers: []
	};
	const lens = await readLens(sql, context.userId);
	const students = await sql`
      select s.id, s.first_name, s.last_name, c.name as class_name
      from students s
      left join school_classes c on c.id = s.class_id
      order by c.name, s.last_name
      limit 80
    `;
	const teachers = await sql`
      select id, first_name, last_name, code from teachers order by last_name limit 80
    `;
	return {
		admin: true,
		viewing: lens ? {
			kind: lens.kind,
			id: lens.personId,
			name: lens.name,
			detail: lens.detail
		} : null,
		students: students.map((row) => ({
			id: row.id,
			name: `${row.first_name} ${row.last_name}`,
			detail: row.class_name ?? "Geen klas"
		})),
		teachers: teachers.map((row) => ({
			id: row.id,
			name: `${row.first_name} ${row.last_name}`,
			detail: row.code || "Geen code"
		}))
	};
});
var setView_createServerFn_handler = createServerRpc({
	id: "2d05c927533d6b94befd60a98d3428d2594a08803c7533411f53f7e011e375d9",
	name: "setView",
	filename: "src/features/preview/api.ts"
}, (opts) => setView.__executeServer(opts));
var setView = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (input.kind !== "student" && input.kind !== "teacher") throw new Error("Kies een leerling of een leerkracht.");
	if (typeof input.id !== "string" || input.id.length < 4 || input.id.length > 80) throw new Error("Die persoon bestaat niet.");
	return {
		kind: input.kind,
		id: input.id
	};
}).handler(setView_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	if (!(data.kind === "student" ? await sql`select id from students where id = ${data.id} limit 1` : await sql`select id from teachers where id = ${data.id} limit 1`)[0]) throw new Error("Die persoon staat niet in de administratie. Zet eerst de voorbeeldschool.");
	await sql`
      insert into user_settings (user_id, preview_kind, preview_id)
      values (${context.userId}, ${data.kind}, ${data.id})
      on conflict (user_id) do update set preview_kind = excluded.preview_kind, preview_id = excluded.preview_id, updated_at = now()
    `;
});
var clearView_createServerFn_handler = createServerRpc({
	id: "ecce7ee186bc98d55481931390c934a489117e156951a453e291feacf6518edc",
	name: "clearView",
	filename: "src/features/preview/api.ts"
}, (opts) => clearView.__executeServer(opts));
var clearView = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(clearView_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	await (await requireAdmin(context.userId))`update user_settings set preview_kind = '', preview_id = '' where user_id = ${context.userId}`;
});
//#endregion
export { clearView_createServerFn_handler, getViewState_createServerFn_handler, setView_createServerFn_handler };

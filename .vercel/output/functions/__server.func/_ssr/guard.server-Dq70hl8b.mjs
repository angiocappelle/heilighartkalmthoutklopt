import { t as examLaneOpen } from "./lane.server-Pu8V1hit.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/guard.server-Dq70hl8b.js
var ExamLockedError = class extends Error {
	status = 403;
	constructor() {
		super("Tijdens de toets is alleen het rekentoestel beschikbaar.");
		this.name = "ExamLockedError";
	}
};
var ready = null;
function ensureExamSchema() {
	ready ??= apply().catch((error) => {
		ready = null;
		throw error;
	});
	return ready;
}
async function apply() {
	const { ensureSchoolSchema } = await import("./schema-D-1fQrdc.mjs").then((n) => n.n).then((n) => n.n);
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Z1vS0kG-.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await sql`
    create table if not exists exam_sessions (
      id text primary key,
      teacher_user_id text not null,
      class_id text not null,
      class_name text not null,
      title text not null,
      code text not null,
      preset text not null,
      duration_min integer not null,
      planned_end timestamptz not null,
      status text not null default 'active',
      started_at timestamptz not null default now(),
      ended_at timestamptz,
      ended_by text not null default ''
    )
  `;
	await sql`create index if not exists exam_sessions_status_idx on exam_sessions (status, teacher_user_id)`;
	await sql`create unique index if not exists exam_sessions_active_code_idx on exam_sessions (code) where status = 'active'`;
	await sql`
    create table if not exists exam_participants (
      session_id text not null references exam_sessions (id) on delete cascade,
      user_id text not null,
      student_id text not null,
      display_name text not null,
      state text not null default 'waiting',
      joined_at timestamptz,
      last_seen timestamptz,
      finished_at timestamptz,
      primary key (session_id, user_id)
    )
  `;
	await sql`create index if not exists exam_participants_user_idx on exam_participants (user_id)`;
	await sql`
    create table if not exists exam_locks (
      user_id text primary key,
      session_id text not null
    )
  `;
	await sql`create index if not exists exam_locks_session_idx on exam_locks (session_id)`;
	await sql`
    create table if not exists exam_workspaces (
      session_id text not null,
      user_id text not null,
      revision integer not null default 1,
      payload text not null,
      updated_at timestamptz not null default now(),
      primary key (session_id, user_id)
    )
  `;
	await sql`
    create table if not exists exam_events (
      id text primary key,
      at timestamptz not null default now(),
      session_id text not null,
      actor_id text not null,
      action text not null,
      detail text not null default ''
    )
  `;
	await sql`create index if not exists exam_events_at_idx on exam_events (at desc)`;
}
function stamp(value) {
	if (value instanceof Date) return value.toISOString();
	if (typeof value === "string" && value) return value;
	return "";
}
async function findLock(userId) {
	await ensureExamSchema();
	const { getSql } = await import("./db-Z1vS0kG-.mjs").then((n) => n.t).then((n) => n.t);
	const row = (await (await getSql())`
    select s.id, s.code, s.title, s.preset, s.planned_end, s.class_name, p.state
    from exam_participants p
    join exam_sessions s on s.id = p.session_id
    where p.user_id = ${userId} and s.status = 'active'
    limit 1
  `)[0];
	if (!row) return null;
	const preset = row.preset === "grafisch" ? "grafisch" : "wetenschappelijk";
	return {
		sessionId: row.id,
		code: row.code,
		title: row.title,
		preset,
		plannedEnd: stamp(row.planned_end),
		className: row.class_name,
		state: row.state
	};
}
/** Blokkeert elke gewone serverfunctie zolang deze leerling in een toets zit. */
async function assertExamAccess(userId) {
	if (examLaneOpen()) return;
	if (await findLock(userId)) throw new ExamLockedError();
}
//#endregion
export { assertExamAccess, ensureExamSchema, findLock };

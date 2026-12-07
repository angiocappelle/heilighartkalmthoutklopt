import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { d as mailOwners, p as ownerSets } from "./api-DJ9vvfqx.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/notices-CZn7MMWO.js
var getNotices_createServerFn_handler = createServerRpc({
	id: "f0dc8253293858b6556fe7369a41cadcb9a5e65809f2826534c47d45c69d7765",
	name: "getNotices",
	filename: "src/features/platform/notices.ts"
}, (opts) => getNotices.__executeServer(opts));
var getNotices = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getNotices_createServerFn_handler, async ({ context }) => {
	const { ensureSchoolSchema } = await import("./schema-BQiqpyFS.mjs").then((n) => n.n).then((n) => n.n);
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const prefs = await sql`
      select notify_mail, notify_planner, notify_grades from user_settings where user_id = ${context.userId}
    `;
	const mailOn = prefs[0]?.notify_mail !== false;
	const plannerOn = prefs[0]?.notify_planner !== false;
	const gradesOn = prefs[0]?.notify_grades !== false;
	const items = [];
	if (mailOn) {
		const owners = await mailOwners(sql, context.userId);
		const rows = await sql`
        select m.id, m.subject, m.sender_name
        from mailbox b
        join messages m on m.id = b.message_id
        where b.folder = 'inbox' and b.read_at is null
          and owner_in(b.owner_kind, b.owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
        order by m.created_at desc
        limit 8
      `;
		for (const row of rows) items.push({
			id: `mail-${row.id}`,
			title: row.subject || "(geen onderwerp)",
			detail: row.sender_name,
			href: "/berichten"
		});
	}
	if (plannerOn) try {
		const rows = await sql`
        select p.id, p.title, p.kind, coalesce(p.occurs_on, p.due_on) as day
        from planner_items p
        where p.kind in ('task', 'test')
          and coalesce(p.occurs_on, p.due_on) >= current_date
          and coalesce(p.occurs_on, p.due_on) < current_date + interval '8 days'
          and (
            p.class_id in (select class_id from students where user_id = ${context.userId} and class_id is not null)
            or p.class_id in (
              select s.class_id from guardians g
              join students s on s.id = g.student_id
              where g.user_id = ${context.userId} and s.class_id is not null
            )
            or p.class_id in (
              select tsc.class_id
              from teachers t
              join teacher_subjects ts on ts.teacher_id = t.id
              join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
              where t.user_id = ${context.userId}
            )
          )
        order by coalesce(p.occurs_on, p.due_on)
        limit 5
      `;
		for (const row of rows) {
			const day = row.day instanceof Date ? row.day.toISOString().slice(0, 10) : String(row.day ?? "").slice(0, 10);
			items.push({
				id: `plan-${row.id}`,
				title: `${row.kind === "test" ? "Toets" : "Taak"}: ${row.title}`,
				detail: day || "Binnenkort",
				href: "/planner"
			});
		}
	} catch {}
	if (gradesOn) try {
		const rows = await sql`
        select e.id, sub.name as subject, e.score, a.max_score, e.status, e.letter, s.first_name
        from score_entries e
        join assessments a on a.id = e.assessment_id
        join subjects sub on sub.id = a.subject_id
        join students s on s.id = e.student_id
        where (e.score is not null or coalesce(e.letter, '') <> '' or coalesce(e.status, '') <> '')
          and a.assessed_on >= current_date - 21
          and (a.visible_on is null or a.visible_on <= current_date)
          and not exists (select 1 from school_flags f where f.id = 'school' and f.hide_scores)
          and (
            s.user_id = ${context.userId}
            or exists (select 1 from guardians g where g.student_id = s.id and g.user_id = ${context.userId})
          )
        order by a.assessed_on desc
        limit 5
      `;
		for (const row of rows) {
			const label = row.status ? row.status : row.letter ? row.letter : `${row.score}/${row.max_score}`;
			items.push({
				id: `punt-${row.id}`,
				title: `${row.subject}: ${label}`,
				detail: row.first_name,
				href: "/punten"
			});
		}
	} catch {}
	try {
		const meetings = await sql`
        select b.id, b.starts_at, coalesce(b.parent_name, '') as parent_name,
          t.first_name || ' ' || t.last_name as teacher,
          s.first_name as child
        from contact_bookings b
        join contact_evenings e on e.id = b.evening_id
        join teachers t on t.id = b.teacher_id
        join students s on s.id = b.student_id
        where (e.occurs_on::timestamp + cast(b.starts_at as time)) > (now() at time zone 'Europe/Brussels')
          and (e.occurs_on::timestamp + cast(b.starts_at as time)) <= (now() at time zone 'Europe/Brussels') + interval '24 hours'
          and (b.guardian_user_id = ${context.userId} or t.user_id = ${context.userId})
      `;
		for (const row of meetings) items.push({
			id: `contact-${row.id}`,
			title: `Oudercontact om ${row.starts_at}`,
			detail: row.parent_name ? `${row.parent_name} · ${row.child} bij ${row.teacher}` : `${row.child} bij ${row.teacher}`,
			href: "/oudercontact"
		});
	} catch {}
	return items;
});
//#endregion
export { getNotices_createServerFn_handler };

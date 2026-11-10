import { n as createServerFn } from "./ssr.mjs";
import { t as ensureSchoolSchema } from "./schema-D-ykyXyG.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-CJml9K_R.js
function num(value) {
	return typeof value === "number" ? value : Number(value);
}
function brusselsToday(now = /* @__PURE__ */ new Date()) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Europe/Brussels",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(now);
}
var getStartDashboard_createServerFn_handler = createServerRpc({
	id: "39054c11305478f87a819d7c9f08cfb3cfe0c6a7d35d830f10c1aa1988abd5f9",
	name: "getStartDashboard",
	filename: "src/features/start/api.ts"
}, (opts) => getStartDashboard.__executeServer(opts));
var getStartDashboard = createServerFn({ method: "GET" }).handler(getStartDashboard_createServerFn_handler, async () => {
	try {
		const { getSessionUser } = await import("./verify.server-BzTApqCc.mjs");
		const { findLock } = await import("./guard.server-xBkeRHNK.mjs");
		const user = await getSessionUser();
		if (user && await findLock(user.id)) return {
			today: brusselsToday(),
			courses: [],
			links: [],
			notices: [],
			duties: [],
			weeks: []
		};
	} catch {}
	await ensureSchoolSchema();
	const { getSql } = await import("./db-FdyHKmFz.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const [courseRows, linkRows, noticeRows, actionRows, dutyRows, weekRows] = await Promise.all([
		sql`
      select s.id,
             s.name,
             coalesce((
               select string_agg(distinct c.name, ', ')
               from teacher_subjects ts
               join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
               join school_classes c on c.id = tsc.class_id
               where ts.subject_id = s.id
             ), '') as group_label
      from subjects s
      where exists (select 1 from teacher_subjects ts where ts.subject_id = s.id)
      order by s.name
    `,
		sql`
      select id, label, url, placement, show_in_menu, sort_order
      from external_links
      order by sort_order, label
    `,
		sql`
      select id, region, layout, title, body, image, sort_order from notices order by sort_order, title
    `,
		sql`
      select id, notice_id, label, kind, link_placement, sort_order from notice_actions order by sort_order, label
    `,
		sql`
      select position, heading, detail from duty_columns order by position
    `,
		sql`
      select week_index, day_index, day_label, body from week_cells order by week_index, day_index
    `
	]);
	const actions = actionRows.map((row) => ({
		id: row.id,
		noticeId: row.notice_id,
		label: row.label,
		kind: row.kind === "icon" ? "icon" : "link",
		linkPlacement: row.link_placement,
		sortOrder: num(row.sort_order)
	}));
	const notices = noticeRows.map((row) => ({
		id: row.id,
		region: row.region,
		layout: row.layout,
		title: row.title,
		body: row.body,
		image: row.image ?? "",
		sortOrder: num(row.sort_order),
		actions: actions.filter((action) => action.noticeId === row.id)
	}));
	const courses = courseRows.map((row, index) => ({
		id: row.id,
		name: row.name,
		groupLabel: row.group_label,
		sortOrder: index
	}));
	const links = linkRows.map((row) => ({
		id: row.id,
		label: row.label,
		url: row.url,
		placement: row.placement,
		showInMenu: Boolean(row.show_in_menu),
		sortOrder: num(row.sort_order)
	}));
	const duties = dutyRows.map((row) => ({
		position: num(row.position),
		heading: row.heading,
		detail: row.detail
	}));
	const weeks = weekRows.map((row) => ({
		weekIndex: num(row.week_index),
		dayIndex: num(row.day_index),
		dayLabel: row.day_label,
		body: row.body
	}));
	return {
		today: brusselsToday(),
		courses,
		links,
		notices,
		duties,
		weeks
	};
});
//#endregion
export { getStartDashboard_createServerFn_handler };

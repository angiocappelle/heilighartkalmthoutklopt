import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-3qKb-xG7.mjs";
import { requireAdmin } from "./access-Bl6pzSgv.mjs";
import { n as parentFamily, r as readLens, t as childrenOfUser } from "./lens-C9vCe8Yd.mjs";
import { t as ensureSchoolSchema } from "./schema-DIsejRZo.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { c as ruleFrom, s as reportFigure, u as subjectResult } from "./calc-BZNqgwMK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-5uGYmYMl.js
var fallbackLayout = {
	schoolYear: "2026 – 2027",
	title: "Voortgangsrapport: Dagelijks werk 1",
	footerLeft: "IHH, Kapellensteenweg 190, 2920 Kalmthout | hhartkalmthout.be",
	footerRight: "Vzw KOBA Noorderkempen | Nooittrust 4, 2390 Malle",
	failBelow: 50,
	showHours: true,
	asPercent: true,
	councilLabel: "Klassenraad commentaar:",
	tutorLabel: "Handtekening klassenleraar",
	parentLabel: "Handtekening ouders",
	preset: "classic",
	blocks: "header,vakken,totaal,noot,klassenraad,handtekeningen,voet",
	logo: ""
};
function logoOf(value) {
	if (typeof value !== "string" || value === "") return "";
	if (!value.startsWith("data:image/") || value.length > 5e5) throw new Error("Het logo moet een kleine afbeelding zijn.");
	return value;
}
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").replace(/\r/g, "").slice(0, max).trim();
}
var blockIds = [
	"header",
	"vakken",
	"totaal",
	"noot",
	"klassenraad",
	"handtekeningen",
	"voet"
];
function blocksOf(value) {
	const kept = (typeof value === "string" ? value.split(",").map((item) => item.trim()) : []).filter((item) => blockIds.includes(item));
	for (const id of ["vakken", "totaal"]) if (!kept.includes(id)) kept.push(id);
	return kept.join(",");
}
function num(value) {
	const parsed = typeof value === "number" ? value : Number(value ?? NaN);
	return Number.isFinite(parsed) ? parsed : 0;
}
async function readViewer(sql, userId, childId = "") {
	const lens = await readLens(sql, userId);
	if (lens?.kind === "student") {
		const rows = await sql`select class_id from students where id = ${lens.personId} limit 1`;
		return {
			role: "student",
			isAdmin: false,
			teacherId: null,
			studentId: lens.personId,
			classId: rows[0]?.class_id ?? null,
			childId: null,
			childClassId: null
		};
	}
	if (lens?.kind === "teacher") return {
		role: "teacher",
		isAdmin: false,
		teacherId: lens.personId,
		studentId: null,
		classId: null,
		childId: null,
		childClassId: null
	};
	if (lens?.kind === "parent") {
		const kids = await parentFamily(sql, lens);
		const picked = kids.find((kid) => kid.id === childId) ?? kids.find((kid) => kid.id === lens.studentId) ?? kids[0];
		return {
			role: "parent",
			isAdmin: false,
			teacherId: null,
			studentId: null,
			classId: null,
			childId: picked?.id ?? null,
			childClassId: picked?.class_id ?? null
		};
	}
	const admin = await sql`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
	const teachers = await sql`select id from teachers where user_id = ${userId} limit 1`;
	const students = await sql`select id, class_id from students where user_id = ${userId} limit 1`;
	const kids = await childrenOfUser(sql, userId);
	const picked = kids.find((kid) => kid.id === childId) ?? kids[0];
	const isAdmin = Boolean(admin[0]);
	const teacherId = teachers[0]?.id ?? null;
	if (isAdmin) return {
		role: "admin",
		isAdmin: true,
		teacherId,
		studentId: null,
		classId: null,
		childId: null,
		childClassId: null
	};
	if (teacherId) return {
		role: "teacher",
		isAdmin: false,
		teacherId,
		studentId: null,
		classId: null,
		childId: null,
		childClassId: null
	};
	if (students[0]) return {
		role: "student",
		isAdmin: false,
		teacherId: null,
		studentId: students[0].id,
		classId: students[0].class_id,
		childId: null,
		childClassId: null
	};
	if (picked) return {
		role: "parent",
		isAdmin: false,
		teacherId: null,
		studentId: null,
		classId: null,
		childId: picked.id,
		childClassId: picked.class_id
	};
	return {
		role: "member",
		isAdmin: false,
		teacherId: null,
		studentId: null,
		classId: null,
		childId: null,
		childClassId: null
	};
}
async function layoutOf(sql) {
	const row = (await sql`select school_year, title, footer_left, footer_right, fail_below, show_hours, as_percent, council_label, tutor_label, parent_label, preset, blocks, logo from report_layout where id = 'school'`)[0];
	if (!row) return fallbackLayout;
	return {
		schoolYear: row.school_year || fallbackLayout.schoolYear,
		title: row.title || fallbackLayout.title,
		footerLeft: row.footer_left || fallbackLayout.footerLeft,
		footerRight: row.footer_right || fallbackLayout.footerRight,
		failBelow: row.fail_below || 50,
		showHours: row.show_hours,
		asPercent: row.as_percent,
		councilLabel: row.council_label || fallbackLayout.councilLabel,
		tutorLabel: row.tutor_label || fallbackLayout.tutorLabel,
		parentLabel: row.parent_label || fallbackLayout.parentLabel,
		preset: row.preset === "compact" ? "compact" : "classic",
		blocks: row.blocks || fallbackLayout.blocks,
		logo: typeof row.logo === "string" && row.logo.startsWith("data:image/") ? row.logo : ""
	};
}
async function classRows(sql) {
	const classes = await sql`select id, name, grade from school_classes where closed_on = '' order by name`;
	const tutors = await sql`
    select t.class_id, t.slot, t.teacher_id, p.first_name, p.last_name
    from class_tutors t join teachers p on p.id = t.teacher_id
    order by t.slot
  `;
	return classes.map((item) => {
		const mine = tutors.filter((tutor) => tutor.class_id === item.id);
		const first = mine.find((tutor) => tutor.slot === 1);
		const second = mine.find((tutor) => tutor.slot === 2);
		const names = [first, second].filter(Boolean).map((tutor) => `${tutor.last_name} ${tutor.first_name[0] ?? ""}.`);
		return {
			id: item.id,
			name: item.name,
			grade: item.grade,
			tutorIds: [first?.teacher_id ?? "", second?.teacher_id ?? ""],
			tutorNames: names.join(" / ")
		};
	});
}
async function taughtClassIds(sql, teacherId) {
	const rows = await sql`
    select distinct class_id from (
      select class_id from schedule_slots where teacher_id = ${teacherId}
      union
      select c.class_id from teacher_subject_classes c
      join teacher_subjects s on s.id = c.teacher_subject_id
      where s.teacher_id = ${teacherId}
      union
      select class_id from class_tutors where teacher_id = ${teacherId}
    ) as taught
  `;
	return new Set(rows.map((row) => row.class_id));
}
async function subjectsOf(sql, classId, periodId, teacherId, isAdmin) {
	const rows = await sql`
    select sub.id, sub.name, coalesce(h.hours, 0) as hours
    from subjects sub
    left join (
      select subject_id, count(*) as hours from schedule_slots where class_id = ${classId} group by subject_id
    ) h on h.subject_id = sub.id
    where sub.id in (
      select subject_id from schedule_slots where class_id = ${classId}
      union
      select subject_id from assessments where class_id = ${classId} and period_id = ${periodId}
      union
      select s.subject_id from teacher_subject_classes c
      join teacher_subjects s on s.id = c.teacher_subject_id
      where c.class_id = ${classId}
    )
    order by sub.name
  `;
	const editable = /* @__PURE__ */ new Set();
	if (isAdmin) for (const row of rows) editable.add(row.id);
	else if (teacherId) {
		const mine = await sql`
      select distinct subject_id from (
        select subject_id from schedule_slots where class_id = ${classId} and teacher_id = ${teacherId}
        union
        select s.subject_id from teacher_subject_classes c
        join teacher_subjects s on s.id = c.teacher_subject_id
        where c.class_id = ${classId} and s.teacher_id = ${teacherId}
      ) as mine
    `;
		for (const row of mine) editable.add(row.subject_id);
	}
	return rows.map((row) => ({
		id: row.id,
		name: row.name,
		hours: num(row.hours),
		canEdit: editable.has(row.id)
	}));
}
function shownScore(items, ruleRow, asPercent) {
	const rule = ruleFrom(ruleRow);
	return reportFigure(subjectResult(items, rule), rule, asPercent);
}
async function studentsOf(sql, classId, periodId, subjects, asPercent, onlyStudent, revealCouncil) {
	const people = await sql`
    select s.id, s.first_name, s.last_name, c.name as class_name, r.conduct
    from students s
    join school_classes c on c.id = s.class_id
    left join report_cards r on r.student_id = s.id and r.period_id = ${periodId}
    where s.class_id = ${classId} and (${onlyStudent}::text is null or s.id = ${onlyStudent})
    order by s.last_name, s.first_name
  `;
	const marks = await sql`
    select a.subject_id, e.student_id, a.kind, e.score, a.max_score, a.weight, e.status, e.letter,
           r.dw_share, r.no_exam, r.report_base, r.round_mode, r.round_to
    from assessments a
    left join score_entries e on e.assessment_id = a.id
    left join score_rules r on r.subject_id = a.subject_id
    where a.class_id = ${classId} and a.period_id = ${periodId}
  `;
	const comments = await sql`
    select m.student_id, m.subject_id, m.body
    from subject_comments m
    join students s on s.id = m.student_id
    where m.period_id = ${periodId} and s.class_id = ${classId}
  `;
	const commentOf = new Map(comments.map((row) => [`${row.student_id}|${row.subject_id}`, row.body]));
	return people.map((person) => ({
		id: person.id,
		name: `${person.first_name} ${person.last_name}`,
		classId,
		className: person.class_name,
		council: revealCouncil ? person.conduct ?? "" : "",
		scores: subjects.map((subject) => {
			const mine = marks.filter((mark) => mark.subject_id === subject.id && mark.student_id === person.id);
			const sample = marks.find((mark) => mark.subject_id === subject.id);
			const items = mine.map((mark) => ({
				kind: mark.kind,
				score: mark.score === null || mark.score === void 0 ? null : num(mark.score),
				max: num(mark.max_score),
				weight: num(mark.weight),
				status: mark.status ?? "",
				letter: mark.letter ?? ""
			}));
			return {
				subjectId: subject.id,
				value: shownScore(items, sample?.dw_share === null || sample?.dw_share === void 0 ? null : sample, asPercent),
				comment: commentOf.get(`${person.id}|${subject.id}`) ?? ""
			};
		})
	}));
}
var getReportHome_createServerFn_handler = createServerRpc({
	id: "f95742cd24922235e8792e1c1e211d948b14603a6baf96a9c5bb71881006c2d1",
	name: "getReportHome",
	filename: "src/features/reports/api.ts"
}, (opts) => getReportHome.__executeServer(opts));
var getReportHome = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input?.periodId === "string" ? input.periodId : "",
	classId: typeof input?.classId === "string" ? input.classId : "",
	childId: typeof input?.childId === "string" ? input.childId : ""
})).handler(getReportHome_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId, data.childId);
	const layout = await layoutOf(sql);
	const periods = await sql`select id, name, published from evaluation_periods order by starts_on`;
	const period = periods.find((item) => item.id === data.periodId) ?? periods[periods.length - 1];
	const allClasses = await classRows(sql);
	const allowed = viewer.isAdmin ? new Set(allClasses.map((item) => item.id)) : viewer.teacherId ? await taughtClassIds(sql, viewer.teacherId) : new Set([viewer.classId, viewer.childClassId].filter((id) => Boolean(id)));
	const classes = allClasses.filter((item) => allowed.has(item.id));
	const teachers = viewer.isAdmin ? (await sql`select id, first_name, last_name from teachers order by last_name, first_name`).map((row) => ({
		id: row.id,
		name: `${row.first_name} ${row.last_name}`
	})) : [];
	const focusId = viewer.studentId ?? viewer.childId;
	const classId = classes.some((item) => item.id === data.classId) ? data.classId : viewer.classId && classes.some((item) => item.id === viewer.classId) ? viewer.classId : viewer.childClassId && classes.some((item) => item.id === viewer.childClassId) ? viewer.childClassId : classes[0]?.id ?? "";
	const locked = (viewer.role === "student" || viewer.role === "parent") && !period?.published;
	const tutor = classes.find((item) => item.id === classId);
	const canCouncil = viewer.isAdmin || Boolean(viewer.teacherId && tutor?.tutorIds.includes(viewer.teacherId));
	const reveal = canCouncil || viewer.role === "student" || viewer.role === "parent";
	const subjects = period && classId && !locked ? await subjectsOf(sql, classId, period.id, viewer.teacherId, viewer.isAdmin) : [];
	const students = period && classId && !locked ? await studentsOf(sql, classId, period.id, subjects, layout.asPercent, focusId, reveal) : [];
	return {
		role: viewer.role,
		layout,
		periods,
		periodId: period?.id ?? "",
		published: period?.published ?? false,
		classes,
		teachers,
		classId,
		subjects,
		students,
		canCouncil,
		locked
	};
});
var getReportPrint_createServerFn_handler = createServerRpc({
	id: "79fc62bf9ba2d22e99812425bffbbe7ba257c6d95e6fff32cf3b9f4557a727a2",
	name: "getReportPrint",
	filename: "src/features/reports/api.ts"
}, (opts) => getReportPrint.__executeServer(opts));
var getReportPrint = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input?.periodId === "string" ? input.periodId : "",
	classIds: typeof input?.classIds === "string" ? input.classIds.split(",").map((id) => id.trim()).filter(Boolean).slice(0, 40) : []
})).handler(getReportPrint_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const home = await layoutOf(sql);
	const periods = await sql`select id, name, published from evaluation_periods order by starts_on`;
	const period = periods.find((item) => item.id === data.periodId) ?? periods[periods.length - 1];
	if (!period) return {
		layout: home,
		periodName: "",
		sheets: []
	};
	if ((viewer.role === "student" || viewer.role === "parent") && !period.published) return {
		layout: home,
		periodName: period.name,
		sheets: []
	};
	const allowed = viewer.isAdmin ? null : viewer.teacherId ? await taughtClassIds(sql, viewer.teacherId) : new Set([viewer.classId, viewer.childClassId].filter((id) => Boolean(id)));
	const classIds = (data.classIds.length > 0 ? data.classIds : [...allowed ?? []]).filter((id) => !allowed || allowed.has(id));
	const classes = await classRows(sql);
	const only = viewer.studentId ?? viewer.childId;
	const sheets = [];
	for (const classId of classIds) {
		const subjects = await subjectsOf(sql, classId, period.id, null, false);
		const group = classes.find((item) => item.id === classId);
		const reveal = viewer.isAdmin || viewer.role === "student" || viewer.role === "parent" || Boolean(viewer.teacherId && group?.tutorIds.includes(viewer.teacherId));
		const students = await studentsOf(sql, classId, period.id, subjects, home.asPercent, only, reveal);
		const tutors = classes.find((item) => item.id === classId)?.tutorNames ?? "";
		for (const student of students) sheets.push({
			student,
			subjects,
			tutors
		});
	}
	return {
		layout: home,
		periodName: period.name,
		sheets
	};
});
var saveReportLayout_createServerFn_handler = createServerRpc({
	id: "5bb03477c4bd032180f73921ed71b26ed72250eb53b1cee9e047bbc803a29f17",
	name: "saveReportLayout",
	filename: "src/features/reports/api.ts"
}, (opts) => saveReportLayout.__executeServer(opts));
var saveReportLayout = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	schoolYear: plain(input.schoolYear, 40) || fallbackLayout.schoolYear,
	title: plain(input.title, 120) || fallbackLayout.title,
	footerLeft: plain(input.footerLeft, 180),
	footerRight: plain(input.footerRight, 180),
	failBelow: Math.min(100, Math.max(0, Math.round(Number(input.failBelow) || 50))),
	showHours: Boolean(input.showHours),
	asPercent: Boolean(input.asPercent),
	councilLabel: plain(input.councilLabel, 80) || fallbackLayout.councilLabel,
	tutorLabel: plain(input.tutorLabel, 80) || fallbackLayout.tutorLabel,
	parentLabel: plain(input.parentLabel, 80) || fallbackLayout.parentLabel,
	preset: input.preset === "compact" ? "compact" : "classic",
	blocks: blocksOf(input.blocks),
	logo: logoOf(input.logo)
})).handler(saveReportLayout_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	await (await requireAdmin(context.userId))`
      insert into report_layout (id, school_year, title, footer_left, footer_right, fail_below, show_hours, as_percent, council_label, tutor_label, parent_label, preset, blocks, logo)
      values ('school', ${data.schoolYear}, ${data.title}, ${data.footerLeft}, ${data.footerRight}, ${data.failBelow}, ${data.showHours}, ${data.asPercent}, ${data.councilLabel}, ${data.tutorLabel}, ${data.parentLabel}, ${data.preset}, ${data.blocks}, ${data.logo})
      on conflict (id) do update set
        school_year = excluded.school_year,
        title = excluded.title,
        footer_left = excluded.footer_left,
        footer_right = excluded.footer_right,
        fail_below = excluded.fail_below,
        show_hours = excluded.show_hours,
        as_percent = excluded.as_percent,
        council_label = excluded.council_label,
        tutor_label = excluded.tutor_label,
        parent_label = excluded.parent_label,
        preset = excluded.preset,
        blocks = excluded.blocks,
        logo = excluded.logo
    `;
});
var saveClassDesk_createServerFn_handler = createServerRpc({
	id: "f00c790f35dc9196a08f9a70c37801c94b005ae29f700ec20c608064c1b9a6e8",
	name: "saveClassDesk",
	filename: "src/features/reports/api.ts"
}, (opts) => saveClassDesk.__executeServer(opts));
var saveClassDesk = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: typeof input.classId === "string" ? input.classId : "",
	grade: plain(input.grade, 20),
	tutorA: typeof input.tutorA === "string" ? input.tutorA : "",
	tutorB: typeof input.tutorB === "string" ? input.tutorB : ""
})).handler(saveClassDesk_createServerFn_handler, async ({ context, data }) => {
	if (!data.classId) throw new Error("Klas ontbreekt.");
	if (data.tutorA && data.tutorA === data.tutorB) throw new Error("Kies twee verschillende titularissen.");
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	await sql`update school_classes set grade = ${data.grade} where id = ${data.classId}`;
	await sql`delete from class_tutors where class_id = ${data.classId}`;
	for (const [slot, teacherId] of [[1, data.tutorA], [2, data.tutorB]]) {
		if (!teacherId) continue;
		if (!(await sql`select id from teachers where id = ${teacherId} limit 1`)[0]) continue;
		await sql`insert into class_tutors (class_id, slot, teacher_id) values (${data.classId}, ${slot}, ${teacherId})`;
	}
});
async function mayComment(sql, userId, classId, subjectId) {
	const viewer = await readViewer(sql, userId);
	if (viewer.isAdmin) return sql;
	if (!viewer.teacherId) throw new Error("Enkel de leerkracht van dit vak schrijft dit commentaar.");
	if (!(await sql`
    select subject_id from schedule_slots where class_id = ${classId} and teacher_id = ${viewer.teacherId} and subject_id = ${subjectId}
    union
    select s.subject_id from teacher_subject_classes c
    join teacher_subjects s on s.id = c.teacher_subject_id
    where c.class_id = ${classId} and s.teacher_id = ${viewer.teacherId} and s.subject_id = ${subjectId}
    limit 1
  `)[0]) throw new Error("Enkel de leerkracht van dit vak schrijft dit commentaar.");
	return sql;
}
var saveSubjectComment_createServerFn_handler = createServerRpc({
	id: "b070482e9ac59019226a94cae5b90e00a4738c505f38d88628e57d2a011db7b0",
	name: "saveSubjectComment",
	filename: "src/features/reports/api.ts"
}, (opts) => saveSubjectComment.__executeServer(opts));
var saveSubjectComment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	classId: typeof input.classId === "string" ? input.classId : "",
	subjectId: typeof input.subjectId === "string" ? input.subjectId : "",
	studentId: typeof input.studentId === "string" ? input.studentId : "",
	body: plain(input.body, 800)
})).handler(saveSubjectComment_createServerFn_handler, async ({ context, data }) => {
	if (!data.periodId || !data.classId || !data.subjectId || !data.studentId) throw new Error("Commentaar is onvolledig.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await mayComment(sql, context.userId, data.classId, data.subjectId);
	if (!(await sql`select id from students where id = ${data.studentId} and class_id = ${data.classId} limit 1`)[0]) throw new Error("Deze leerling zit niet in die klas.");
	await sql`
      insert into subject_comments (period_id, student_id, subject_id, body)
      values (${data.periodId}, ${data.studentId}, ${data.subjectId}, ${data.body})
      on conflict (period_id, student_id, subject_id) do update set body = excluded.body
    `;
});
var saveClassComment_createServerFn_handler = createServerRpc({
	id: "7dfe5e59ad06098abc0cdc58aef180fac03d3e1b2548435822a3227982da8cda",
	name: "saveClassComment",
	filename: "src/features/reports/api.ts"
}, (opts) => saveClassComment.__executeServer(opts));
var saveClassComment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	classId: typeof input.classId === "string" ? input.classId : "",
	subjectId: typeof input.subjectId === "string" ? input.subjectId : "",
	body: plain(input.body, 800)
})).handler(saveClassComment_createServerFn_handler, async ({ context, data }) => {
	if (!data.periodId || !data.classId || !data.subjectId) throw new Error("Vak ontbreekt.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await mayComment(sql, context.userId, data.classId, data.subjectId);
	const pupils = await sql`select id from students where class_id = ${data.classId}`;
	for (const pupil of pupils) await sql`
        insert into subject_comments (period_id, student_id, subject_id, body)
        values (${data.periodId}, ${pupil.id}, ${data.subjectId}, ${data.body})
        on conflict (period_id, student_id, subject_id) do update set body = excluded.body
      `;
});
var saveCouncilComment_createServerFn_handler = createServerRpc({
	id: "882a2859953c84a977a21c61b46ce64d819d4931cc3799a623695395e1d29f01",
	name: "saveCouncilComment",
	filename: "src/features/reports/api.ts"
}, (opts) => saveCouncilComment.__executeServer(opts));
var saveCouncilComment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	classId: typeof input.classId === "string" ? input.classId : "",
	studentId: typeof input.studentId === "string" ? input.studentId : "",
	body: plain(input.body, 1200)
})).handler(saveCouncilComment_createServerFn_handler, async ({ context, data }) => {
	if (!data.periodId || !data.studentId || !data.classId) throw new Error("Commentaar is onvolledig.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const tutor = await sql`select teacher_id from class_tutors where class_id = ${data.classId} and teacher_id = ${viewer.teacherId ?? ""} limit 1`;
	if (!viewer.isAdmin && !tutor[0]) throw new Error("Enkel een titularis van deze klas schrijft de klassenraad.");
	if (!(await sql`select id from students where id = ${data.studentId} and class_id = ${data.classId} limit 1`)[0]) throw new Error("Deze leerling zit niet in die klas.");
	await sql`
      insert into report_cards (period_id, student_id, conduct)
      values (${data.periodId}, ${data.studentId}, ${data.body})
      on conflict (period_id, student_id) do update set conduct = excluded.conduct
    `;
});
var prepareReports_createServerFn_handler = createServerRpc({
	id: "5b2240eaded7db8761c5665d24d168fda03c69d767cce932a544bdabe6d8cbe8",
	name: "prepareReports",
	filename: "src/features/reports/api.ts"
}, (opts) => prepareReports.__executeServer(opts));
var prepareReports = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	classIds: Array.isArray(input.classIds) ? input.classIds.filter((id) => typeof id === "string").slice(0, 40) : []
})).handler(prepareReports_createServerFn_handler, async ({ context, data }) => {
	if (!data.periodId || data.classIds.length === 0) throw new Error("Kies een periode en minstens één klas.");
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	let students = 0;
	let comments = 0;
	for (const classId of data.classIds) {
		const pupils = await sql`select id from students where class_id = ${classId}`;
		const subjects = await subjectsOf(sql, classId, data.periodId, null, true);
		for (const pupil of pupils) {
			await sql`
          insert into report_cards (period_id, student_id, conduct)
          values (${data.periodId}, ${pupil.id}, '')
          on conflict (period_id, student_id) do nothing
        `;
			students += 1;
			for (const subject of subjects) {
				await sql`
            insert into subject_comments (period_id, student_id, subject_id, body)
            values (${data.periodId}, ${pupil.id}, ${subject.id}, '')
            on conflict (period_id, student_id, subject_id) do nothing
          `;
				comments += 1;
			}
		}
	}
	return {
		students,
		comments
	};
});
var listReportPhrases_createServerFn_handler = createServerRpc({
	id: "bf25fd79e8ef44d8abbe022ec1603e40983cfceeb7677883d32ab8093381a7c2",
	name: "listReportPhrases",
	filename: "src/features/reports/api.ts"
}, (opts) => listReportPhrases.__executeServer(opts));
var listReportPhrases = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listReportPhrases_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	return (await (await getSql())`
      select id, body, shared, owner_id from report_phrases
      where owner_id = ${context.userId} or shared = true
      order by shared desc, body
      limit 80
    `).map((row) => ({
		id: row.id,
		body: row.body,
		shared: row.shared,
		mine: row.owner_id === context.userId
	}));
});
var saveReportPhrase_createServerFn_handler = createServerRpc({
	id: "192182b0fc14e61da2ff30da70ce922078bd1c4fda1c491463b8703d885e416a",
	name: "saveReportPhrase",
	filename: "src/features/reports/api.ts"
}, (opts) => saveReportPhrase.__executeServer(opts));
var saveReportPhrase = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const body = plain(input.body, 400);
	if (body.length < 2) throw new Error("De zin is te kort.");
	return {
		body,
		shared: Boolean(input.shared)
	};
}).handler(saveReportPhrase_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const admin = await sql`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
	const shared = data.shared && Boolean(admin[0]);
	await sql`insert into report_phrases (id, owner_id, body, shared) values (${crypto.randomUUID()}, ${context.userId}, ${data.body}, ${shared})`;
});
var deleteReportPhrase_createServerFn_handler = createServerRpc({
	id: "e6573679cd37222488018e10a59b9912a9027ab5650434c7f50878bd0657b424",
	name: "deleteReportPhrase",
	filename: "src/features/reports/api.ts"
}, (opts) => deleteReportPhrase.__executeServer(opts));
var deleteReportPhrase = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Zin ontbreekt.");
	return id;
}).handler(deleteReportPhrase_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if ((await sql`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`)[0]) await sql`delete from report_phrases where id = ${data}`;
	else await sql`delete from report_phrases where id = ${data} and owner_id = ${context.userId}`;
});
function suggestAttest(fails, counted) {
	if (counted === 0 || fails === 0) return "A";
	if (fails <= 2) return "B";
	return "C";
}
function attestOf(value) {
	return value === "A" || value === "B" || value === "C" ? value : "";
}
var getDeliberation_createServerFn_handler = createServerRpc({
	id: "2916572314944381032f4327bc5ce080ac4fb638b00aa22638c564f3e244c2a9",
	name: "getDeliberation",
	filename: "src/features/reports/api.ts"
}, (opts) => getDeliberation.__executeServer(opts));
var getDeliberation = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input?.periodId === "string" ? input.periodId : "",
	classId: typeof input?.classId === "string" ? input.classId : ""
})).handler(getDeliberation_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const layout = await layoutOf(sql);
	const periods = await sql`select id, name, published from evaluation_periods order by starts_on`;
	const period = periods.find((item) => item.id === data.periodId) ?? periods[periods.length - 1];
	const empty = {
		visible: false,
		canEdit: false,
		periodId: period?.id ?? "",
		periodName: period?.name ?? "",
		classId: "",
		className: "",
		failBelow: layout.failBelow,
		rows: []
	};
	if (!period) return empty;
	if ((viewer.role === "student" || viewer.role === "parent") && !period.published) return {
		...empty,
		periodId: period.id,
		periodName: period.name
	};
	const classes = await classRows(sql);
	const allowed = viewer.isAdmin ? new Set(classes.map((item) => item.id)) : viewer.teacherId ? await taughtClassIds(sql, viewer.teacherId) : new Set([viewer.classId, viewer.childClassId].filter((id) => Boolean(id)));
	const classId = allowed.has(data.classId) ? data.classId : [...allowed][0] ?? "";
	const klass = classes.find((item) => item.id === classId);
	if (!klass) return {
		...empty,
		periodId: period.id,
		periodName: period.name
	};
	const canEdit = viewer.isAdmin || Boolean(viewer.teacherId && klass.tutorIds.includes(viewer.teacherId));
	const focus = viewer.studentId ?? viewer.childId;
	const subjects = await subjectsOf(sql, classId, period.id, viewer.teacherId, viewer.isAdmin);
	const students = await studentsOf(sql, classId, period.id, subjects, layout.asPercent, focus, true);
	const saved = await sql`
      select student_id, attest, clause, warning, holiday_task from deliberations where period_id = ${period.id}
    `;
	const decision = new Map(saved.map((row) => [row.student_id, row]));
	const rows = students.map((student) => {
		const marks = student.scores.map((score) => {
			const subject = subjects.find((item) => item.id === score.subjectId);
			const fail = score.value !== null && score.value < layout.failBelow;
			return {
				name: subject?.name ?? "Vak",
				value: score.value,
				fail
			};
		});
		const counted = marks.filter((mark) => mark.value !== null);
		const fails = counted.filter((mark) => mark.fail).length;
		const average = counted.length ? Math.round(counted.reduce((sum, mark) => sum + (mark.value ?? 0), 0) / counted.length * 10) / 10 : null;
		const row = decision.get(student.id);
		return {
			studentId: student.id,
			name: student.name,
			average,
			fails,
			suggestion: suggestAttest(fails, counted.length),
			attest: attestOf(row?.attest),
			clause: row?.clause ?? "",
			warning: row?.warning ?? "",
			holidayTask: row?.holiday_task ?? "",
			marks
		};
	});
	return {
		visible: true,
		canEdit,
		periodId: period.id,
		periodName: period.name,
		classId,
		className: klass.name,
		failBelow: layout.failBelow,
		rows
	};
});
var saveDeliberation_createServerFn_handler = createServerRpc({
	id: "5f52b518ad1d64f0a4b63093a5242b88054804bd08714a0ae7f968e7c06fdeda",
	name: "saveDeliberation",
	filename: "src/features/reports/api.ts"
}, (opts) => saveDeliberation.__executeServer(opts));
var saveDeliberation = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const rows = (Array.isArray(input.rows) ? input.rows : []).slice(0, 60).map((row) => ({
		studentId: plain(row.studentId, 80),
		attest: attestOf(row.attest),
		clause: plain(row.clause, 400),
		warning: plain(row.warning, 400),
		holidayTask: plain(row.holidayTask, 400)
	})).filter((row) => row.studentId);
	return {
		periodId: plain(input.periodId, 80),
		classId: plain(input.classId, 80),
		rows
	};
}).handler(saveDeliberation_createServerFn_handler, async ({ context, data }) => {
	if (!data.periodId || !data.classId) throw new Error("Kies een klas en een periode.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const klass = (await classRows(sql)).find((item) => item.id === data.classId);
	if (!(viewer.isAdmin || Boolean(viewer.teacherId && klass?.tutorIds.includes(viewer.teacherId)))) throw new Error("Enkel de titularis of het secretariaat beslist het attest.");
	const author = (await sql`select name from "user" where id = ${context.userId} limit 1`)[0]?.name ?? "";
	for (const row of data.rows) {
		if (!(await sql`select id from students where id = ${row.studentId} and class_id = ${data.classId} limit 1`)[0]) continue;
		await sql`
        insert into deliberations (student_id, period_id, attest, clause, warning, holiday_task, author_name, updated_at)
        values (${row.studentId}, ${data.periodId}, ${row.attest}, ${row.clause}, ${row.warning}, ${row.holidayTask}, ${author}, now())
        on conflict (student_id, period_id) do update set
          attest = excluded.attest,
          clause = excluded.clause,
          warning = excluded.warning,
          holiday_task = excluded.holiday_task,
          author_name = excluded.author_name,
          updated_at = now()
      `;
	}
});
//#endregion
export { deleteReportPhrase_createServerFn_handler, getDeliberation_createServerFn_handler, getReportHome_createServerFn_handler, getReportPrint_createServerFn_handler, listReportPhrases_createServerFn_handler, prepareReports_createServerFn_handler, saveClassComment_createServerFn_handler, saveClassDesk_createServerFn_handler, saveCouncilComment_createServerFn_handler, saveDeliberation_createServerFn_handler, saveReportLayout_createServerFn_handler, saveReportPhrase_createServerFn_handler, saveSubjectComment_createServerFn_handler };

import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-B1gsLvHQ.mjs";
import { requireAdmin } from "./access-BRndUhJF.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { t as readLens } from "./lens-BMWDZfjF.mjs";
import { t as ensureSchoolSchema } from "./schema-aqmZGLwV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-qoFI4Rjx.js
var kinds = /* @__PURE__ */ new Set([
	"permanent",
	"task",
	"test",
	"exam"
]);
function iso(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Datum is ongeldig.");
	return value;
}
function optionalIso(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}
function num(value) {
	const parsed = typeof value === "number" ? value : Number(value ?? NaN);
	return Number.isFinite(parsed) ? parsed : 0;
}
function day(value) {
	if (!value) return "";
	if (value instanceof Date) return value.toISOString().slice(0, 10);
	return String(value).slice(0, 10);
}
function todayIso() {
	return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(/* @__PURE__ */ new Date());
}
function scoreOf(value) {
	if (value === null || value === void 0 || value === "") return null;
	const parsed = typeof value === "number" ? value : Number(String(value).replace(",", "."));
	if (!Number.isFinite(parsed)) throw new Error("Geen geldig cijfer.");
	return Math.round(parsed * 10) / 10;
}
async function linkPeople(sql, userId) {
	const email = (await sql`select email from "user" where id = ${userId} limit 1`)[0]?.email?.toLowerCase() ?? "";
	if (!email) return;
	await sql`update students set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
	await sql`update teachers set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
	await sql`update guardians set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
}
async function readViewer(sql, userId) {
	await linkPeople(sql, userId);
	const admin = await sql`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
	const teachers = await sql`select id from teachers where user_id = ${userId} limit 1`;
	const students = await sql`select id, class_id from students where user_id = ${userId} limit 1`;
	const children = await sql`
    select distinct s.id, s.first_name, s.last_name, s.class_id, c.name as class_name
    from guardians g
    join students s on s.id = g.student_id
    left join school_classes c on c.id = s.class_id
    where g.user_id = ${userId}
    order by s.last_name, s.first_name
  `;
	const isAdmin = Boolean(admin[0]);
	const teacherId = teachers[0]?.id ?? null;
	const student = students[0];
	const kids = children.map((row) => ({
		id: row.id,
		name: `${row.first_name} ${row.last_name}`,
		classId: row.class_id,
		className: row.class_name
	}));
	const role = isAdmin ? "admin" : teacherId ? "teacher" : student ? "student" : kids.length ? "parent" : "member";
	const lens = await readLens(sql, userId);
	if (lens?.kind === "student") return {
		role: "student",
		isAdmin: false,
		teacherId: null,
		classId: (await sql`select class_id from students where id = ${lens.personId} limit 1`)[0]?.class_id ?? null,
		studentId: lens.personId,
		children: []
	};
	if (lens?.kind === "teacher") return {
		role: "teacher",
		isAdmin: false,
		teacherId: lens.personId,
		classId: null,
		studentId: null,
		children: []
	};
	return {
		role,
		isAdmin,
		teacherId,
		classId: student?.class_id ?? null,
		studentId: student?.id ?? null,
		children: kids
	};
}
async function coursesFor(sql, viewer) {
	return (viewer.isAdmin ? await sql`
        select distinct c.id as class_id, c.name as class_name, s.id as subject_id, s.name as subject_name
        from teacher_subject_classes tsc
        join teacher_subjects ts on ts.id = tsc.teacher_subject_id
        join school_classes c on c.id = tsc.class_id
        join subjects s on s.id = ts.subject_id
        order by c.name, s.name
      ` : viewer.teacherId ? await sql`
          select distinct c.id as class_id, c.name as class_name, s.id as subject_id, s.name as subject_name
          from teacher_subject_classes tsc
          join teacher_subjects ts on ts.id = tsc.teacher_subject_id
          join school_classes c on c.id = tsc.class_id
          join subjects s on s.id = ts.subject_id
          where ts.teacher_id = ${viewer.teacherId}
          order by c.name, s.name
        ` : []).map((row) => ({
		classId: row.class_id,
		className: row.class_name,
		subjectId: row.subject_id,
		subjectName: row.subject_name
	}));
}
async function mayEdit(sql, viewer, classId, subjectId) {
	if (viewer.isAdmin) return true;
	if (!viewer.teacherId) return false;
	const rows = await sql`
    select ts.id from teacher_subjects ts
    join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
    where ts.teacher_id = ${viewer.teacherId} and ts.subject_id = ${subjectId} and tsc.class_id = ${classId}
    limit 1
  `;
	return Boolean(rows[0]);
}
var getScoreBook_createServerFn_handler = createServerRpc({
	id: "0045f6f218c0a5c1436617dc8bce91dbc884abeaaeafe8d5d2095e94063f1828",
	name: "getScoreBook",
	filename: "src/features/scores/api.ts"
}, (opts) => getScoreBook.__executeServer(opts));
var getScoreBook = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input?.periodId === "string" ? input.periodId : "",
	classId: typeof input?.classId === "string" ? input.classId : "",
	subjectId: typeof input?.subjectId === "string" ? input.subjectId : "",
	childId: typeof input?.childId === "string" ? input.childId : ""
})).handler(getScoreBook_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const periods = (await sql`
      select id, name, starts_on, ends_on, published from evaluation_periods order by starts_on
    `).map((row) => ({
		id: row.id,
		name: row.name,
		startsOn: day(row.starts_on),
		endsOn: day(row.ends_on),
		published: row.published
	}));
	const today = todayIso();
	const period = periods.find((item) => item.id === data.periodId) ?? periods.find((item) => item.startsOn <= today && today <= item.endsOn) ?? periods[periods.length - 1];
	const courses = viewer.role === "student" || viewer.role === "parent" || viewer.role === "member" ? [] : await coursesFor(sql, viewer);
	const child = viewer.children.find((item) => item.id === data.childId) ?? viewer.children[0] ?? null;
	const course = courses.find((item) => item.classId === data.classId && item.subjectId === data.subjectId) ?? courses[0];
	const empty = {
		role: viewer.role,
		periods,
		periodId: period?.id ?? "",
		courses,
		classId: course?.classId ?? "",
		subjectId: course?.subjectId ?? "",
		children: viewer.children.map((item) => ({
			id: item.id,
			name: item.name,
			className: item.className
		})),
		childId: child?.id ?? "",
		students: [],
		columns: [],
		cells: [],
		subjects: [],
		conduct: "",
		published: period?.published ?? false,
		hideScores: false,
		canEdit: false
	};
	if (!period) return empty;
	if (viewer.role === "student" || viewer.role === "parent") {
		const studentId = viewer.role === "student" ? viewer.studentId : child?.id;
		const classId = viewer.role === "student" ? viewer.classId : child?.classId;
		if (!studentId || !classId) return empty;
		const subjects = await resultsFor(sql, studentId, classId, period.id);
		const cards = await sql`select conduct from report_cards where period_id = ${period.id} and student_id = ${studentId}`;
		const hidden = await scoresHidden(sql);
		return {
			...empty,
			subjects,
			conduct: period.published ? cards[0]?.conduct ?? "" : "",
			hideScores: hidden
		};
	}
	if (!course) return empty;
	const canEdit = await mayEdit(sql, viewer, course.classId, course.subjectId);
	const studentRows = await sql`
      select s.id, s.first_name, s.last_name, r.conduct
      from students s
      left join report_cards r on r.student_id = s.id and r.period_id = ${period.id}
      where s.class_id = ${course.classId}
      order by s.last_name, s.first_name
    `;
	const columns = (await sql`
      select id, title, kind, max_score, weight, assessed_on, visible_on
      from assessments
      where class_id = ${course.classId} and subject_id = ${course.subjectId} and period_id = ${period.id}
      order by assessed_on, title
    `).map((row) => ({
		id: row.id,
		title: row.title,
		kind: kinds.has(row.kind) ? row.kind : "test",
		maxScore: num(row.max_score),
		weight: num(row.weight),
		date: day(row.assessed_on),
		visibleOn: day(row.visible_on)
	}));
	const entries = await sql`
      select e.assessment_id, e.student_id, e.score, e.comment
      from score_entries e
      join assessments a on a.id = e.assessment_id
      where a.class_id = ${course.classId} and a.subject_id = ${course.subjectId} and a.period_id = ${period.id}
    `;
	const found = new Map(entries.map((row) => [`${row.assessment_id}|${row.student_id}`, row]));
	const students = studentRows.map((row) => ({
		id: row.id,
		name: `${row.first_name} ${row.last_name}`,
		conduct: row.conduct ?? ""
	}));
	const cells = [];
	for (const student of students) for (const column of columns) {
		const entry = found.get(`${column.id}|${student.id}`);
		cells.push({
			assessmentId: column.id,
			studentId: student.id,
			score: entry?.score === null || entry?.score === void 0 ? null : num(entry.score),
			comment: entry?.comment ?? ""
		});
	}
	return {
		...empty,
		classId: course.classId,
		subjectId: course.subjectId,
		students,
		columns,
		cells,
		canEdit,
		published: period.published,
		hideScores: await scoresHidden(sql)
	};
});
async function scoresHidden(sql) {
	const rows = await sql`select hide_scores from school_flags where id = 'school'`;
	return Boolean(rows[0]?.hide_scores);
}
function concealed(hideAll, visibleOn) {
	if (hideAll) return true;
	if (!visibleOn) return false;
	return visibleOn > new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(/* @__PURE__ */ new Date());
}
async function resultsFor(sql, studentId, classId, periodId) {
	const hideAll = await scoresHidden(sql);
	const rows = await sql`
    select sub.name as subject, a.id, a.title, a.kind, a.max_score, a.weight, a.assessed_on, a.visible_on, e.score, e.comment
    from assessments a
    join subjects sub on sub.id = a.subject_id
    left join score_entries e on e.assessment_id = a.id and e.student_id = ${studentId}
    where a.class_id = ${classId} and a.period_id = ${periodId}
    order by sub.name, a.assessed_on
  `;
	const grouped = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const hidden = concealed(hideAll, day(row.visible_on));
		const subject = grouped.get(row.subject) ?? {
			subject: row.subject,
			average: null,
			items: []
		};
		subject.items.push({
			id: row.id,
			title: row.title,
			kind: kinds.has(row.kind) ? row.kind : "test",
			score: hidden || row.score === null || row.score === void 0 ? null : num(row.score),
			maxScore: num(row.max_score),
			weight: num(row.weight),
			date: day(row.assessed_on),
			comment: hidden ? "" : row.comment ?? "",
			hidden
		});
		grouped.set(row.subject, subject);
	}
	for (const subject of grouped.values()) subject.average = weighted(subject.items.map((item) => ({
		score: item.score,
		max: item.maxScore,
		weight: item.weight
	})));
	return [...grouped.values()];
}
function weighted(items) {
	let total = 0;
	let weight = 0;
	for (const item of items) {
		if (item.score === null || item.max <= 0 || item.weight <= 0) continue;
		total += item.score / item.max * 20 * item.weight;
		weight += item.weight;
	}
	if (weight === 0) return null;
	return Math.round(total / weight * 10) / 10;
}
var savePeriod_createServerFn_handler = createServerRpc({
	id: "163d0aa158c11488b2f31d3158cb1d986a2d09e4d8ded90ca856a00dae0741f3",
	name: "savePeriod",
	filename: "src/features/scores/api.ts"
}, (opts) => savePeriod.__executeServer(opts));
var savePeriod = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = plain(input.name, 80);
	if (name.length < 2) throw new Error("Geef de periode een naam.");
	const startsOn = iso(input.startsOn);
	const endsOn = iso(input.endsOn);
	if (endsOn < startsOn) throw new Error("De einddatum ligt voor de startdatum.");
	return {
		name,
		startsOn,
		endsOn
	};
}).handler(savePeriod_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const open = await sql`select label from school_years where phase = 'open' limit 1`;
	await sql`
      insert into evaluation_periods (id, name, starts_on, ends_on, year_label)
      values (${crypto.randomUUID()}, ${data.name}, ${data.startsOn}, ${data.endsOn}, ${open[0]?.label ?? ""})
    `;
});
var publishPeriod_createServerFn_handler = createServerRpc({
	id: "f810c58d509f56695e003e8a25d435cf6f840de835f8d324e35a703950151845",
	name: "publishPeriod",
	filename: "src/features/scores/api.ts"
}, (opts) => publishPeriod.__executeServer(opts));
var publishPeriod = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	published: Boolean(input.published)
})).handler(publishPeriod_createServerFn_handler, async ({ context, data }) => {
	if (!data.periodId) throw new Error("Periode ontbreekt.");
	await ensureSchoolSchema();
	await (await requireAdmin(context.userId))`
      update evaluation_periods
      set published = ${data.published}, approved_at = ${data.published ? (/* @__PURE__ */ new Date()).toISOString() : null}
      where id = ${data.periodId}
    `;
});
var saveAssessment_createServerFn_handler = createServerRpc({
	id: "c00a6b4e7f020024d68f782976d3a7fe366613712bc0e5116af5ab4d6a894730",
	name: "saveAssessment",
	filename: "src/features/scores/api.ts"
}, (opts) => saveAssessment.__executeServer(opts));
var saveAssessment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 120);
	if (title.length < 2) throw new Error("Geef de toets een titel.");
	if (!kinds.has(input.kind)) throw new Error("Kies een type toets.");
	const maxScore = scoreOf(input.maxScore);
	const weight = scoreOf(input.weight);
	if (maxScore === null || maxScore <= 0 || maxScore > 200) throw new Error("Maximum moet tussen 1 en 200 liggen.");
	if (weight === null || weight <= 0 || weight > 20) throw new Error("Weging moet tussen 0,1 en 20 liggen.");
	return {
		periodId: input.periodId,
		classId: input.classId,
		subjectId: input.subjectId,
		title,
		kind: input.kind,
		maxScore,
		weight,
		date: iso(input.date),
		visibleOn: optionalIso(input.visibleOn)
	};
}).handler(saveAssessment_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	if (!await mayEdit(sql, viewer, data.classId, data.subjectId)) throw new Error("Je geeft dit vak niet in deze klas.");
	await sql`
      insert into assessments (id, class_id, subject_id, teacher_id, period_id, title, kind, max_score, weight, assessed_on, visible_on)
      values (${crypto.randomUUID()}, ${data.classId}, ${data.subjectId}, ${viewer.teacherId}, ${data.periodId}, ${data.title}, ${data.kind}, ${data.maxScore}, ${data.weight}, ${data.date}, ${data.visibleOn || null})
    `;
});
var setScoreRelease_createServerFn_handler = createServerRpc({
	id: "5ca605c5c329e9a2279c95e5483c48526c3dbc956dd2a70da7f36295e51b2673",
	name: "setScoreRelease",
	filename: "src/features/scores/api.ts"
}, (opts) => setScoreRelease.__executeServer(opts));
var setScoreRelease = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: typeof input.id === "string" ? input.id : "",
	visibleOn: optionalIso(input.visibleOn)
})).handler(setScoreRelease_createServerFn_handler, async ({ context, data }) => {
	if (data.id.length < 8) throw new Error("Toets ontbreekt.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const rows = await sql`select class_id, subject_id from assessments where id = ${data.id} limit 1`;
	if (!rows[0] || !await mayEdit(sql, viewer, rows[0].class_id, rows[0].subject_id)) throw new Error("Je mag deze toets niet wijzigen.");
	await sql`update assessments set visible_on = ${data.visibleOn || null} where id = ${data.id}`;
});
var setScoreBlackout_createServerFn_handler = createServerRpc({
	id: "9265f41cec117ac4955984a4aa6a7f1e6ceac348c6356a98a95fbc346ec336cc",
	name: "setScoreBlackout",
	filename: "src/features/scores/api.ts"
}, (opts) => setScoreBlackout.__executeServer(opts));
var setScoreBlackout = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((hide) => Boolean(hide)).handler(setScoreBlackout_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	await (await requireAdmin(context.userId))`
      insert into school_flags (id, hide_scores) values ('school', ${data})
      on conflict (id) do update set hide_scores = excluded.hide_scores
    `;
});
var deleteAssessment_createServerFn_handler = createServerRpc({
	id: "451745a56bfa869ac6fd766038bdf29860b19c63a87d4597c7745b97860164ec",
	name: "deleteAssessment",
	filename: "src/features/scores/api.ts"
}, (opts) => deleteAssessment.__executeServer(opts));
var deleteAssessment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Toets ontbreekt.");
	return id;
}).handler(deleteAssessment_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const rows = await sql`select class_id, subject_id from assessments where id = ${data} limit 1`;
	if (!rows[0] || !await mayEdit(sql, viewer, rows[0].class_id, rows[0].subject_id)) throw new Error("Je mag deze toets niet schrappen.");
	await sql`delete from assessments where id = ${data}`;
});
var saveScores_createServerFn_handler = createServerRpc({
	id: "695d163d824779d8937a31d981f2d56c8f50b5e1e3cc7c4ae2d09b923eafc098",
	name: "saveScores",
	filename: "src/features/scores/api.ts"
}, (opts) => saveScores.__executeServer(opts));
var saveScores = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (typeof input?.assessmentId !== "string" || !Array.isArray(input.marks) || input.marks.length === 0 || input.marks.length > 80) throw new Error("Cijfers ontbreken.");
	return {
		assessmentId: input.assessmentId,
		marks: input.marks.map((mark) => ({
			studentId: typeof mark.studentId === "string" ? mark.studentId : "",
			score: scoreOf(mark.score),
			comment: plain(mark.comment, 240)
		}))
	};
}).handler(saveScores_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const test = (await sql`
      select class_id, subject_id, max_score from assessments where id = ${data.assessmentId} limit 1
    `)[0];
	if (!test || !await mayEdit(sql, viewer, test.class_id, test.subject_id)) throw new Error("Je mag deze punten niet invullen.");
	const maxScore = num(test.max_score);
	const allowed = new Set((await sql`select id from students where class_id = ${test.class_id}`).map((row) => row.id));
	const names = new Map((await sql`
      select id, first_name, last_name from students where class_id = ${test.class_id}
    `).map((row) => [row.id, `${row.first_name} ${row.last_name}`]));
	const previous = new Map((await sql`
      select student_id, score from score_entries where assessment_id = ${data.assessmentId}
    `).map((row) => [row.student_id, row.score === null || row.score === void 0 ? null : num(row.score)]));
	const title = (await sql`select title from assessments where id = ${data.assessmentId} limit 1`)[0]?.title ?? "Toets";
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	for (const mark of data.marks) {
		if (!allowed.has(mark.studentId)) continue;
		if (mark.score !== null && (mark.score < 0 || mark.score > maxScore)) throw new Error(`Een cijfer moet tussen 0 en ${maxScore} liggen.`);
		const before = previous.has(mark.studentId) ? previous.get(mark.studentId) : void 0;
		await sql`
        insert into score_entries (id, assessment_id, student_id, score, comment)
        values (${crypto.randomUUID()}, ${data.assessmentId}, ${mark.studentId}, ${mark.score}, ${mark.comment})
        on conflict (assessment_id, student_id) do update set score = excluded.score, comment = excluded.comment
      `;
		if ((before === void 0 || before === null) && mark.score === null) continue;
		if (before !== mark.score) {
			const from = before === void 0 || before === null ? "leeg" : String(before);
			const to = mark.score === null ? "leeg" : String(mark.score);
			await recordAudit(sql, {
				actorId: context.userId,
				area: "punten",
				action: "cijfer",
				target: names.get(mark.studentId) ?? "leerling",
				detail: `${title}: ${from} → ${to}/${maxScore}`
			});
		}
	}
});
var saveConduct_createServerFn_handler = createServerRpc({
	id: "ce5011cb5aab6512681a36891d437b181b71bc05692ef506c06cb89efb42170b",
	name: "saveConduct",
	filename: "src/features/scores/api.ts"
}, (opts) => saveConduct.__executeServer(opts));
var saveConduct = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	periodId: typeof input.periodId === "string" ? input.periodId : "",
	studentId: typeof input.studentId === "string" ? input.studentId : "",
	conduct: plain(input.conduct, 400)
})).handler(saveConduct_createServerFn_handler, async ({ context, data }) => {
	if (!data.periodId || !data.studentId) throw new Error("Leerling ontbreekt.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const classId = (await sql`select class_id from students where id = ${data.studentId} limit 1`)[0]?.class_id;
	if (!classId) throw new Error("Deze leerling zit in geen klas.");
	if (!viewer.isAdmin) {
		if (!(await sql`
        select ts.id from teacher_subjects ts
        join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
        where ts.teacher_id = ${viewer.teacherId} and tsc.class_id = ${classId}
        limit 1
      `)[0]) throw new Error("Je geeft geen les aan deze klas.");
	}
	await sql`
      insert into report_cards (period_id, student_id, conduct)
      values (${data.periodId}, ${data.studentId}, ${data.conduct})
      on conflict (period_id, student_id) do update set conduct = excluded.conduct
    `;
});
//#endregion
export { deleteAssessment_createServerFn_handler, getScoreBook_createServerFn_handler, publishPeriod_createServerFn_handler, saveAssessment_createServerFn_handler, saveConduct_createServerFn_handler, savePeriod_createServerFn_handler, saveScores_createServerFn_handler, setScoreBlackout_createServerFn_handler, setScoreRelease_createServerFn_handler };

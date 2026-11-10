import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-DgGJOn8r.mjs";
import { requireAdmin } from "./access-kQnwPwcb.mjs";
import { a as normalizeKind, c as ruleFrom } from "./calc-BZNqgwMK.mjs";
import { t as ensureSchoolSchema } from "./schema-D-ykyXyG.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/books-BS0M8uLo.js
var kinds = /* @__PURE__ */ new Set([
	"quiz",
	"synthesis",
	"task",
	"practice",
	"exam",
	"permanent",
	"test"
]);
function idOf(value, label) {
	if (typeof value !== "string" || value.length < 8 || value.length > 80) throw new Error(`${label} ontbreekt.`);
	return value;
}
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}
function day(value) {
	if (!value) return "";
	if (value instanceof Date) return value.toISOString().slice(0, 10);
	return String(value).slice(0, 10);
}
function num(value) {
	const parsed = typeof value === "number" ? value : Number(value ?? NaN);
	return Number.isFinite(parsed) ? parsed : 0;
}
function iso(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Datum is ongeldig.");
	return value;
}
function optionalIso(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
function scoreOf(value) {
	if (value === null || value === void 0 || value === "") return null;
	const parsed = typeof value === "number" ? value : Number(String(value).replace(",", "."));
	if (!Number.isFinite(parsed)) return null;
	return Math.round(parsed * 10) / 10;
}
function ruleInput(input) {
	const dwShare = Math.round(Number(input.dwShare));
	if (!Number.isFinite(dwShare) || dwShare < 0 || dwShare > 100) throw new Error("Dagelijks werk moet tussen 0 en 100 procent liggen.");
	return {
		dwShare,
		noExam: Boolean(input.noExam),
		reportBase: Number(input.reportBase) === 100 ? 100 : 20,
		roundMode: input.roundMode === "up" || input.roundMode === "down" ? input.roundMode : "math",
		roundTo: input.roundTo === "whole" ? "whole" : "tenth"
	};
}
async function adminSql(userId) {
	await ensureSchoolSchema();
	return requireAdmin(userId);
}
function teacherName(row) {
	return `${row.last_name} ${row.first_name}`.trim();
}
async function linkTeacher(sql, classId, subjectId, teacherId) {
	if (!(await sql`select id from teachers where id = ${teacherId} limit 1`)[0]) throw new Error("Die leerkracht bestaat niet.");
	const linked = await sql`select id from teacher_subjects where teacher_id = ${teacherId} and subject_id = ${subjectId} limit 1`;
	const assignmentId = linked[0]?.id ?? crypto.randomUUID();
	if (!linked[0]) await sql`insert into teacher_subjects (id, teacher_id, subject_id) values (${assignmentId}, ${teacherId}, ${subjectId})`;
	await sql`
    insert into teacher_subject_classes (teacher_subject_id, class_id)
    values (${assignmentId}, ${classId})
    on conflict do nothing
  `;
}
var listScoreBooks_createServerFn_handler = createServerRpc({
	id: "ab99cc6f78a5fecc1f9431f65e31693feaa2a2f9e9151e566fd1bda1e085cbfc",
	name: "listScoreBooks",
	filename: "src/features/scores/books.ts"
}, (opts) => listScoreBooks.__executeServer(opts));
var listScoreBooks = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listScoreBooks_createServerFn_handler, async ({ context }) => {
	const sql = await adminSql(context.userId);
	const pairs = await sql`
      select class_id, class_name, closed_on, subject_id, subject_name from (
        select c.id as class_id, c.name as class_name, c.closed_on, s.id as subject_id, s.name as subject_name
        from teacher_subject_classes tsc
        join teacher_subjects ts on ts.id = tsc.teacher_subject_id
        join school_classes c on c.id = tsc.class_id
        join subjects s on s.id = ts.subject_id
        union
        select c.id, c.name, c.closed_on, s.id, s.name
        from assessments a
        join school_classes c on c.id = a.class_id
        join subjects s on s.id = a.subject_id
        union
        select c.id, c.name, c.closed_on, s.id, s.name
        from schedule_slots sl
        join school_classes c on c.id = sl.class_id
        join subjects s on s.id = sl.subject_id
        where sl.subject_id is not null
      ) books
      order by class_name, subject_name
    `;
	const staff = await sql`
      select tsc.class_id, ts.subject_id, t.id, t.first_name, t.last_name
      from teacher_subject_classes tsc
      join teacher_subjects ts on ts.id = tsc.teacher_subject_id
      join teachers t on t.id = ts.teacher_id
      order by t.last_name, t.first_name
    `;
	const counts = await sql`
      select class_id, subject_id, count(*) as n from assessments group by class_id, subject_id
    `;
	const hidden = await sql`
      select class_id, subject_id from report_subject_flags where show = 'nee'
    `;
	const own = await sql`select class_id, subject_id from score_rule_classes`;
	const classes = await sql`select id, name, closed_on from school_classes order by name`;
	const teachers = await sql`select id, first_name, last_name from teachers order by last_name, first_name`;
	const subjects = await sql`select id, name from subjects order by name`;
	const byTeacher = /* @__PURE__ */ new Map();
	for (const row of staff) {
		const key = `${row.class_id}|${row.subject_id}`;
		const list = byTeacher.get(key) ?? [];
		if (!list.some((item) => item.id === row.id)) list.push({
			id: row.id,
			name: teacherName(row)
		});
		byTeacher.set(key, list);
	}
	const byCount = new Map(counts.map((row) => [`${row.class_id}|${row.subject_id}`, num(row.n)]));
	const off = new Set(hidden.map((row) => `${row.class_id}|${row.subject_id}`));
	const custom = new Set(own.map((row) => `${row.class_id}|${row.subject_id}`));
	return {
		books: pairs.map((row) => {
			const key = `${row.class_id}|${row.subject_id}`;
			return {
				classId: row.class_id,
				className: row.class_name,
				closed: row.closed_on !== "",
				subjectId: row.subject_id,
				subjectName: row.subject_name,
				teachers: byTeacher.get(key) ?? [],
				columns: byCount.get(key) ?? 0,
				onReport: !off.has(key),
				ownRule: custom.has(key)
			};
		}),
		classes: classes.map((row) => ({
			id: row.id,
			name: row.name,
			closed: row.closed_on !== ""
		})),
		teachers: teachers.map((row) => ({
			id: row.id,
			name: teacherName(row)
		})),
		subjects: subjects.map((row) => ({
			id: row.id,
			name: row.name
		}))
	};
});
async function loadDetail(sql, classId, subjectId) {
	const classes = await sql`select id, name from school_classes where id = ${classId} limit 1`;
	const subjects = await sql`select id, name from subjects where id = ${subjectId} limit 1`;
	if (!classes[0] || !subjects[0]) throw new Error("Dat puntenboek bestaat niet.");
	const staff = await sql`
    select t.id, t.first_name, t.last_name
    from teacher_subject_classes tsc
    join teacher_subjects ts on ts.id = tsc.teacher_subject_id
    join teachers t on t.id = ts.teacher_id
    where tsc.class_id = ${classId} and ts.subject_id = ${subjectId}
    order by t.last_name, t.first_name
  `;
	const allTeachers = await sql`select id, first_name, last_name from teachers order by last_name, first_name`;
	const peer = await sql`select id, name from school_classes order by name`;
	const allSubjects = await sql`select id, name from subjects order by name`;
	const flag = await sql`select show from report_subject_flags where class_id = ${classId} and subject_id = ${subjectId} limit 1`;
	const subjectRuleRow = await sql`
    select dw_share, no_exam, report_base, round_mode, round_to from score_rules where subject_id = ${subjectId} limit 1
  `;
	const classRuleRow = await sql`
    select dw_share, no_exam, report_base, round_mode, round_to
    from score_rule_classes where class_id = ${classId} and subject_id = ${subjectId} limit 1
  `;
	const periods = await sql`select id, name from evaluation_periods order by starts_on`;
	const columns = await sql`
    select a.id, a.period_id, a.title, a.kind, a.max_score, a.weight, a.assessed_on, a.visible_on,
      (select count(*) from score_entries e
        where e.assessment_id = a.id and (e.score is not null or e.status <> '' or e.letter <> '')) as marks,
      (select count(*) from score_entries e
        join students s on s.id = e.student_id
        where e.assessment_id = a.id
          and (s.class_id is distinct from a.class_id)
          and (e.score is not null or e.status <> '' or e.letter <> '')) as outside
    from assessments a
    where a.class_id = ${classId} and a.subject_id = ${subjectId}
    order by a.assessed_on, a.title
  `;
	const incomingRows = await sql`
    select s.id as student_id, s.first_name, s.last_name, c.name as class_name, count(*) as n
    from score_entries e
    join assessments a on a.id = e.assessment_id
    join students s on s.id = e.student_id
    join school_classes c on c.id = a.class_id
    where s.class_id = ${classId}
      and a.subject_id = ${subjectId}
      and a.class_id <> ${classId}
      and (e.score is not null or e.status <> '' or e.letter <> '')
    group by s.id, s.first_name, s.last_name, c.name
    order by s.last_name, s.first_name
  `;
	const departedRows = await sql`
    select s.id as student_id, s.first_name, s.last_name, c.name as class_name, count(*) as n
    from score_entries e
    join assessments a on a.id = e.assessment_id
    join students s on s.id = e.student_id
    left join school_classes c on c.id = s.class_id
    where a.class_id = ${classId}
      and a.subject_id = ${subjectId}
      and (s.class_id is distinct from ${classId})
      and (e.score is not null or e.status <> '' or e.letter <> '')
    group by s.id, s.first_name, s.last_name, c.name
    order by s.last_name, s.first_name
  `;
	const subjectRule = ruleFrom(subjectRuleRow[0]);
	const byPeriod = /* @__PURE__ */ new Map();
	for (const row of columns) {
		const list = byPeriod.get(row.period_id) ?? [];
		list.push({
			id: row.id,
			periodId: row.period_id,
			title: row.title,
			kind: normalizeKind(row.kind),
			maxScore: num(row.max_score),
			weight: num(row.weight),
			date: day(row.assessed_on),
			visibleOn: day(row.visible_on),
			marks: num(row.marks),
			outside: num(row.outside)
		});
		byPeriod.set(row.period_id, list);
	}
	const incomingMap = /* @__PURE__ */ new Map();
	for (const row of incomingRows) {
		const name = `${row.first_name} ${row.last_name}`;
		const current = incomingMap.get(row.student_id);
		if (!current) incomingMap.set(row.student_id, {
			studentId: row.student_id,
			name,
			className: row.class_name,
			count: num(row.n)
		});
		else {
			current.count += num(row.n);
			if (!current.className.split(", ").includes(row.class_name)) current.className = `${current.className}, ${row.class_name}`;
		}
	}
	return {
		classId,
		className: classes[0].name,
		subjectId,
		subjectName: subjects[0].name,
		onReport: flag[0]?.show !== "nee",
		ownRule: Boolean(classRuleRow[0]),
		rule: classRuleRow[0] ? ruleFrom(classRuleRow[0]) : subjectRule,
		subjectRule,
		teachers: staff.map((row) => ({
			id: row.id,
			name: teacherName(row)
		})),
		periods: periods.map((period) => ({
			id: period.id,
			name: period.name,
			columns: byPeriod.get(period.id) ?? []
		})),
		classes: peer.map((row) => ({
			id: row.id,
			name: row.name
		})),
		subjects: allSubjects.map((row) => ({
			id: row.id,
			name: row.name
		})),
		allTeachers: allTeachers.map((row) => ({
			id: row.id,
			name: teacherName(row)
		})),
		incoming: [...incomingMap.values()],
		departed: departedRows.map((row) => ({
			studentId: row.student_id,
			name: `${row.first_name} ${row.last_name}`,
			className: row.class_name ?? "geen klas",
			count: num(row.n)
		}))
	};
}
var getScoreBookDesk_createServerFn_handler = createServerRpc({
	id: "72dde1c796140d78023871cdf6a65dd6e728ca9d936f2b8c6d379178469f3e60",
	name: "getScoreBookDesk",
	filename: "src/features/scores/books.ts"
}, (opts) => getScoreBookDesk.__executeServer(opts));
var getScoreBookDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input?.classId, "Klas"),
	subjectId: idOf(input?.subjectId, "Vak")
})).handler(getScoreBookDesk_createServerFn_handler, async ({ context, data }) => {
	return loadDetail(await adminSql(context.userId), data.classId, data.subjectId);
});
var createScoreBook_createServerFn_handler = createServerRpc({
	id: "c5411abe1b7defbc55bdc3a85271a6381e1bda9ef96ad2e4b124377b528bf908",
	name: "createScoreBook",
	filename: "src/features/scores/books.ts"
}, (opts) => createScoreBook.__executeServer(opts));
var createScoreBook = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const teacherIds = [...new Set((input.teacherIds ?? []).filter((id) => typeof id === "string" && id.length >= 8))].slice(0, 8);
	if (teacherIds.length === 0) throw new Error("Koppel minstens één leerkracht.");
	return {
		classId: idOf(input.classId, "Klas"),
		subjectId: typeof input.subjectId === "string" && input.subjectId.length >= 8 ? input.subjectId : "",
		subjectName: plain(input.subjectName, 60),
		teacherIds
	};
}).handler(createScoreBook_createServerFn_handler, async ({ context, data }) => {
	const sql = await adminSql(context.userId);
	if (!(await sql`select id from school_classes where id = ${data.classId} limit 1`)[0]) throw new Error("Die klas bestaat niet.");
	let subjectId = data.subjectId;
	if (data.subjectName.length >= 2) {
		subjectId = (await sql`select id from subjects where lower(name) = lower(${data.subjectName}) limit 1`)[0]?.id ?? "";
		if (!subjectId) {
			subjectId = crypto.randomUUID();
			await sql`insert into subjects (id, name) values (${subjectId}, ${data.subjectName})`;
		}
	}
	if (!subjectId) throw new Error("Kies een vak of typ een nieuwe naam.");
	const subject = await sql`select name from subjects where id = ${subjectId} limit 1`;
	if (!subject[0]) throw new Error("Dat vak bestaat niet.");
	for (const teacherId of data.teacherIds) await linkTeacher(sql, data.classId, subjectId, teacherId);
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "punten",
		action: "puntenboek",
		target: subject[0].name,
		detail: `${data.teacherIds.length} collega’s gekoppeld`
	});
	return {
		classId: data.classId,
		subjectId
	};
});
var linkBookTeacher_createServerFn_handler = createServerRpc({
	id: "d8d3b5639704f74e642612862d15ada77e9066f433d85ad64b9341964c72b016",
	name: "linkBookTeacher",
	filename: "src/features/scores/books.ts"
}, (opts) => linkBookTeacher.__executeServer(opts));
var linkBookTeacher = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input.classId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak"),
	teacherId: idOf(input.teacherId, "Leerkracht")
})).handler(linkBookTeacher_createServerFn_handler, async ({ context, data }) => {
	const sql = await adminSql(context.userId);
	await linkTeacher(sql, data.classId, data.subjectId, data.teacherId);
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "punten",
		action: "collega gekoppeld",
		target: data.teacherId,
		detail: "deelt hetzelfde puntenboek"
	});
	return "De collega deelt nu dit puntenboek.";
});
var unlinkBookTeacher_createServerFn_handler = createServerRpc({
	id: "cfc16d30e8110346ace4c3e73117430882f8c0d0578f05204eb210ed6523c07d",
	name: "unlinkBookTeacher",
	filename: "src/features/scores/books.ts"
}, (opts) => unlinkBookTeacher.__executeServer(opts));
var unlinkBookTeacher = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input.classId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak"),
	teacherId: idOf(input.teacherId, "Leerkracht")
})).handler(unlinkBookTeacher_createServerFn_handler, async ({ context, data }) => {
	const sql = await adminSql(context.userId);
	const rows = await sql`
      select id from teacher_subjects where teacher_id = ${data.teacherId} and subject_id = ${data.subjectId} limit 1
    `;
	if (!rows[0]) return "Die collega stond niet op dit boek.";
	await sql`delete from teacher_subject_classes where teacher_subject_id = ${rows[0].id} and class_id = ${data.classId}`;
	if (!(await sql`select class_id from teacher_subject_classes where teacher_subject_id = ${rows[0].id} limit 1`)[0]) await sql`delete from teacher_subjects where id = ${rows[0].id}`;
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "punten",
		action: "collega losgekoppeld",
		target: data.teacherId,
		detail: "punten blijven op de klas staan"
	});
	return "De collega ziet dit puntenboek niet meer. De punten blijven op de klas staan.";
});
var setBookOnReport_createServerFn_handler = createServerRpc({
	id: "da7b21fb2ebb8e690f75d0ca7e26d534ee9bc0e7dd7fc8e5aed7dd13dbcb21c9",
	name: "setBookOnReport",
	filename: "src/features/scores/books.ts"
}, (opts) => setBookOnReport.__executeServer(opts));
var setBookOnReport = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input.classId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak"),
	onReport: Boolean(input.onReport)
})).handler(setBookOnReport_createServerFn_handler, async ({ context, data }) => {
	await (await adminSql(context.userId))`
      insert into report_subject_flags (class_id, subject_id, show)
      values (${data.classId}, ${data.subjectId}, ${data.onReport ? "ja" : "nee"})
      on conflict (class_id, subject_id) do update set show = excluded.show
    `;
	return data.onReport ? "Dit vak staat weer op het rapport van deze klas." : "Dit vak staat niet meer op het rapport van deze klas. De punten blijven in het boek.";
});
var saveClassRule_createServerFn_handler = createServerRpc({
	id: "250867750fc8f75922adf8c507b995d75cbe9553895913c8a776fba3f905d118",
	name: "saveClassRule",
	filename: "src/features/scores/books.ts"
}, (opts) => saveClassRule.__executeServer(opts));
var saveClassRule = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input.classId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak"),
	...ruleInput(input)
})).handler(saveClassRule_createServerFn_handler, async ({ context, data }) => {
	await (await adminSql(context.userId))`
      insert into score_rule_classes (class_id, subject_id, dw_share, no_exam, report_base, round_mode, round_to)
      values (${data.classId}, ${data.subjectId}, ${data.dwShare}, ${data.noExam}, ${data.reportBase}, ${data.roundMode}, ${data.roundTo})
      on conflict (class_id, subject_id) do update set
        dw_share = excluded.dw_share,
        no_exam = excluded.no_exam,
        report_base = excluded.report_base,
        round_mode = excluded.round_mode,
        round_to = excluded.round_to
    `;
	return "De rekenregel geldt nu alleen voor deze klas.";
});
var clearClassRule_createServerFn_handler = createServerRpc({
	id: "ad1566836bf958875afba2610edc598f94a6e8f105c249cbd91482bc30169ec9",
	name: "clearClassRule",
	filename: "src/features/scores/books.ts"
}, (opts) => clearClassRule.__executeServer(opts));
var clearClassRule = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input.classId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak")
})).handler(clearClassRule_createServerFn_handler, async ({ context, data }) => {
	await (await adminSql(context.userId))`delete from score_rule_classes where class_id = ${data.classId} and subject_id = ${data.subjectId}`;
	return "Deze klas volgt weer de regel van het vak.";
});
var saveBookColumn_createServerFn_handler = createServerRpc({
	id: "c99586e742ed17a99bd11838ce0d357de0b3c94adddfff1980852dce576eb3b8",
	name: "saveBookColumn",
	filename: "src/features/scores/books.ts"
}, (opts) => saveBookColumn.__executeServer(opts));
var saveBookColumn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 120);
	if (title.length < 2) throw new Error("Geef de evaluatie een titel.");
	if (!kinds.has(input.kind)) throw new Error("Kies een soort evaluatie.");
	const maxScore = scoreOf(input.maxScore);
	const weight = scoreOf(input.weight);
	if (maxScore === null || maxScore <= 0 || maxScore > 1e3) throw new Error("Maximum moet tussen 1 en 1000 liggen.");
	if (weight === null || weight <= 0 || weight > 100) throw new Error("Weging moet tussen 0,1 en 100 liggen.");
	return {
		id: idOf(input.id, "Evaluatie"),
		title,
		kind: normalizeKind(input.kind),
		maxScore,
		weight,
		date: iso(input.date),
		visibleOn: optionalIso(input.visibleOn),
		classId: idOf(input.classId, "Klas"),
		periodId: idOf(input.periodId, "Periode"),
		subjectId: idOf(input.subjectId, "Vak")
	};
}).handler(saveBookColumn_createServerFn_handler, async ({ context, data }) => {
	const sql = await adminSql(context.userId);
	const current = await sql`
      select id, class_id, subject_id, period_id from assessments where id = ${data.id} limit 1
    `;
	if (!current[0]) throw new Error("Die evaluatie bestaat niet meer.");
	const klass = await sql`select id from school_classes where id = ${data.classId} limit 1`;
	const period = await sql`select id from evaluation_periods where id = ${data.periodId} limit 1`;
	const subject = await sql`select id from subjects where id = ${data.subjectId} limit 1`;
	if (!klass[0] || !period[0] || !subject[0]) throw new Error("Klas, periode of vak bestaat niet.");
	const own = await sql`
      select no_exam from score_rule_classes where class_id = ${data.classId} and subject_id = ${data.subjectId} limit 1
    `;
	const shared = own[0] ? own : await sql`select no_exam from score_rules where subject_id = ${data.subjectId} limit 1`;
	if (ruleFrom(shared[0]).noExam && data.kind === "exam") throw new Error("Die klas heeft geen examen voor dit vak.");
	await sql`
      update assessments
      set title = ${data.title}, kind = ${data.kind}, max_score = ${data.maxScore}, weight = ${data.weight},
          assessed_on = ${data.date}, visible_on = ${data.visibleOn || null},
          class_id = ${data.classId}, period_id = ${data.periodId}, subject_id = ${data.subjectId}
      where id = ${data.id}
    `;
	const moved = current[0].class_id !== data.classId || current[0].period_id !== data.periodId || current[0].subject_id !== data.subjectId;
	const stray = num((await sql`
      select count(*) as n from score_entries e
      join students s on s.id = e.student_id
      where e.assessment_id = ${data.id}
        and (s.class_id is distinct from ${data.classId})
        and (e.score is not null or e.status <> '' or e.letter <> '')
    `)[0]?.n);
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "punten",
		action: moved ? "kolom verplaatst" : "kolom aangepast",
		target: data.title,
		detail: moved ? "klas, periode of vak gewijzigd" : "titel, weging of datum"
	});
	if (!moved) return "De evaluatie is aangepast. Leerlingen krijgen daar geen nieuwe mail van.";
	return stray > 0 ? `De evaluatie hangt nu aan de gekozen klas. ${stray} punten zijn van leerlingen die daar niet in zitten. Neem die mee als het rapport ze moet tonen.` : "De evaluatie hangt nu aan de gekozen klas en telt mee op dat rapport.";
});
var copyBookColumns_createServerFn_handler = createServerRpc({
	id: "4d2951122d71287e63ca6def3c3fb38ca96ddcaa5846c3ba3bf477498e9ddf02",
	name: "copyBookColumns",
	filename: "src/features/scores/books.ts"
}, (opts) => copyBookColumns.__executeServer(opts));
var copyBookColumns = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const targetClassIds = [...new Set((input.targetClassIds ?? []).filter((id) => typeof id === "string" && id.length >= 8))].slice(0, 40);
	const columnIds = [...new Set((input.columnIds ?? []).filter((id) => typeof id === "string" && id.length >= 8))].slice(0, 80);
	if (targetClassIds.length === 0 || columnIds.length === 0) throw new Error("Kies kolommen en minstens één klas.");
	return {
		classId: idOf(input.classId, "Klas"),
		subjectId: idOf(input.subjectId, "Vak"),
		periodId: idOf(input.periodId, "Periode"),
		targetClassIds,
		columnIds,
		linkTeachers: input.linkTeachers !== false
	};
}).handler(copyBookColumns_createServerFn_handler, async ({ context, data }) => {
	const sql = await adminSql(context.userId);
	const columns = await sql`
      select id, title, kind, max_score, weight, assessed_on, visible_on
      from assessments
      where class_id = ${data.classId} and subject_id = ${data.subjectId} and period_id = ${data.periodId}
        and id = any(${data.columnIds}::text[])
    `;
	if (columns.length === 0) throw new Error("Die kolommen zitten niet in dit puntenboek.");
	const teachers = data.linkTeachers ? await sql`
          select ts.teacher_id
          from teacher_subject_classes tsc
          join teacher_subjects ts on ts.id = tsc.teacher_subject_id
          where tsc.class_id = ${data.classId} and ts.subject_id = ${data.subjectId}
        ` : [];
	let made = 0;
	let skipped = 0;
	for (const classId of data.targetClassIds) {
		if (classId === data.classId) continue;
		if (!(await sql`select id from school_classes where id = ${classId} limit 1`)[0]) continue;
		for (const column of columns) {
			const when = day(column.assessed_on);
			if ((await sql`
          select id from assessments
          where class_id = ${classId} and subject_id = ${data.subjectId} and period_id = ${data.periodId}
            and lower(title) = lower(${column.title}) and kind = ${column.kind} and assessed_on = ${when}
          limit 1
        `)[0]) {
				skipped += 1;
				continue;
			}
			const id = crypto.randomUUID();
			await sql`
          insert into assessments (id, class_id, subject_id, teacher_id, period_id, title, kind, max_score, weight, assessed_on, visible_on)
          values (${id}, ${classId}, ${data.subjectId}, ${null}, ${data.periodId}, ${column.title}, ${column.kind}, ${num(column.max_score)}, ${num(column.weight)}, ${when}, ${day(column.visible_on) || null})
        `;
			await sql`insert into item_goals (item_id, goal_id, plan_id, plan_version) select ${id}, goal_id, plan_id, plan_version from item_goals where item_id = ${column.id}`;
			made += 1;
		}
		for (const teacher of teachers) await linkTeacher(sql, classId, data.subjectId, teacher.teacher_id);
	}
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "punten",
		action: "kolommen gekopieerd",
		target: data.subjectId,
		detail: `${made} nieuw, ${skipped} bestonden al`
	});
	return `${made} kolommen gekopieerd, zonder punten.${skipped ? ` ${skipped} bestonden al en zijn overgeslagen.` : ""}${data.linkTeachers ? " Dezelfde collega’s zijn mee gekoppeld." : ""}`;
});
async function carryOne(sql, studentId, toClassId, subjectId, periodId) {
	const rows = await sql`
    select a.id, a.period_id, a.title, a.kind, a.max_score, a.weight, a.assessed_on, a.visible_on,
           e.score, e.comment, e.status, e.letter
    from score_entries e
    join assessments a on a.id = e.assessment_id
    where e.student_id = ${studentId}
      and a.subject_id = ${subjectId}
      and a.class_id <> ${toClassId}
      and (${periodId} = '' or a.period_id = ${periodId})
      and (e.score is not null or e.status <> '' or e.letter <> '')
  `;
	let copied = 0;
	let skipped = 0;
	let created = 0;
	for (const row of rows) {
		const when = day(row.assessed_on);
		let assessmentId = (await sql`
      select id from assessments
      where class_id = ${toClassId} and subject_id = ${subjectId} and period_id = ${row.period_id}
        and lower(title) = lower(${row.title}) and kind = ${row.kind} and assessed_on = ${when}
      limit 1
    `)[0]?.id ?? "";
		if (!assessmentId) {
			assessmentId = crypto.randomUUID();
			await sql`
        insert into assessments (id, class_id, subject_id, teacher_id, period_id, title, kind, max_score, weight, assessed_on, visible_on)
        values (${assessmentId}, ${toClassId}, ${subjectId}, ${null}, ${row.period_id}, ${row.title}, ${row.kind}, ${num(row.max_score)}, ${num(row.weight)}, ${when}, ${day(row.visible_on) || null})
      `;
			await sql`insert into item_goals (item_id, goal_id, plan_id, plan_version) select ${assessmentId}, goal_id, plan_id, plan_version from item_goals where item_id = ${row.id}`;
			created += 1;
		}
		const existing = await sql`
      select score, status, letter from score_entries where assessment_id = ${assessmentId} and student_id = ${studentId} limit 1
    `;
		if (existing[0] && (existing[0].score !== null && existing[0].score !== void 0 || (existing[0].status ?? "") !== "" || (existing[0].letter ?? "") !== "")) {
			skipped += 1;
			continue;
		}
		await sql`
      insert into score_entries (id, assessment_id, student_id, score, comment, status, letter)
      values (${crypto.randomUUID()}, ${assessmentId}, ${studentId}, ${row.score}, ${row.comment ?? ""}, ${row.status ?? ""}, ${row.letter ?? ""})
      on conflict (assessment_id, student_id) do update
        set score = excluded.score, comment = excluded.comment, status = excluded.status, letter = excluded.letter
    `;
		copied += 1;
	}
	return {
		copied,
		skipped,
		created
	};
}
function carryText(result, where) {
	return `${result.copied} punten staan nu op ${where}.${result.created ? ` ${result.created} kolommen zijn aangemaakt.` : ""}${result.skipped ? ` ${result.skipped} stonden er al en zijn niet overschreven.` : ""} De oude klas bewaart een kopie, maar het rapport volgt de klas waar de leerling nu zit.`;
}
var carryPupilMarks_createServerFn_handler = createServerRpc({
	id: "8821554a50338e831661c72c08c6d0fe209bf5fb13d2712fd459c2e960879ba0",
	name: "carryPupilMarks",
	filename: "src/features/scores/books.ts"
}, (opts) => carryPupilMarks.__executeServer(opts));
var carryPupilMarks = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	studentId: idOf(input.studentId, "Leerling"),
	toClassId: idOf(input.toClassId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak"),
	periodId: typeof input.periodId === "string" && input.periodId.length >= 8 ? input.periodId : ""
})).handler(carryPupilMarks_createServerFn_handler, async ({ context, data }) => {
	const sql = await adminSql(context.userId);
	const pupil = await sql`
      select first_name, last_name, class_id from students where id = ${data.studentId} limit 1
    `;
	if (!pupil[0]) throw new Error("Die leerling bestaat niet.");
	if (pupil[0].class_id !== data.toClassId) throw new Error("Zet de leerling eerst in de klas waar het rapport hoort.");
	const klass = await sql`select name from school_classes where id = ${data.toClassId} limit 1`;
	const result = await carryOne(sql, data.studentId, data.toClassId, data.subjectId, data.periodId);
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "punten",
		action: "punten meegenomen",
		target: `${pupil[0].first_name} ${pupil[0].last_name}`,
		detail: `${result.copied} naar ${klass[0]?.name ?? "klas"}`
	});
	return carryText(result, klass[0]?.name ?? "de klas");
});
var carryClassMarks_createServerFn_handler = createServerRpc({
	id: "b0b8500e810dccf430951e986661f93b6236a87116609c8211442a0b2e1012b8",
	name: "carryClassMarks",
	filename: "src/features/scores/books.ts"
}, (opts) => carryClassMarks.__executeServer(opts));
var carryClassMarks = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	classId: idOf(input.classId, "Klas"),
	subjectId: idOf(input.subjectId, "Vak")
})).handler(carryClassMarks_createServerFn_handler, async ({ context, data }) => {
	const sql = await adminSql(context.userId);
	const pupils = await sql`
      select distinct s.id
      from students s
      join score_entries e on e.student_id = s.id
      join assessments a on a.id = e.assessment_id
      where s.class_id = ${data.classId}
        and a.subject_id = ${data.subjectId}
        and a.class_id <> ${data.classId}
        and (e.score is not null or e.status <> '' or e.letter <> '')
    `;
	const total = {
		copied: 0,
		skipped: 0,
		created: 0
	};
	for (const pupil of pupils) {
		const part = await carryOne(sql, pupil.id, data.classId, data.subjectId, "");
		total.copied += part.copied;
		total.skipped += part.skipped;
		total.created += part.created;
	}
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "punten",
		action: "punten meegenomen",
		target: data.classId,
		detail: `${total.copied} punten, ${pupils.length} leerlingen`
	});
	return carryText(total, "deze klas");
});
var mergeSubjects_createServerFn_handler = createServerRpc({
	id: "f0a4d87cb9b2a39059372eae6fed11ea1d8cbc6aeddd9c9c6898962327c4ebf9",
	name: "mergeSubjects",
	filename: "src/features/scores/books.ts"
}, (opts) => mergeSubjects.__executeServer(opts));
var mergeSubjects = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	keepId: idOf(input.keepId, "Vak"),
	dropId: idOf(input.dropId, "Vak"),
	confirmName: plain(input.confirmName, 60)
})).handler(mergeSubjects_createServerFn_handler, async ({ context, data }) => {
	if (data.keepId === data.dropId) throw new Error("Kies twee verschillende vakken.");
	const sql = await adminSql(context.userId);
	const keep = await sql`select name from subjects where id = ${data.keepId} limit 1`;
	const drop = await sql`select name from subjects where id = ${data.dropId} limit 1`;
	if (!keep[0] || !drop[0]) throw new Error("Een van de vakken bestaat niet meer.");
	if (data.confirmName.toLowerCase() !== drop[0].name.toLowerCase()) throw new Error("Typ de naam van het vak dat verdwijnt.");
	await sql`update assessments set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
	await sql`update schedule_slots set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
	await sql`update course_posts set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
	await sql`update course_folders set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
	await sql`update course_tasks set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
	await sql`update course_quizzes set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
	await sql`update course_links set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
	await sql`
      update subject_comments as d
      set subject_id = ${data.keepId}
      where d.subject_id = ${data.dropId}
        and not exists (
          select 1 from subject_comments k
          where k.period_id = d.period_id and k.student_id = d.student_id and k.subject_id = ${data.keepId}
        )
    `;
	await sql`delete from subject_comments where subject_id = ${data.dropId}`;
	const assignments = await sql`select id, teacher_id from teacher_subjects where subject_id = ${data.dropId}`;
	for (const row of assignments) {
		const twin = await sql`select id from teacher_subjects where teacher_id = ${row.teacher_id} and subject_id = ${data.keepId} limit 1`;
		if (twin[0]) {
			const classes = await sql`select class_id from teacher_subject_classes where teacher_subject_id = ${row.id}`;
			for (const item of classes) await sql`
            insert into teacher_subject_classes (teacher_subject_id, class_id)
            values (${twin[0].id}, ${item.class_id})
            on conflict do nothing
          `;
			await sql`delete from teacher_subjects where id = ${row.id}`;
		} else await sql`update teacher_subjects set subject_id = ${data.keepId} where id = ${row.id}`;
	}
	if ((await sql`select subject_id from score_rules where subject_id = ${data.keepId} limit 1`)[0]) await sql`delete from score_rules where subject_id = ${data.dropId}`;
	else await sql`update score_rules set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
	const classRules = await sql`select class_id from score_rule_classes where subject_id = ${data.dropId}`;
	for (const row of classRules) if ((await sql`
        select class_id from score_rule_classes where class_id = ${row.class_id} and subject_id = ${data.keepId} limit 1
      `)[0]) await sql`delete from score_rule_classes where class_id = ${row.class_id} and subject_id = ${data.dropId}`;
	else await sql`update score_rule_classes set subject_id = ${data.keepId} where class_id = ${row.class_id} and subject_id = ${data.dropId}`;
	const flags = await sql`select class_id from report_subject_flags where subject_id = ${data.dropId}`;
	for (const row of flags) if ((await sql`
        select class_id from report_subject_flags where class_id = ${row.class_id} and subject_id = ${data.keepId} limit 1
      `)[0]) await sql`delete from report_subject_flags where class_id = ${row.class_id} and subject_id = ${data.dropId}`;
	else await sql`update report_subject_flags set subject_id = ${data.keepId} where class_id = ${row.class_id} and subject_id = ${data.dropId}`;
	await sql`delete from subjects where id = ${data.dropId}`;
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "punten",
		action: "vakken samengevoegd",
		target: keep[0].name,
		detail: `${drop[0].name} verdwijnt`
	});
	return `${drop[0].name} is samengevoegd met ${keep[0].name}. Punten, rooster en rapportcommentaar volgen het vak dat blijft.`;
});
//#endregion
export { carryClassMarks_createServerFn_handler, carryPupilMarks_createServerFn_handler, clearClassRule_createServerFn_handler, copyBookColumns_createServerFn_handler, createScoreBook_createServerFn_handler, getScoreBookDesk_createServerFn_handler, linkBookTeacher_createServerFn_handler, listScoreBooks_createServerFn_handler, mergeSubjects_createServerFn_handler, saveBookColumn_createServerFn_handler, saveClassRule_createServerFn_handler, setBookOnReport_createServerFn_handler, unlinkBookTeacher_createServerFn_handler };

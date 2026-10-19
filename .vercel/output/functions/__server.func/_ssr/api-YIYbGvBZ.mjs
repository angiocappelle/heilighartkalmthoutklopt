import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-B1gsLvHQ.mjs";
import { requireAdmin } from "./access-BRndUhJF.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { t as ensureSchoolSchema } from "./schema-aqmZGLwV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-YIYbGvBZ.js
var classes = [{
	id: "demo-class-1a",
	name: "Voorbeeld 1A"
}, {
	id: "demo-class-2b",
	name: "Voorbeeld 2B"
}];
var teachers = [
	{
		id: "demo-teacher-jef",
		first: "Jef",
		last: "De Smet",
		email: "jef.desmet@voorbeeld.klopt",
		code: "VBJEF"
	},
	{
		id: "demo-teacher-lie",
		first: "Lie",
		last: "Maes",
		email: "lie.maes@voorbeeld.klopt",
		code: "VBLIE"
	},
	{
		id: "demo-teacher-nat",
		first: "Nat",
		last: "Coppens",
		email: "nat.coppens@voorbeeld.klopt",
		code: "VBNAT"
	}
];
var students = [
	{
		id: "demo-student-jef",
		first: "Jef",
		last: "Peeters",
		number: "VB-1001",
		classId: "demo-class-1a",
		email: "jef.peeters@voorbeeld.klopt"
	},
	{
		id: "demo-student-lina",
		first: "Lina",
		last: "Aerts",
		number: "VB-1002",
		classId: "demo-class-1a",
		email: "lina.aerts@voorbeeld.klopt"
	},
	{
		id: "demo-student-noah",
		first: "Noah",
		last: "Vermeulen",
		number: "VB-1003",
		classId: "demo-class-1a",
		email: "noah.vermeulen@voorbeeld.klopt"
	},
	{
		id: "demo-student-amelie",
		first: "Amelie",
		last: "Claes",
		number: "VB-1004",
		classId: "demo-class-1a",
		email: "amelie.claes@voorbeeld.klopt"
	},
	{
		id: "demo-student-milan",
		first: "Milan",
		last: "Jacobs",
		number: "VB-2001",
		classId: "demo-class-2b",
		email: "milan.jacobs@voorbeeld.klopt"
	},
	{
		id: "demo-student-emma",
		first: "Emma",
		last: "Willems",
		number: "VB-2002",
		classId: "demo-class-2b",
		email: "emma.willems@voorbeeld.klopt"
	},
	{
		id: "demo-student-louis",
		first: "Louis",
		last: "Hendrickx",
		number: "VB-2003",
		classId: "demo-class-2b",
		email: "louis.hendrickx@voorbeeld.klopt"
	},
	{
		id: "demo-student-nora",
		first: "Nora",
		last: "Simons",
		number: "VB-2004",
		classId: "demo-class-2b",
		email: "nora.simons@voorbeeld.klopt"
	}
];
var subjects = [
	{
		id: "demo-subject-wis",
		name: "Wiskunde"
	},
	{
		id: "demo-subject-ned",
		name: "Nederlands"
	},
	{
		id: "demo-subject-tec",
		name: "Techniek"
	}
];
var links = [
	{
		id: "demo-ts-jef-wis",
		teacherId: "demo-teacher-jef",
		subject: "Wiskunde",
		classes: ["demo-class-1a", "demo-class-2b"]
	},
	{
		id: "demo-ts-lie-ned",
		teacherId: "demo-teacher-lie",
		subject: "Nederlands",
		classes: ["demo-class-1a", "demo-class-2b"]
	},
	{
		id: "demo-ts-nat-tec",
		teacherId: "demo-teacher-nat",
		subject: "Techniek",
		classes: ["demo-class-1a", "demo-class-2b"]
	}
];
var slots = [
	{
		id: "demo-slot-1",
		classId: "demo-class-1a",
		teacherId: "demo-teacher-jef",
		subject: "Wiskunde",
		room: "B12",
		day: 1,
		period: 1
	},
	{
		id: "demo-slot-2",
		classId: "demo-class-1a",
		teacherId: "demo-teacher-lie",
		subject: "Nederlands",
		room: "B12",
		day: 1,
		period: 2
	},
	{
		id: "demo-slot-3",
		classId: "demo-class-1a",
		teacherId: "demo-teacher-nat",
		subject: "Techniek",
		room: "C04",
		day: 2,
		period: 1
	},
	{
		id: "demo-slot-4",
		classId: "demo-class-1a",
		teacherId: "demo-teacher-jef",
		subject: "Wiskunde",
		room: "B12",
		day: 3,
		period: 3
	},
	{
		id: "demo-slot-5",
		classId: "demo-class-1a",
		teacherId: "demo-teacher-lie",
		subject: "Nederlands",
		room: "B12",
		day: 4,
		period: 2
	},
	{
		id: "demo-slot-6",
		classId: "demo-class-2b",
		teacherId: "demo-teacher-nat",
		subject: "Techniek",
		room: "C04",
		day: 1,
		period: 1
	},
	{
		id: "demo-slot-7",
		classId: "demo-class-2b",
		teacherId: "demo-teacher-jef",
		subject: "Wiskunde",
		room: "A03",
		day: 2,
		period: 2
	},
	{
		id: "demo-slot-8",
		classId: "demo-class-2b",
		teacherId: "demo-teacher-lie",
		subject: "Nederlands",
		room: "A03",
		day: 3,
		period: 1
	},
	{
		id: "demo-slot-9",
		classId: "demo-class-2b",
		teacherId: "demo-teacher-nat",
		subject: "Techniek",
		room: "C04",
		day: 4,
		period: 3
	},
	{
		id: "demo-slot-10",
		classId: "demo-class-2b",
		teacherId: "demo-teacher-jef",
		subject: "Wiskunde",
		room: "A03",
		day: 5,
		period: 1
	}
];
var tests = [
	{
		id: "demo-as-breuken",
		classId: "demo-class-1a",
		subject: "Wiskunde",
		teacherId: "demo-teacher-jef",
		title: "Toets breuken",
		kind: "test",
		scores: [
			14,
			8.5,
			16,
			11
		]
	},
	{
		id: "demo-as-dictee",
		classId: "demo-class-1a",
		subject: "Nederlands",
		teacherId: "demo-teacher-lie",
		title: "Dictee",
		kind: "task",
		scores: [
			17,
			12,
			9,
			15
		]
	},
	{
		id: "demo-as-stroom",
		classId: "demo-class-2b",
		subject: "Techniek",
		teacherId: "demo-teacher-nat",
		title: "Toets stroomkring",
		kind: "test",
		scores: [
			13,
			18,
			7,
			12.5
		]
	}
];
async function clearDemo(sql) {
	await sql`delete from score_entries where id like 'demo-%' or student_id like 'demo-%' or assessment_id like 'demo-%'`;
	await sql`delete from assessments where id like 'demo-%' or class_id like 'demo-%'`;
	await sql`delete from subject_comments where student_id like 'demo-%'`;
	await sql`delete from class_tutors where class_id like 'demo-%' or teacher_id like 'demo-%'`;
	await sql`delete from report_cards where student_id like 'demo-%' or period_id like 'demo-%'`;
	await sql`delete from attendance_rolls where class_id like 'demo-%'`;
	await sql`delete from schedule_slots where id like 'demo-%' or class_id like 'demo-%'`;
	await sql`delete from planner_items where id like 'demo-%' or class_id like 'demo-%'`;
	await sql`delete from teacher_subject_classes where teacher_subject_id like 'demo-%' or class_id like 'demo-%'`;
	await sql`delete from teacher_subjects where id like 'demo-%' or teacher_id like 'demo-%'`;
	await sql`delete from care_notes where student_id like 'demo-%'`;
	await sql`delete from care_measures where student_id like 'demo-%'`;
	await sql`delete from absence_notices where student_id like 'demo-%'`;
	await sql`delete from guardians where student_id like 'demo-%'`;
	await sql`delete from students where id like 'demo-%'`;
	await sql`delete from teachers where id like 'demo-%'`;
	await sql`delete from evaluation_periods where id like 'demo-%'`;
	await sql`delete from subjects where id like 'demo-%' and not exists (select 1 from teacher_subjects ts where ts.subject_id = subjects.id) and not exists (select 1 from assessments a where a.subject_id = subjects.id)`;
	await sql`delete from school_classes where id like 'demo-%'`;
	await sql`update user_settings set preview_kind = '', preview_id = '' where preview_id like 'demo-%'`;
}
async function assertFree(sql) {
	const classHit = await sql`
    select name from school_classes where id not like 'demo-%' and lower(name) in ('voorbeeld 1a', 'voorbeeld 2b') limit 1
  `;
	if (classHit[0]) throw new Error(`Er is al een echte klas ${classHit[0].name}. Hernoem die eerst, of de voorbeelddata kan niet apart gewist worden.`);
	const studentHit = await sql`
    select student_number from students where id not like 'demo-%' and student_number like 'VB-%' limit 1
  `;
	if (studentHit[0]) throw new Error(`Leerlingnummer ${studentHit[0].student_number} is al in gebruik buiten de voorbeelddata.`);
	const teacherHit = await sql`
    select code from teachers where id not like 'demo-%' and upper(code) in ('VBJEF', 'VBLIE', 'VBNAT') limit 1
  `;
	if (teacherHit[0]) throw new Error(`Untis-code ${teacherHit[0].code} hoort al bij een echte leerkracht.`);
	const mailHit = await sql`
    select email from teachers where id not like 'demo-%' and lower(email) like '%@voorbeeld.klopt' limit 1
  `;
	if (mailHit[0]) throw new Error(`Het adres ${mailHit[0].email} is al in gebruik.`);
}
function portrait(first, last, hue) {
	const letters = `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" fill="hsl(${hue % 360} 42% 36%)"/><text x="120" y="142" text-anchor="middle" font-size="88" font-family="Arial,sans-serif" fill="white">${letters}</text></svg>`;
	return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
async function subjectId(sql, name, demoId) {
	const existing = await sql`select id from subjects where lower(name) = lower(${name}) limit 1`;
	if (existing[0]) return existing[0].id;
	await sql`insert into subjects (id, name) values (${demoId}, ${name}) on conflict (id) do nothing`;
	return demoId;
}
var getDemoState_createServerFn_handler = createServerRpc({
	id: "4394f18f92da8e47c1140fc0b899e697a88ee6086e4950d3942dcf83e5f7f4c1",
	name: "getDemoState",
	filename: "src/features/demo/api.ts"
}, (opts) => getDemoState.__executeServer(opts));
var getDemoState = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getDemoState_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const rows = await (await requireAdmin(context.userId))`
      select
        (select count(*) from students where id like 'demo-%') as students,
        (select count(*) from teachers where id like 'demo-%') as teachers
    `;
	const studentsCount = Number(rows[0]?.students ?? 0);
	const teachersCount = Number(rows[0]?.teachers ?? 0);
	return {
		loaded: studentsCount + teachersCount > 0,
		students: studentsCount,
		teachers: teachersCount
	};
});
var loadDemoSchool_createServerFn_handler = createServerRpc({
	id: "20d6797ae9a8b626fb41de131ba452311b6f536738b07dc1629d050a125b7240",
	name: "loadDemoSchool",
	filename: "src/features/demo/api.ts"
}, (opts) => loadDemoSchool.__executeServer(opts));
var loadDemoSchool = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(loadDemoSchool_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	await assertFree(sql);
	await clearDemo(sql);
	for (const item of classes) await sql`insert into school_classes (id, name) values (${item.id}, ${item.name})`;
	for (const item of teachers) await sql`insert into teachers (id, first_name, last_name, email, code) values (${item.id}, ${item.first}, ${item.last}, ${item.email}, ${item.code})`;
	await sql`update school_classes set grade = '1' where id = 'demo-class-1a'`;
	await sql`update school_classes set grade = '2' where id = 'demo-class-2b'`;
	await sql`insert into class_tutors (class_id, slot, teacher_id) values ('demo-class-1a', 1, 'demo-teacher-jef')`;
	await sql`insert into class_tutors (class_id, slot, teacher_id) values ('demo-class-1a', 2, 'demo-teacher-lie')`;
	await sql`insert into class_tutors (class_id, slot, teacher_id) values ('demo-class-2b', 1, 'demo-teacher-nat')`;
	for (const item of students) await sql`insert into students (id, first_name, last_name, student_number, class_id, email, photo) values (${item.id}, ${item.first}, ${item.last}, ${item.number}, ${item.classId}, ${item.email}, ${portrait(item.first, item.last, item.id.length * 37)})`;
	const subjectIds = /* @__PURE__ */ new Map();
	for (const item of subjects) subjectIds.set(item.name, await subjectId(sql, item.name, item.id));
	for (const item of links) {
		const subject = subjectIds.get(item.subject);
		if (!subject) continue;
		await sql`insert into teacher_subjects (id, teacher_id, subject_id) values (${item.id}, ${item.teacherId}, ${subject})`;
		for (const classId of item.classes) await sql`insert into teacher_subject_classes (teacher_subject_id, class_id) values (${item.id}, ${classId})`;
	}
	for (const item of slots) {
		const teacher = teachers.find((person) => person.id === item.teacherId);
		await sql`
        insert into schedule_slots (id, class_id, subject_id, teacher_id, subject_label, teacher_label, room, day_of_week, period)
        values (${item.id}, ${item.classId}, ${subjectIds.get(item.subject) ?? null}, ${item.teacherId}, ${item.subject}, ${teacher ? `${teacher.first} ${teacher.last}` : ""}, ${item.room}, ${item.day}, ${item.period})
      `;
	}
	await sql`
      insert into evaluation_periods (id, name, starts_on, ends_on, published)
      values ('demo-period-t1', 'Voorbeeld trimester', '2026-09-01', '2026-12-20', false)
    `;
	const classStudents = (classId) => students.filter((item) => item.classId === classId);
	for (const test of tests) {
		const subject = subjectIds.get(test.subject);
		if (!subject) continue;
		await sql`
        insert into assessments (id, class_id, subject_id, teacher_id, period_id, title, kind, max_score, weight, assessed_on)
        values (${test.id}, ${test.classId}, ${subject}, ${test.teacherId}, 'demo-period-t1', ${test.title}, ${test.kind}, 20, 1, '2026-10-08')
      `;
		const people = classStudents(test.classId);
		for (let index = 0; index < people.length; index += 1) {
			const student = people[index];
			const score = test.scores[index];
			if (!student || score === void 0) continue;
			await sql`
          insert into score_entries (id, assessment_id, student_id, score, comment)
          values (${`demo-sc-${index}-${test.id}`}, ${test.id}, ${student.id}, ${score}, '')
        `;
		}
	}
	return {
		students: students.length,
		teachers: teachers.length,
		scores: tests.length
	};
});
var wipeDemoSchool_createServerFn_handler = createServerRpc({
	id: "da9c095a57d3834429767e92e9198937c4a93b9bc17443c844be1742ecf8cf17",
	name: "wipeDemoSchool",
	filename: "src/features/demo/api.ts"
}, (opts) => wipeDemoSchool.__executeServer(opts));
var wipeDemoSchool = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(wipeDemoSchool_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const before = await sql`
      select (select count(*) from students where id like 'demo-%') + (select count(*) from teachers where id like 'demo-%') as total
    `;
	await clearDemo(sql);
	return { removed: Number(before[0]?.total ?? 0) };
});
//#endregion
export { getDemoState_createServerFn_handler, loadDemoSchool_createServerFn_handler, wipeDemoSchool_createServerFn_handler };

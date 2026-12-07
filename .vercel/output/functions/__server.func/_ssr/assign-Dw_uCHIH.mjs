import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { t as assertStaffMfa } from "./api-ZSM84B0G.mjs";
import { r as readLens } from "./lens-C9vCe8Yd.mjs";
import { t as ensureSchoolSchema } from "./schema-BQiqpyFS.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assign-Dw_uCHIH.js
function cleanName(value) {
	if (typeof value !== "string") throw new Error("Vak ontbreekt.");
	const name = value.trim().replace(/\s+/g, " ");
	if (name.length < 1 || name.length > 60) throw new Error("Vak is ongeldig.");
	return name;
}
function cleanId(value, label) {
	if (typeof value !== "string") throw new Error(`${label} ontbreekt.`);
	const id = value.trim();
	if (id.length < 4 || id.length > 80) throw new Error(`${label} ontbreekt.`);
	return id;
}
async function openSql() {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	return getSql();
}
async function teacherOf(sql, userId) {
	const lens = await readLens(sql, userId);
	if (lens?.kind === "student" || lens?.kind === "parent") return null;
	const teacherId = lens?.kind === "teacher" ? lens.personId : (await sql`select id from teachers where user_id = ${userId} limit 1`)[0]?.id;
	if (!teacherId) return null;
	const row = (await sql`
    select id, first_name, last_name from teachers where id = ${teacherId} limit 1
  `)[0];
	if (!row) return null;
	return {
		teacherId: row.id,
		name: `${row.first_name} ${row.last_name}`.trim(),
		forSomeoneElse: lens?.kind === "teacher"
	};
}
async function requireTeacher(userId) {
	const sql = await openSql();
	await assertStaffMfa(sql, userId);
	const teacher = await teacherOf(sql, userId);
	if (!teacher) throw new Error("Dit scherm is voor een leerkracht.");
	return {
		sql,
		teacherId: teacher.teacherId
	};
}
async function ownSubject(sql, teacherId, assignmentId) {
	const rows = await sql`
    select id, subject_id from teacher_subjects
    where id = ${assignmentId} and teacher_id = ${teacherId}
    limit 1
  `;
	if (!rows[0]) throw new Error("Dit vak staat niet bij jou.");
	return rows[0];
}
async function openClass(sql, classId) {
	if (!(await sql`select id from school_classes where id = ${classId} and closed_on = '' limit 1`)[0]) throw new Error("Die klas bestaat niet.");
}
var getMyTeaching_createServerFn_handler = createServerRpc({
	id: "8c65c6321fec2aeabfacef2ffa1daffc8bcc0f2a98da79085afaa7f61aa64a9c",
	name: "getMyTeaching",
	filename: "src/features/courses/assign.ts"
}, (opts) => getMyTeaching.__executeServer(opts));
var getMyTeaching = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMyTeaching_createServerFn_handler, async ({ context }) => {
	const sql = await openSql();
	if ((await readLens(sql, context.userId))?.kind === "student") return {
		ready: false,
		note: "Je bekijkt een leerling. Klassen en collega's horen bij een leerkracht."
	};
	const teacher = await teacherOf(sql, context.userId);
	if (!teacher) return {
		ready: false,
		note: "Dit scherm is voor een leerkracht. Koppel je account bij Leerkrachten, of bekijk de site als die leerkracht."
	};
	const [subjectRows, classRows, peopleRows, knownRows] = await Promise.all([
		sql`
        select ts.id, s.name
        from teacher_subjects ts
        join subjects s on s.id = ts.subject_id
        where ts.teacher_id = ${teacher.teacherId}
        order by s.name
      `,
		sql`select id, name from school_classes where closed_on = '' order by name`,
		sql`
        select id, first_name, last_name from teachers
        where id <> ${teacher.teacherId}
        order by last_name, first_name
      `,
		sql`select name from subjects order by name`
	]);
	const ids = subjectRows.map((row) => row.id);
	const classLinks = ids.length === 0 ? [] : await sql`
      select tsc.teacher_subject_id, c.id, c.name
      from teacher_subject_classes tsc
      join school_classes c on c.id = tsc.class_id
      where tsc.teacher_subject_id = any(${ids})
      order by c.name
    `;
	const colleagueRows = ids.length === 0 ? [] : await sql`
      select distinct mine.id as assignment_id, other_teacher.id as teacher_id, other_teacher.first_name, other_teacher.last_name
      from teacher_subjects mine
      join teacher_subject_classes my_class on my_class.teacher_subject_id = mine.id
      join teacher_subjects other on other.subject_id = mine.subject_id and other.teacher_id <> mine.teacher_id
      join teacher_subject_classes their_class on their_class.teacher_subject_id = other.id and their_class.class_id = my_class.class_id
      join teachers other_teacher on other_teacher.id = other.teacher_id
      where mine.teacher_id = ${teacher.teacherId}
    `;
	const byClass = /* @__PURE__ */ new Map();
	for (const row of classLinks) {
		const list = byClass.get(row.teacher_subject_id) ?? [];
		list.push({
			id: row.id,
			name: row.name
		});
		byClass.set(row.teacher_subject_id, list);
	}
	const byColleague = /* @__PURE__ */ new Map();
	for (const row of colleagueRows) {
		const list = byColleague.get(row.assignment_id) ?? [];
		list.push({
			id: row.teacher_id,
			name: `${row.first_name} ${row.last_name}`.trim()
		});
		byColleague.set(row.assignment_id, list);
	}
	const subjects = subjectRows.map((row) => ({
		id: row.id,
		name: row.name,
		classes: (byClass.get(row.id) ?? []).sort((a, b) => a.name.localeCompare(b.name, "nl", { numeric: true })),
		colleagues: (byColleague.get(row.id) ?? []).sort((a, b) => a.name.localeCompare(b.name, "nl"))
	}));
	return {
		ready: true,
		teacherName: teacher.name,
		forSomeoneElse: teacher.forSomeoneElse,
		subjects,
		classes: classRows.map((row) => ({
			id: row.id,
			name: row.name
		})).sort((a, b) => a.name.localeCompare(b.name, "nl", { numeric: true })),
		people: peopleRows.map((row) => ({
			id: row.id,
			name: `${row.first_name} ${row.last_name}`.trim()
		})),
		knownSubjects: knownRows.map((row) => row.name)
	};
});
var addMySubject_createServerFn_handler = createServerRpc({
	id: "0a42de0817a0c5213fd9e179898d9def0e4eab301334c1def6645f15fdb1a0cb",
	name: "addMySubject",
	filename: "src/features/courses/assign.ts"
}, (opts) => addMySubject.__executeServer(opts));
var addMySubject = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const classIds = [...new Set((input.classIds ?? []).map((id) => cleanId(id, "Klas")))];
	if (classIds.length < 1) throw new Error("Kies minstens één klas.");
	if (classIds.length > 80) throw new Error("Te veel klassen.");
	return {
		name: cleanName(input.name),
		classIds
	};
}).handler(addMySubject_createServerFn_handler, async ({ context, data }) => {
	const { sql, teacherId } = await requireTeacher(context.userId);
	for (const classId of data.classIds) await openClass(sql, classId);
	let subjectId = (await sql`select id from subjects where lower(name) = lower(${data.name}) limit 1`)[0]?.id;
	if (!subjectId) {
		subjectId = crypto.randomUUID();
		await sql`insert into subjects (id, name) values (${subjectId}, ${data.name})`;
	}
	if ((await sql`
      select id from teacher_subjects where teacher_id = ${teacherId} and subject_id = ${subjectId} limit 1
    `)[0]) throw new Error("Je geeft dat vak al. Voeg daar een klas aan toe.");
	const id = crypto.randomUUID();
	await sql`insert into teacher_subjects (id, teacher_id, subject_id) values (${id}, ${teacherId}, ${subjectId})`;
	for (const classId of data.classIds) await sql`insert into teacher_subject_classes (teacher_subject_id, class_id) values (${id}, ${classId}) on conflict do nothing`;
	return { id };
});
var addMyClass_createServerFn_handler = createServerRpc({
	id: "2ba33d9343752daf51355157da76276009ceb67898d75b0079345cc165f75a9a",
	name: "addMyClass",
	filename: "src/features/courses/assign.ts"
}, (opts) => addMyClass.__executeServer(opts));
var addMyClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	assignmentId: cleanId(input.assignmentId, "Vak"),
	classId: cleanId(input.classId, "Klas")
})).handler(addMyClass_createServerFn_handler, async ({ context, data }) => {
	const { sql, teacherId } = await requireTeacher(context.userId);
	await ownSubject(sql, teacherId, data.assignmentId);
	await openClass(sql, data.classId);
	await sql`
      insert into teacher_subject_classes (teacher_subject_id, class_id)
      values (${data.assignmentId}, ${data.classId})
      on conflict do nothing
    `;
});
var removeMyClass_createServerFn_handler = createServerRpc({
	id: "9e100861b03c3bef970e91a18148448421b2112813b19efe230a6876d3ad8a81",
	name: "removeMyClass",
	filename: "src/features/courses/assign.ts"
}, (opts) => removeMyClass.__executeServer(opts));
var removeMyClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	assignmentId: cleanId(input.assignmentId, "Vak"),
	classId: cleanId(input.classId, "Klas")
})).handler(removeMyClass_createServerFn_handler, async ({ context, data }) => {
	const { sql, teacherId } = await requireTeacher(context.userId);
	await ownSubject(sql, teacherId, data.assignmentId);
	await sql`delete from teacher_subject_classes where teacher_subject_id = ${data.assignmentId} and class_id = ${data.classId}`;
});
var addColleague_createServerFn_handler = createServerRpc({
	id: "fb1a6fd1f6ad6c8b40657284cbec03baa29882ebdc783efc25abb9de6efa071d",
	name: "addColleague",
	filename: "src/features/courses/assign.ts"
}, (opts) => addColleague.__executeServer(opts));
var addColleague = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	assignmentId: cleanId(input.assignmentId, "Vak"),
	teacherId: cleanId(input.teacherId, "Collega")
})).handler(addColleague_createServerFn_handler, async ({ context, data }) => {
	const { sql, teacherId } = await requireTeacher(context.userId);
	if (data.teacherId === teacherId) throw new Error("Je kan jezelf niet als collega toevoegen.");
	const mine = await ownSubject(sql, teacherId, data.assignmentId);
	if (!(await sql`select id from teachers where id = ${data.teacherId} limit 1`)[0]) throw new Error("Die collega bestaat niet.");
	const classes = await sql`select class_id from teacher_subject_classes where teacher_subject_id = ${mine.id}`;
	if (classes.length === 0) throw new Error("Hang eerst een klas aan dit vak.");
	let otherId = (await sql`
      select id from teacher_subjects where teacher_id = ${data.teacherId} and subject_id = ${mine.subject_id} limit 1
    `)[0]?.id;
	if (!otherId) {
		otherId = crypto.randomUUID();
		await sql`insert into teacher_subjects (id, teacher_id, subject_id) values (${otherId}, ${data.teacherId}, ${mine.subject_id})`;
	}
	for (const row of classes) await sql`
        insert into teacher_subject_classes (teacher_subject_id, class_id)
        values (${otherId}, ${row.class_id})
        on conflict do nothing
      `;
});
var removeColleague_createServerFn_handler = createServerRpc({
	id: "9c0fc67353857f2cb5077457d0e36924390c8d3042e04122b7da1a4eb64e8bd6",
	name: "removeColleague",
	filename: "src/features/courses/assign.ts"
}, (opts) => removeColleague.__executeServer(opts));
var removeColleague = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	assignmentId: cleanId(input.assignmentId, "Vak"),
	teacherId: cleanId(input.teacherId, "Collega")
})).handler(removeColleague_createServerFn_handler, async ({ context, data }) => {
	const { sql, teacherId } = await requireTeacher(context.userId);
	const mine = await ownSubject(sql, teacherId, data.assignmentId);
	const otherId = (await sql`
      select id from teacher_subjects where teacher_id = ${data.teacherId} and subject_id = ${mine.subject_id} limit 1
    `)[0]?.id;
	if (!otherId) return;
	await sql`
      delete from teacher_subject_classes
      where teacher_subject_id = ${otherId}
        and class_id in (select class_id from teacher_subject_classes where teacher_subject_id = ${mine.id})
    `;
	if (!(await sql`select class_id from teacher_subject_classes where teacher_subject_id = ${otherId} limit 1`)[0]) await sql`delete from teacher_subjects where id = ${otherId}`;
});
var dropMySubject_createServerFn_handler = createServerRpc({
	id: "20249626e4103ae64708402053d837f3fb8243ff01ed56aeb37bb9274370dd65",
	name: "dropMySubject",
	filename: "src/features/courses/assign.ts"
}, (opts) => dropMySubject.__executeServer(opts));
var dropMySubject = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => cleanId(id, "Vak")).handler(dropMySubject_createServerFn_handler, async ({ context, data }) => {
	const { sql, teacherId } = await requireTeacher(context.userId);
	await ownSubject(sql, teacherId, data);
	await sql`delete from teacher_subjects where id = ${data} and teacher_id = ${teacherId}`;
});
//#endregion
export { addColleague_createServerFn_handler, addMyClass_createServerFn_handler, addMySubject_createServerFn_handler, dropMySubject_createServerFn_handler, getMyTeaching_createServerFn_handler, removeColleague_createServerFn_handler, removeMyClass_createServerFn_handler };

import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-B1gsLvHQ.mjs";
import { requireAdmin } from "./access-BRndUhJF.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { t as ensureSchoolSchema } from "./schema-aqmZGLwV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-CZh5M4Pa.js
function cleanName(value, label, max = 80) {
	if (typeof value !== "string") throw new Error(`${label} ontbreekt.`);
	const name = value.trim().replace(/\s+/g, " ");
	if (name.length < 1 || name.length > max) throw new Error(`${label} is ongeldig.`);
	return name;
}
function cleanEmail(value) {
	if (typeof value !== "string") return "";
	const email = value.trim().toLowerCase();
	if (!email) return "";
	if (email.length > 120 || !email.includes("@") || email.startsWith("@") || email.endsWith("@")) throw new Error("E-mail is ongeldig.");
	return email;
}
function cleanCode(value) {
	if (typeof value !== "string" || !value.trim()) return "";
	const code = value.trim().toUpperCase().replace(/\s+/g, "");
	if (!/^[A-Z0-9]{2,12}$/.test(code)) throw new Error("De Untis-code is 2 tot 12 letters of cijfers.");
	return code;
}
function cleanId(value, label) {
	if (typeof value !== "string" || value.length < 8) throw new Error(`${label} ontbreekt.`);
	return value;
}
async function readBoard(sql) {
	const [teacherRows, linkRows, classRows, subjectRows, mfaRows] = await Promise.all([
		sql`select id, first_name, last_name, email, code, user_id from teachers order by last_name, first_name`,
		sql`
      select ts.id, ts.teacher_id, ts.subject_id, s.name as subject_name, tsc.class_id
      from teacher_subjects ts
      join subjects s on s.id = ts.subject_id
      left join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
    `,
		sql`select id, name from school_classes where closed_on = '' order by name`,
		sql`select id, name from subjects order by name`,
		sql`
      select m.user_id, u.email
      from mfa_secrets m
      join "user" u on u.id = m.user_id
      where m.enabled = true
    `
	]);
	const classes = classRows.map((row) => ({
		id: row.id,
		name: row.name
	})).sort((a, b) => a.name.localeCompare(b.name, "nl", { numeric: true }));
	const classOrder = new Map(classes.map((item, index) => [item.id, index]));
	const byTeacher = /* @__PURE__ */ new Map();
	for (const row of linkRows) {
		let subjects = byTeacher.get(row.teacher_id);
		if (!subjects) {
			subjects = /* @__PURE__ */ new Map();
			byTeacher.set(row.teacher_id, subjects);
		}
		let subject = subjects.get(row.id);
		if (!subject) {
			subject = {
				id: row.id,
				subjectId: row.subject_id,
				name: row.subject_name,
				classIds: []
			};
			subjects.set(row.id, subject);
		}
		if (row.class_id) subject.classIds.push(row.class_id);
	}
	const mfaIds = new Set(mfaRows.map((row) => row.user_id));
	const mfaEmails = new Set(mfaRows.map((row) => row.email.toLowerCase()).filter((email) => email.length > 0));
	return {
		teachers: teacherRows.map((row) => ({
			id: row.id,
			firstName: row.first_name,
			lastName: row.last_name,
			email: row.email,
			code: row.code ?? "",
			mfa: Boolean(row.user_id && mfaIds.has(row.user_id) || row.email && mfaEmails.has(row.email.toLowerCase())),
			subjects: [...byTeacher.get(row.id)?.values() ?? []].map((subject) => ({
				...subject,
				classIds: subject.classIds.sort((a, b) => (classOrder.get(a) ?? 0) - (classOrder.get(b) ?? 0))
			})).sort((a, b) => a.name.localeCompare(b.name, "nl"))
		})),
		classes,
		subjects: subjectRows.map((row) => ({
			id: row.id,
			name: row.name
		}))
	};
}
var getStaff_createServerFn_handler = createServerRpc({
	id: "0652ac6f87646cc4a64092fddc9cb8fec7544609f368fba321e4fdde2ea0e934",
	name: "getStaff",
	filename: "src/features/teachers/api.ts"
}, (opts) => getStaff.__executeServer(opts));
var getStaff = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getStaff_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	return readBoard(await requireAdmin(context.userId));
});
var saveTeacher_createServerFn_handler = createServerRpc({
	id: "43efeb04080b4b09e1cc09d2aac3608f9e00a96f626819a236dcd7efc5641f3e",
	name: "saveTeacher",
	filename: "src/features/teachers/api.ts"
}, (opts) => saveTeacher.__executeServer(opts));
var saveTeacher = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: input.id,
	firstName: cleanName(input.firstName, "Voornaam"),
	lastName: cleanName(input.lastName, "Achternaam"),
	email: cleanEmail(input.email),
	code: cleanCode(input.code)
})).handler(saveTeacher_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	if (data.email) {
		if ((await sql`
        select id from teachers where lower(email) = ${data.email} and id <> ${data.id ?? ""} limit 1
      `)[0]) throw new Error("Dat e-mailadres is al in gebruik.");
	}
	if (data.code) {
		if ((await sql`
        select id from teachers where lower(code) = lower(${data.code}) and id <> ${data.id ?? ""} limit 1
      `)[0]) throw new Error("Die Untis-code is al in gebruik.");
	}
	if (data.id) {
		cleanId(data.id, "Leerkracht");
		await sql`
        update teachers
        set first_name = ${data.firstName}, last_name = ${data.lastName}, email = ${data.email}, code = ${data.code}
        where id = ${data.id}
      `;
		return { id: data.id };
	}
	const id = crypto.randomUUID();
	await sql`
      insert into teachers (id, first_name, last_name, email, code)
      values (${id}, ${data.firstName}, ${data.lastName}, ${data.email}, ${data.code})
    `;
	return { id };
});
var deleteTeacher_createServerFn_handler = createServerRpc({
	id: "c6f2665c76ea83d99162d0c8b3131cb06d995830a2b4917c8f2a4ebe8ced3013",
	name: "deleteTeacher",
	filename: "src/features/teachers/api.ts"
}, (opts) => deleteTeacher.__executeServer(opts));
var deleteTeacher = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => cleanId(id, "Leerkracht")).handler(deleteTeacher_createServerFn_handler, async ({ context, data }) => {
	await (await requireAdmin(context.userId))`delete from teachers where id = ${data}`;
});
var saveAssignment_createServerFn_handler = createServerRpc({
	id: "45be44b9bdb2efc33c130c889d837808fcbc9064db394f3c2f68da5879c54f03",
	name: "saveAssignment",
	filename: "src/features/teachers/api.ts"
}, (opts) => saveAssignment.__executeServer(opts));
var saveAssignment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const classIds = [...new Set((input.classIds ?? []).filter((id) => typeof id === "string" && id.length >= 8))];
	if (classIds.length > 80) throw new Error("Te veel klassen.");
	return {
		teacherId: cleanId(input.teacherId, "Leerkracht"),
		assignmentId: input.assignmentId ? cleanId(input.assignmentId, "Vak") : null,
		subjectName: cleanName(input.subjectName, "Vak", 60),
		classIds
	};
}).handler(saveAssignment_createServerFn_handler, async ({ context, data }) => {
	const sql = await requireAdmin(context.userId);
	if (!(await sql`select id from teachers where id = ${data.teacherId}`)[0]) throw new Error("Die leerkracht bestaat niet.");
	for (const classId of data.classIds) if (!(await sql`select id from school_classes where id = ${classId}`)[0]) throw new Error("Een klas bestaat niet meer.");
	let subjectId = (await sql`select id from subjects where lower(name) = lower(${data.subjectName}) limit 1`)[0]?.id;
	if (!subjectId) {
		subjectId = crypto.randomUUID();
		await sql`insert into subjects (id, name) values (${subjectId}, ${data.subjectName})`;
	}
	const same = await sql`
      select id from teacher_subjects
      where teacher_id = ${data.teacherId} and subject_id = ${subjectId}
      limit 1
    `;
	if (same[0] && same[0].id !== data.assignmentId) throw new Error("Deze leerkracht heeft dat vak al.");
	let assignmentId = data.assignmentId;
	if (assignmentId) {
		if (!(await sql`
        select id from teacher_subjects where id = ${assignmentId} and teacher_id = ${data.teacherId}
      `)[0]) throw new Error("Die koppeling bestaat niet.");
		await sql`update teacher_subjects set subject_id = ${subjectId} where id = ${assignmentId}`;
	} else {
		assignmentId = crypto.randomUUID();
		await sql`
        insert into teacher_subjects (id, teacher_id, subject_id)
        values (${assignmentId}, ${data.teacherId}, ${subjectId})
      `;
	}
	await sql`delete from teacher_subject_classes where teacher_subject_id = ${assignmentId}`;
	for (const classId of data.classIds) await sql`
        insert into teacher_subject_classes (teacher_subject_id, class_id)
        values (${assignmentId}, ${classId})
      `;
	return { id: assignmentId };
});
var removeAssignment_createServerFn_handler = createServerRpc({
	id: "d190d7c911441983afd73710971f6a5caf298a354bb8df6ac83a796820a80da9",
	name: "removeAssignment",
	filename: "src/features/teachers/api.ts"
}, (opts) => removeAssignment.__executeServer(opts));
var removeAssignment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => cleanId(id, "Vak")).handler(removeAssignment_createServerFn_handler, async ({ context, data }) => {
	await (await requireAdmin(context.userId))`delete from teacher_subjects where id = ${data}`;
});
//#endregion
export { deleteTeacher_createServerFn_handler, getStaff_createServerFn_handler, removeAssignment_createServerFn_handler, saveAssignment_createServerFn_handler, saveTeacher_createServerFn_handler };

import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { requireAdmin } from "./access-jvvvPtOg.mjs";
import { t as ensureSchoolSchema } from "./schema-DW3vYcTN.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-DRUkV9p-.js
var LOAD_MAIL = "ictwatch+klopttest%@mail.grokbot.com";
function blockText(rows) {
	if (rows.length === 0) return null;
	const names = [...new Set(rows.map((row) => `${row.first_name} ${row.last_name}`.trim()))];
	return `Niet gewist. ${names.slice(0, 5).join(", ")}${names.length > 5 ? ` en ${names.length - 5} anderen` : ""} hangen nog aan ${[...new Set(rows.map((row) => row.why))].join(", ")}. Roosters, klassen, rapporten en oudercontact blijven staan. Maak die koppeling eerst los.`;
}
async function countLoadTestPurge(sql) {
	const rows = await sql`
    with doomed as (
      select id, user_id, email
      from teachers
      where (
        first_name like 'TEST-Load%'
        or last_name like 'TEST-Load%'
        or (first_name || ' ' || last_name) like 'TEST-Load%'
        or (last_name || ' ' || first_name) like 'TEST-Load%'
      )
      and email ilike ${LOAD_MAIL}
    ),
    linked as (
      select u.id
      from "user" u
      where u.id in (select user_id from doomed where user_id is not null)
         or lower(u.email) in (select lower(email) from doomed where email <> '')
    )
    select 'teachers' as label, count(*)::int as n from doomed
    union all select 'auth_users', count(*)::int from linked
    union all select 'auth_users_zelfde_mail', count(*)::int from "user" u where u.email ilike ${LOAD_MAIL}
    union all select 'sessions', count(*)::int from "session" s where s."userId" in (select id from linked)
    union all select 'accounts', count(*)::int from "account" a where a."userId" in (select id from linked)
    union all select 'messages', count(*)::int from messages m
      where m.sender_user_id in (select id from linked)
         or (m.sender_kind = 'teacher' and m.sender_person_id in (select id from doomed))
         or m.id in (select message_id from message_recipients where kind = 'teacher' and person_id in (select id from doomed))
         or m.id in (select message_id from mailbox where owner_kind = 'teacher' and owner_id in (select id from doomed))
    union all select 'message_files', count(*)::int from message_files f
      where f.message_id in (
        select m.id from messages m
        where m.sender_user_id in (select id from linked)
           or (m.sender_kind = 'teacher' and m.sender_person_id in (select id from doomed))
           or m.id in (select message_id from message_recipients where kind = 'teacher' and person_id in (select id from doomed))
           or m.id in (select message_id from mailbox where owner_kind = 'teacher' and owner_id in (select id from doomed))
      )
    union all select 'todos', count(*)::int from planner_items p
      where (p.audience = 'personal' or p.kind = 'personal')
        and (p.teacher_id in (select id from doomed) or p.owner_user_id in (select id from linked) or p.created_by in (select id from linked))
    union all select 'blocked_rooster', count(*)::int from schedule_slots where teacher_id in (select id from doomed)
    union all select 'blocked_klas', count(*)::int from class_tutors where teacher_id in (select id from doomed)
    union all select 'blocked_oudercontact', count(*)::int from (
      select teacher_id from contact_teachers where teacher_id in (select id from doomed)
      union all select teacher_id from contact_bookings where teacher_id in (select id from doomed)
      union all select teacher_id from contact_blocks where teacher_id in (select id from doomed)
      union all select teacher_id from contact_pause_requests where teacher_id in (select id from doomed)
    ) c
  `;
	return Object.fromEntries(rows.map((row) => [row.label, Number(row.n)]));
}
async function loadTestTeacherIds(sql) {
	return (await sql`
    select id from teachers
    where (
      first_name like 'TEST-Load%'
      or last_name like 'TEST-Load%'
      or (first_name || ' ' || last_name) like 'TEST-Load%'
      or (last_name || ' ' || first_name) like 'TEST-Load%'
    )
    and email ilike ${LOAD_MAIL}
  `).map((row) => row.id);
}
/** Wist leerkrachten, hun account, berichten, bijlagen en persoonlijke to do's. Eén transactie. */
async function purgeTeachers(sql, ids) {
	const unique = [...new Set(ids)];
	if (unique.length === 0) throw new Error("Kies minstens één leerkracht.");
	return sql.transaction(async (tx) => {
		const teachers = await tx`
      select id, user_id, email, first_name, last_name from teachers where id = any(${unique}::text[]) for update
    `;
		if (teachers.length !== unique.length) throw new Error("Een leerkracht bestaat niet meer. Niets is gewist.");
		const refused = blockText(await tx`
      select t.first_name, t.last_name, 'een rooster' as why
      from teachers t
      join schedule_slots s on s.teacher_id = t.id
      where t.id = any(${unique}::text[])
      union
      select t.first_name, t.last_name, 'een klas'
      from teachers t
      join class_tutors c on c.teacher_id = t.id
      where t.id = any(${unique}::text[])
      union
      select t.first_name, t.last_name, 'oudercontact'
      from teachers t
      where t.id = any(${unique}::text[])
        and (
          exists (select 1 from contact_teachers x where x.teacher_id = t.id)
          or exists (select 1 from contact_bookings x where x.teacher_id = t.id)
          or exists (select 1 from contact_blocks x where x.teacher_id = t.id)
          or exists (select 1 from contact_pause_requests x where x.teacher_id = t.id)
        )
    `);
		if (refused) throw new Error(refused);
		const users = await tx`
      select u.id, u.email
      from "user" u
      where (
        u.id in (select user_id from teachers where id = any(${unique}::text[]) and user_id is not null)
        or lower(u.email) in (select lower(email) from teachers where id = any(${unique}::text[]) and email <> '')
      )
      and not exists (select 1 from students s where s.user_id = u.id)
      and not exists (select 1 from guardians g where g.user_id = u.id)
      and not exists (select 1 from teachers t where t.user_id = u.id and not (t.id = any(${unique}::text[])))
    `;
		const userIds = users.map((row) => row.id);
		const emails = users.map((row) => row.email.toLowerCase()).filter(Boolean);
		if (userIds.length > 0) await tx`delete from messages where sender_user_id = any(${userIds}::text[])`;
		await tx`
      delete from messages
      where sender_kind = 'teacher' and sender_person_id = any(${unique}::text[])
    `;
		await tx`
      delete from messages
      where id in (
        select message_id from message_recipients
        where kind = 'teacher' and person_id = any(${unique}::text[])
      )
    `;
		await tx`
      delete from messages
      where id in (
        select message_id from mailbox
        where owner_kind = 'teacher' and owner_id = any(${unique}::text[])
      )
    `;
		await tx`
      delete from planner_items
      where (audience = 'personal' or kind = 'personal')
        and (
          teacher_id = any(${unique}::text[])
          or owner_user_id = any(${userIds}::text[])
          or created_by = any(${userIds}::text[])
        )
    `;
		await tx`update attendance_rolls set teacher_id = null where teacher_id = any(${unique}::text[])`;
		for (const table of [
			"course_posts",
			"course_folders",
			"course_tasks",
			"course_quizzes",
			"course_links"
		]) await tx.query(`update ${table} set owner_teacher_id = '' where owner_teacher_id = any($1::text[])`, [unique]);
		try {
			await tx`delete from teachers where id = any(${unique}::text[])`;
		} catch (error) {
			const message = error instanceof Error ? error.message : "";
			if (/foreign key|restrict|constraint/i.test(message)) throw new Error("Niet gewist. Een rooster, klas of oudercontact hangt nog aan deze leerkracht.");
			throw error;
		}
		if (userIds.length > 0) {
			await tx`delete from mfa_secrets where user_id = any(${userIds}::text[])`;
			await tx`delete from mfa_recovery where user_id = any(${userIds}::text[])`;
			await tx`delete from mfa_sessions where user_id = any(${userIds}::text[])`;
			await tx`delete from user_settings where user_id = any(${userIds}::text[])`;
			await tx`delete from staff_roles where user_id = any(${userIds}::text[])`;
			await tx`delete from calc_workspaces where user_id = any(${userIds}::text[])`;
			if (emails.length > 0) await tx`delete from password_resets where lower(email) = any(${emails}::text[])`;
			await tx`delete from "user" where id = any(${userIds}::text[])`;
		}
		return {
			teachers: teachers.length,
			users: userIds.length
		};
	});
}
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
	await purgeTeachers(await requireAdmin(context.userId), [data]);
});
var deleteTeachers_createServerFn_handler = createServerRpc({
	id: "6aa6fa856276f13134fb3b9fca19ff3dd7c2000e042c98cef06a8a061be9452c",
	name: "deleteTeachers",
	filename: "src/features/teachers/api.ts"
}, (opts) => deleteTeachers.__executeServer(opts));
var deleteTeachers = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((ids) => {
	if (!Array.isArray(ids) || ids.length === 0 || ids.length > 1e3) throw new Error("Kies minstens één leerkracht.");
	return [...new Set(ids.map((id) => cleanId(id, "Leerkracht")))];
}).handler(deleteTeachers_createServerFn_handler, async ({ context, data }) => {
	return purgeTeachers(await requireAdmin(context.userId), data);
});
var previewLoadTestPurge_createServerFn_handler = createServerRpc({
	id: "9a280d31e5d07df234a01c72364d51b7e98e857769d82d0a2c6dcfeff84f347f",
	name: "previewLoadTestPurge",
	filename: "src/features/teachers/api.ts"
}, (opts) => previewLoadTestPurge.__executeServer(opts));
var previewLoadTestPurge = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(previewLoadTestPurge_createServerFn_handler, async ({ context }) => {
	const sql = await requireAdmin(context.userId);
	return {
		counts: await countLoadTestPurge(sql),
		teachers: (await loadTestTeacherIds(sql)).length
	};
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
var importTeachers_createServerFn_handler = createServerRpc({
	id: "059c7362488adc8c9e4d2f10e1a4fc6689d95305339279f8f0f60e3fc06c17e7",
	name: "importTeachers",
	filename: "src/features/teachers/api.ts"
}, (opts) => importTeachers.__executeServer(opts));
var importTeachers = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((text) => {
	if (typeof text !== "string" || text.length < 2 || text.length > 15e5) throw new Error("Het bestand is leeg of te groot.");
	return text;
}).handler(importTeachers_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const matrix = splitTable(data);
	const head = (matrix[0] ?? []).map(fold);
	const at = (names) => head.findIndex((cell) => names.includes(cell));
	const firstAt = at(["voornaam", "firstname"]);
	const lastAt = at([
		"achternaam",
		"familienaam",
		"lastname"
	]);
	const emailAt = at(["email", "e-mail"]);
	const codeAt = at([
		"untiscode",
		"code",
		"afkorting",
		"leraarcode"
	]);
	const subjectAt = at(["vak", "subject"]);
	const classAt = at([
		"klas",
		"klasse",
		"class"
	]);
	if (firstAt < 0 || lastAt < 0) throw new Error("De koppen moeten voornaam en achternaam bevatten. Voeg untiscode, vak en klas toe als je die hebt.");
	let teachers = 0;
	let links = 0;
	for (const line of matrix.slice(1)) {
		const first = (line[firstAt] ?? "").trim();
		const last = (line[lastAt] ?? "").trim();
		if (!first || !last) continue;
		const email = emailAt >= 0 ? (line[emailAt] ?? "").trim().toLowerCase() : "";
		const code = codeAt >= 0 ? (line[codeAt] ?? "").trim().toUpperCase().replace(/\s+/g, "") : "";
		const subject = subjectAt >= 0 ? (line[subjectAt] ?? "").trim() : "";
		const className = classAt >= 0 ? (line[classAt] ?? "").trim() : "";
		const teacherId = await upsertTeacher(sql, first.slice(0, 80), last.slice(0, 80), email.includes("@") ? email.slice(0, 120) : "", code.slice(0, 12));
		teachers += 1;
		if (subject) {
			await linkTeacherClass(sql, teacherId, subject.slice(0, 60), className.slice(0, 32));
			links += 1;
		}
	}
	if (teachers === 0) throw new Error("Geen leerkrachten gevonden.");
	const { rebuildMailGroups } = await import("./groups-build-CMYzqPKl.mjs");
	await rebuildMailGroups(sql);
	return {
		teachers,
		links
	};
});
function fold(value) {
	return value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
}
function splitTable(text) {
	const source = text.replace(/^\uFEFF/, "");
	const first = source.split(/\r?\n/).find((line) => line.trim()) ?? "";
	const delimiter = (first.match(/;/g)?.length ?? 0) >= (first.match(/,/g)?.length ?? 0) ? ";" : ",";
	return source.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => line.split(delimiter).map((cell) => cell.trim().replace(/^"|"$/g, "")));
}
async function upsertTeacher(sql, first, last, email, code) {
	const byEmail = email ? await sql`select id from teachers where lower(email) = ${email} limit 1` : [];
	const byCode = !byEmail[0] && code ? await sql`select id from teachers where lower(code) = lower(${code}) limit 1` : [];
	const byName = !byEmail[0] && !byCode[0] ? await sql`select id from teachers where lower(first_name) = lower(${first}) and lower(last_name) = lower(${last}) limit 1` : [];
	const existing = byEmail[0]?.id ?? byCode[0]?.id ?? byName[0]?.id;
	if (existing) {
		await sql`
      update teachers
      set first_name = ${first}, last_name = ${last},
          email = case when ${email} = '' then email else ${email} end,
          code = case when ${code} = '' then code else ${code} end
      where id = ${existing}
    `;
		return existing;
	}
	const id = crypto.randomUUID();
	await sql`insert into teachers (id, first_name, last_name, email, code) values (${id}, ${first}, ${last}, ${email}, ${code})`;
	return id;
}
async function linkTeacherClass(sql, teacherId, subjectName, className) {
	let subjectId = (await sql`select id from subjects where lower(name) = lower(${subjectName}) limit 1`)[0]?.id;
	if (!subjectId) {
		subjectId = crypto.randomUUID();
		await sql`insert into subjects (id, name) values (${subjectId}, ${subjectName})`;
	}
	const linked = await sql`select id from teacher_subjects where teacher_id = ${teacherId} and subject_id = ${subjectId} limit 1`;
	const assignmentId = linked[0]?.id ?? crypto.randomUUID();
	if (!linked[0]) await sql`insert into teacher_subjects (id, teacher_id, subject_id) values (${assignmentId}, ${teacherId}, ${subjectId})`;
	if (!className) return;
	let classId = (await sql`select id from school_classes where lower(name) = lower(${className}) and closed_on = '' limit 1`)[0]?.id;
	if (!classId) {
		classId = crypto.randomUUID();
		const year = className.match(/(?:^|[^0-9])([1-6])(?![0-9])/)?.[1] ?? "";
		await sql`insert into school_classes (id, name, grade) values (${classId}, ${className}, ${year})`;
	}
	if (!(await sql`select class_id from teacher_subject_classes where teacher_subject_id = ${assignmentId} and class_id = ${classId} limit 1`)[0]) await sql`insert into teacher_subject_classes (teacher_subject_id, class_id) values (${assignmentId}, ${classId})`;
}
//#endregion
export { deleteTeacher_createServerFn_handler, deleteTeachers_createServerFn_handler, getStaff_createServerFn_handler, importTeachers_createServerFn_handler, previewLoadTestPurge_createServerFn_handler, removeAssignment_createServerFn_handler, saveAssignment_createServerFn_handler, saveTeacher_createServerFn_handler };

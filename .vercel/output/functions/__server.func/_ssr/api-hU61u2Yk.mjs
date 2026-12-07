import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { t as assertStaffMfa } from "./api-ZSM84B0G.mjs";
import { requireAdmin } from "./access-HNngiGM9.mjs";
import { n as parentFamily, r as readLens } from "./lens-C9vCe8Yd.mjs";
import { t as ensureSchoolSchema } from "./schema-BQiqpyFS.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-hU61u2Yk.js
var categories = /* @__PURE__ */ new Set([
	"care",
	"discipline",
	"medical",
	"parents",
	"council",
	"clb"
]);
var measureKinds = /* @__PURE__ */ new Set([
	"stimulate",
	"compensate",
	"remediate",
	"dispense"
]);
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().slice(0, max);
}
function idOf(value) {
	if (typeof value !== "string" || value.length < 8 || value.length > 80) throw new Error("Leerling ontbreekt.");
	return value;
}
function day(value) {
	if (!value) return "";
	if (value instanceof Date) return value.toISOString().slice(0, 10);
	return String(value).slice(0, 10);
}
function optionalDay(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
async function linkPeople(sql, userId) {
	const email = (await sql`select email from "user" where id = ${userId} limit 1`)[0]?.email?.toLowerCase() ?? "";
	if (!email) return;
	await sql`update students set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
	await sql`update teachers set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
	await sql`update guardians set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
}
async function readAccess(sql, userId) {
	await assertStaffMfa(sql, userId);
	await linkPeople(sql, userId);
	const users = await sql`select name from "user" where id = ${userId} limit 1`;
	const admin = await sql`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
	const care = await sql`select user_id from care_members where user_id = ${userId} limit 1`;
	const teachers = await sql`select id from teachers where user_id = ${userId} limit 1`;
	const students = await sql`select id from students where user_id = ${userId} limit 1`;
	const children = await sql`select student_id as id from guardians where user_id = ${userId}`;
	const teacherId = teachers[0]?.id ?? null;
	const studentId = students[0]?.id ?? null;
	const childIds = children.map((row) => row.id);
	const role = admin[0] ? "admin" : care[0] ? "care" : teacherId ? "teacher" : studentId || childIds.length ? "family" : "none";
	const lens = await readLens(sql, userId);
	if (lens?.kind === "student") return {
		role: "family",
		userId,
		name: lens.name,
		teacherId: null,
		studentId: lens.personId,
		childIds: []
	};
	if (lens?.kind === "teacher") return {
		role: "teacher",
		userId,
		name: lens.name,
		teacherId: lens.personId,
		studentId: null,
		childIds: []
	};
	if (lens?.kind === "parent") {
		const kids = await parentFamily(sql, lens);
		return {
			role: "family",
			userId,
			name: lens.name,
			teacherId: null,
			studentId: null,
			childIds: kids.map((kid) => kid.id)
		};
	}
	return {
		role,
		userId,
		name: users[0]?.name || "Onbekend",
		teacherId,
		studentId,
		childIds
	};
}
async function teaches(sql, teacherId, studentId) {
	const rows = await sql`
    select s.id from students s
    join teacher_subject_classes tsc on tsc.class_id = s.class_id
    join teacher_subjects ts on ts.id = tsc.teacher_subject_id
    where s.id = ${studentId} and ts.teacher_id = ${teacherId}
    limit 1
  `;
	return Boolean(rows[0]);
}
/** Staff may open a dossier. Family never does. */
async function canOpen(sql, access, studentId) {
	if (access.role === "admin" || access.role === "care") return true;
	if (access.role === "teacher" && access.teacherId) return teaches(sql, access.teacherId, studentId);
	return false;
}
var getCareDesk_createServerFn_handler = createServerRpc({
	id: "f6fa88564c0d10283522d9cc4d8130ab47e897bbc5a1dc0c354f1350370ff7e4",
	name: "getCareDesk",
	filename: "src/features/care/api.ts"
}, (opts) => getCareDesk.__executeServer(opts));
var getCareDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	studentId: typeof input?.studentId === "string" ? input.studentId : "",
	category: categories.has(input?.category) ? input?.category : "",
	from: optionalDay(input?.from),
	to: optionalDay(input?.to),
	query: plain(input?.query, 60).replace(/[%_]/g, "")
})).handler(getCareDesk_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const access = await readAccess(sql, context.userId);
	const team = access.role === "admin" ? await readTeam(sql) : [];
	if (access.role === "admin") await applyRetention(sql);
	const signals = await loadSignals(sql, access);
	if (access.role === "none") return {
		role: "none",
		students: [],
		file: null,
		team,
		...signals
	};
	if (access.role === "family") {
		const mine = (await sql`
        select distinct s.id, s.first_name, s.last_name, c.name as class_name
        from students s
        left join school_classes c on c.id = s.class_id
        left join guardians g on g.student_id = s.id and g.user_id = ${access.userId}
        where s.user_id = ${access.userId} or g.user_id = ${access.userId} or s.id = ${access.studentId}
        order by s.last_name, s.first_name
      `).map(studentOf);
		const chosen = mine.find((item) => item.id === data.studentId) ?? mine[0] ?? null;
		if (!chosen) return {
			role: "family",
			students: mine,
			file: null,
			team,
			...signals
		};
		const measures = await measuresFor(sql, chosen.id, true);
		const notes = await notesFor(sql, access, chosen.id, data.category, data.from, data.to, false);
		return {
			role: "family",
			students: mine,
			team,
			...signals,
			file: {
				student: chosen,
				...await dossierOf(sql, chosen.id),
				notes,
				measures,
				incidents: [],
				canWrite: false,
				canShare: false,
				canModerate: false
			}
		};
	}
	const needle = data.query ? `%${data.query}%` : "";
	const students = (access.role === "teacher" ? await sql`
          select distinct s.id, s.first_name, s.last_name, c.name as class_name
          from students s
          join teacher_subject_classes tsc on tsc.class_id = s.class_id
          join teacher_subjects ts on ts.id = tsc.teacher_subject_id
          left join school_classes c on c.id = s.class_id
          where ts.teacher_id = ${access.teacherId}
            and (${needle} = '' or s.first_name || ' ' || s.last_name ilike ${needle})
          order by s.last_name, s.first_name
          limit 150
        ` : await sql`
          select s.id, s.first_name, s.last_name, c.name as class_name
          from students s
          left join school_classes c on c.id = s.class_id
          where ${needle} = '' or s.first_name || ' ' || s.last_name ilike ${needle}
          order by s.last_name, s.first_name
          limit 150
        `).map(studentOf);
	const ownRows = await sql`
      select distinct s.id, s.first_name, s.last_name, c.name as class_name
      from students s
      left join school_classes c on c.id = s.class_id
      left join guardians g on g.student_id = s.id and g.user_id = ${access.userId}
      where s.user_id = ${access.userId} or g.user_id = ${access.userId}
    `;
	const known = new Set(students.map((item) => item.id));
	const roster = [...students, ...ownRows.map(studentOf).filter((item) => !known.has(item.id))];
	const student = roster.find((item) => item.id === data.studentId);
	if (!student) return {
		role: access.role,
		students: roster,
		file: null,
		team,
		...signals
	};
	if (!await canOpen(sql, access, student.id)) {
		if (!(student.id === access.studentId || access.childIds.includes(student.id))) return {
			role: access.role,
			students: roster,
			file: null,
			team,
			...signals
		};
		return {
			role: access.role,
			students: roster,
			team,
			...signals,
			file: {
				student,
				...await dossierOf(sql, student.id),
				notes: await notesFor(sql, access, student.id, data.category, data.from, data.to, false),
				measures: await measuresFor(sql, student.id, true),
				incidents: [],
				canWrite: false,
				canShare: false,
				canModerate: false
			}
		};
	}
	const tutor = access.role === "teacher" && access.teacherId ? await tutorOf(sql, access.teacherId, student.id) : false;
	const notes = await notesFor(sql, access, student.id, data.category, data.from, data.to, tutor);
	const measures = await measuresFor(sql, student.id, access.role === "teacher" && !tutor);
	await logView(sql, access, student.name);
	return {
		role: access.role,
		students: roster,
		team,
		...signals,
		file: {
			student,
			...await dossierOf(sql, student.id),
			notes,
			measures,
			incidents: await incidentsFor(sql, student.id),
			canWrite: access.role === "admin" || access.role === "care" || tutor,
			canShare: access.role === "admin" || access.role === "care" || tutor,
			canModerate: access.role === "admin" || access.role === "care"
		}
	};
});
function studentOf(row) {
	return {
		id: row.id,
		name: `${row.first_name} ${row.last_name}`,
		className: row.class_name
	};
}
async function dossierOf(sql, studentId) {
	const row = (await sql`
    select photo, student_number, class_id, left_on from students where id = ${studentId} limit 1
  `)[0];
	const tutors = row?.class_id ? await sql`
        select t.first_name, t.last_name
        from class_tutors ct
        join teachers t on t.id = ct.teacher_id
        where ct.class_id = ${row.class_id}
        order by ct.slot
      ` : [];
	const contacts = await sql`
    select name, email from guardians where student_id = ${studentId} and name <> '' order by slot
  `;
	return {
		photo: row?.photo?.startsWith("data:image/") ? row.photo : "",
		number: row?.student_number ?? "",
		tutors: tutors.map((tutor) => `${tutor.first_name} ${tutor.last_name}`),
		contacts,
		leftOn: row?.left_on ?? ""
	};
}
async function notesFor(sql, access, studentId, category, from, to, isTutor) {
	const fromDay = from || null;
	const toDay = to || null;
	const categoryOrNull = category || null;
	return (await sql`
    select id, category, title, body, confidential, audience, noted_on, author_id, author_name
    from care_notes
    where student_id = ${studentId}
      and (${categoryOrNull}::text is null or category = ${categoryOrNull})
      and (${fromDay}::date is null or noted_on >= ${fromDay}::date)
      and (${toDay}::date is null or noted_on <= ${toDay}::date)
    order by noted_on desc, created_at desc
    limit 200
  `).filter((row) => noteVisible(row, access, isTutor)).filter((row) => categories.has(row.category)).map((row) => ({
		id: row.id,
		category: row.category,
		title: row.title,
		body: row.body,
		audience: audienceOf(row),
		confidential: audienceOf(row) === "internal",
		notedOn: day(row.noted_on),
		authorName: row.author_name,
		mine: row.author_id === access.userId
	}));
}
function audienceOf(row) {
	if (row.audience === "teachers" || row.audience === "internal") return row.audience;
	return row.confidential ? "internal" : "family";
}
function noteVisible(row, access, isTutor) {
	const audience = audienceOf(row);
	const secret = row.category === "medical" || row.category === "clb" || audience === "internal";
	if (access.role === "family") return audience === "family" && !secret;
	if (access.role === "admin" || access.role === "care") return true;
	if (access.role !== "teacher" || secret || !isTutor) return false;
	return true;
}
async function measuresFor(sql, studentId, sharedOnly) {
	return (await sql`
    select id, kind, title, detail, shared, active
    from care_measures
    where student_id = ${studentId} and (${sharedOnly} = false or shared = true)
    order by active desc, created_at desc
  `).filter((row) => measureKinds.has(row.kind)).map((row) => ({
		id: row.id,
		kind: row.kind,
		title: row.title,
		detail: row.detail,
		shared: row.shared,
		active: row.active
	}));
}
async function readTeam(sql) {
	return (await sql`
    select u.id as user_id, u.name, u.email
    from care_members m
    join "user" u on u.id = m.user_id
    order by u.name
  `).map((row) => ({
		userId: row.user_id,
		name: row.name,
		email: row.email
	}));
}
var saveCareNote_createServerFn_handler = createServerRpc({
	id: "0e56bf9d7d3cd9d295faba951f132a2cbd56fb0a6e9dd9fd45d7c541f553f6ae",
	name: "saveCareNote",
	filename: "src/features/care/api.ts"
}, (opts) => saveCareNote.__executeServer(opts));
var saveCareNote = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 140);
	const body = plain(input.body, 4e3);
	if (title.length < 2) throw new Error("Geef de fiche een titel.");
	if (!categories.has(input.category)) throw new Error("Kies een categorie.");
	const audience = input.audience === "teachers" || input.audience === "internal" ? input.audience : input.confidential ? "internal" : "family";
	return {
		studentId: idOf(input.studentId),
		category: input.category,
		title,
		body,
		audience,
		notedOn: optionalDay(input.notedOn)
	};
}).handler(saveCareNote_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const access = await readAccess(sql, context.userId);
	if (!await canOpen(sql, access, data.studentId)) throw new Error("Je mag geen fiche schrijven voor deze leerling.");
	const tutor = access.role === "teacher" && access.teacherId ? await tutorOf(sql, access.teacherId, data.studentId) : false;
	if (access.role === "teacher" && !tutor) throw new Error("Enkel de klastitularis of de zorg schrijft een fiche.");
	if (access.role === "teacher" && (data.category === "medical" || data.category === "clb" || data.audience === "internal")) throw new Error("Medische fiches en CLB-nota's zijn enkel voor de zorg.");
	const notedOn = data.notedOn || new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(/* @__PURE__ */ new Date());
	const who = await sql`select first_name, last_name from students where id = ${data.studentId} limit 1`;
	await sql`
      insert into care_notes (id, student_id, author_id, author_name, category, title, body, confidential, audience, noted_on)
      values (${crypto.randomUUID()}, ${data.studentId}, ${access.userId}, ${plain(access.name, 80)}, ${data.category}, ${data.title}, ${data.body}, ${data.audience === "internal"}, ${data.audience}, ${notedOn})
    `;
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: access.userId,
		area: "zorg",
		action: "fiche",
		target: who[0] ? `${who[0].first_name} ${who[0].last_name}` : "leerling",
		detail: data.audience === "internal" ? `${data.title} (intern)` : data.audience === "teachers" ? `${data.title} (leerkrachten)` : data.title
	});
});
var deleteCareNote_createServerFn_handler = createServerRpc({
	id: "5ebf585a6979f0a76c94a502b9249a0966771c5edba0dded3670b0bf78f18821",
	name: "deleteCareNote",
	filename: "src/features/care/api.ts"
}, (opts) => deleteCareNote.__executeServer(opts));
var deleteCareNote = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => idOf(id)).handler(deleteCareNote_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const access = await readAccess(sql, context.userId);
	const note = (await sql`select author_id, student_id, title from care_notes where id = ${data} limit 1`)[0];
	if (!note) return;
	const staff = access.role === "admin" || access.role === "care";
	if (note.author_id !== access.userId && !staff) throw new Error("Enkel de auteur, het zorgteam of de directie kan deze fiche schrappen.");
	if (!await canOpen(sql, access, note.student_id)) throw new Error("Geen toegang.");
	const who = await sql`select first_name, last_name from students where id = ${note.student_id} limit 1`;
	await sql`delete from care_notes where id = ${data}`;
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: access.userId,
		area: "zorg",
		action: "fiche geschrapt",
		target: who[0] ? `${who[0].first_name} ${who[0].last_name}` : "leerling",
		detail: note.title
	});
});
var saveCareMeasure_createServerFn_handler = createServerRpc({
	id: "58d8d69b6319701d2382912eb28cc22ac001c40aa960f63f9f936d3ef0331c1e",
	name: "saveCareMeasure",
	filename: "src/features/care/api.ts"
}, (opts) => saveCareMeasure.__executeServer(opts));
var saveCareMeasure = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 140);
	if (title.length < 2) throw new Error("Geef de maatregel een naam.");
	if (!measureKinds.has(input.kind)) throw new Error("Kies een STICORDI-soort.");
	return {
		studentId: idOf(input.studentId),
		kind: input.kind,
		title,
		detail: plain(input.detail, 1e3),
		shared: Boolean(input.shared)
	};
}).handler(saveCareMeasure_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const access = await readAccess(sql, context.userId);
	if (!await canOpen(sql, access, data.studentId)) throw new Error("Je mag geen maatregel toevoegen voor deze leerling.");
	const shared = data.shared;
	await sql`
      insert into care_measures (id, student_id, author_id, kind, title, detail, shared)
      values (${crypto.randomUUID()}, ${data.studentId}, ${access.userId}, ${data.kind}, ${data.title}, ${data.detail}, ${shared})
    `;
});
var setMeasureFlags_createServerFn_handler = createServerRpc({
	id: "d352a90b385677b17e36f63a17b487a6ecb7bf5bef279f65c7d243bbc74c312f",
	name: "setMeasureFlags",
	filename: "src/features/care/api.ts"
}, (opts) => setMeasureFlags.__executeServer(opts));
var setMeasureFlags = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: idOf(input.id),
	active: Boolean(input.active),
	shared: Boolean(input.shared)
})).handler(setMeasureFlags_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const access = await readAccess(sql, context.userId);
	const measure = (await sql`select student_id, shared from care_measures where id = ${data.id} limit 1`)[0];
	if (!measure || !await canOpen(sql, access, measure.student_id)) throw new Error("Geen toegang.");
	const staff = access.role === "admin" || access.role === "care" || access.role === "teacher";
	if (data.shared !== measure.shared && !staff) throw new Error("Je mag deze afspraak niet wijzigen.");
	await sql`update care_measures set active = ${data.active}, shared = ${staff ? data.shared : measure.shared} where id = ${data.id}`;
});
var addCareMember_createServerFn_handler = createServerRpc({
	id: "b66a6fe973545fdcb0a9dba225c11a5b70a39f4604cdace55d5bc7bfaa82dfb9",
	name: "addCareMember",
	filename: "src/features/care/api.ts"
}, (opts) => addCareMember.__executeServer(opts));
var addCareMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((email) => {
	const clean = plain(email, 120).toLowerCase();
	if (!clean.includes("@")) throw new Error("Geef het e-mailadres van een personeelslid.");
	return clean;
}).handler(addCareMember_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	await sql`update teachers set user_id = u.id from "user" u where lower(u.email) = lower(teachers.email) and teachers.user_id is null`;
	const users = await sql`
      select u.id from "user" u
      where lower(u.email) = ${data}
        and (
          exists (select 1 from teachers t where t.user_id = u.id)
          or exists (select 1 from staff_roles r where r.user_id = u.id and r.role = 'admin')
        )
      limit 1
    `;
	if (!users[0]) throw new Error("Geen personeelsaccount met dat adres. De persoon moet eerst aangemeld zijn.");
	await sql`insert into care_members (user_id) values (${users[0].id}) on conflict (user_id) do nothing`;
});
var removeCareMember_createServerFn_handler = createServerRpc({
	id: "a8d990f5b8aa8df05ff61b09a1ea4441193412edeb22f7265a32478ce3fa4d6e",
	name: "removeCareMember",
	filename: "src/features/care/api.ts"
}, (opts) => removeCareMember.__executeServer(opts));
var removeCareMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((userId) => idOf(userId)).handler(removeCareMember_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	await (await requireAdmin(context.userId))`delete from care_members where user_id = ${data}`;
});
async function tutorOf(sql, teacherId, studentId) {
	const rows = await sql`
    select ct.teacher_id from class_tutors ct
    join students s on s.class_id = ct.class_id
    where s.id = ${studentId} and ct.teacher_id = ${teacherId}
    limit 1
  `;
	return Boolean(rows[0]);
}
async function incidentsFor(sql, studentId) {
	return (await sql`
    select id, noted_on, kind, fact, sanction, detention_on from incidents
    where student_id = ${studentId}
    order by noted_on desc
    limit 40
  `).map((row) => ({
		id: row.id,
		notedOn: day(row.noted_on),
		kind: row.kind,
		fact: row.fact,
		sanction: row.sanction,
		detentionOn: day(row.detention_on)
	}));
}
async function logView(sql, access, name) {
	if (access.role === "family" || access.role === "none") return;
	if ((await sql`
    select id from audit_log
    where actor_id = ${access.userId} and area = 'zorg' and action = 'bekeken' and target = ${name}
      and at > now() - interval '1 day'
    limit 1
  `)[0]) return;
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: access.userId,
		area: "zorg",
		action: "bekeken",
		target: name,
		detail: "dossier geopend"
	});
}
async function loadSignals(sql, access) {
	if (access.role !== "admin" && access.role !== "care") return {
		alerts: [],
		detentions: []
	};
	return {
		alerts: await sql`
    select a.id, s.first_name || ' ' || s.last_name as name, a.detail
    from care_alerts a
    join students s on s.id = a.student_id
    where a.created_on > current_date - 120
    order by a.created_on desc
    limit 20
  `,
		detentions: await sql`
    select i.id, s.first_name || ' ' || s.last_name as name, i.fact as detail
    from incidents i
    join students s on s.id = i.student_id
    where i.sanction = 'strafstudie' and i.detention_on is not null and i.detention_on >= current_date
    order by i.detention_on
    limit 40
  `
	};
}
function yearsAgo(years) {
	const date = /* @__PURE__ */ new Date();
	date.setUTCFullYear(date.getUTCFullYear() - Math.max(1, years));
	return date.toISOString().slice(0, 10);
}
async function applyRetention(sql) {
	const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(/* @__PURE__ */ new Date());
	const flag = (await sql`
    select discipline_years, remark_years, anonymize_years, retention_ran from school_flags where id = 'school'
  `)[0];
	if (!flag || flag.retention_ran === today) return;
	const disciplineCut = yearsAgo(Number(flag.discipline_years) || 5);
	const remarkCut = yearsAgo(Number(flag.remark_years) || 2);
	const anonCut = yearsAgo(Number(flag.anonymize_years) || 2);
	await sql`delete from care_notes where category = 'discipline' and noted_on < ${disciplineCut}`;
	await sql`delete from incidents where noted_on < ${disciplineCut}`;
	await sql`delete from lesson_remarks where created_at < ${remarkCut}::date`;
	await sql`
    delete from care_notes
    where category in ('medical', 'clb')
      and student_id in (select id from students where left_on <> '' and left_on < ${anonCut})
  `;
	await sql`
    update students set email = '', phone = '', photo = ''
    where left_on <> '' and left_on < ${anonCut}
  `;
	await sql`
    update guardians set email = ''
    where student_id in (select id from students where left_on <> '' and left_on < ${anonCut})
  `;
	await sql`update school_flags set retention_ran = ${today} where id = 'school'`;
}
var saveIncident_createServerFn_handler = createServerRpc({
	id: "1d7f8cbc719571d9682f405a3cdb826cecc12396344a189caddc4ef2630b1b96",
	name: "saveIncident",
	filename: "src/features/care/api.ts"
}, (opts) => saveIncident.__executeServer(opts));
var saveIncident = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const fact = plain(input.fact, 500);
	if (fact.length < 3) throw new Error("Schrijf kort wat er gebeurde.");
	const kinds = /* @__PURE__ */ new Set([
		"pesten",
		"gsm",
		"telaat",
		"materiaal",
		"andere"
	]);
	const sanctions = /* @__PURE__ */ new Set([
		"",
		"nota",
		"strafstudie",
		"schorsing"
	]);
	return {
		studentId: idOf(input.studentId),
		kind: kinds.has(input.kind) ? input.kind : "andere",
		fact,
		sanction: sanctions.has(input.sanction) ? input.sanction : "",
		notedOn: optionalDay(input.notedOn),
		detentionOn: optionalDay(input.detentionOn)
	};
}).handler(saveIncident_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const access = await readAccess(sql, context.userId);
	if (!await canOpen(sql, access, data.studentId)) throw new Error("Je mag dit niet noteren.");
	const tutor = access.role === "teacher" && access.teacherId ? await tutorOf(sql, access.teacherId, data.studentId) : false;
	if (access.role !== "admin" && access.role !== "care" && !tutor) throw new Error("Enkel de klastitularis of de zorg noteert een incident.");
	const notedOn = data.notedOn || new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(/* @__PURE__ */ new Date());
	await sql`
      insert into incidents (id, student_id, noted_on, kind, fact, sanction, detention_on, author_name)
      values (${crypto.randomUUID()}, ${data.studentId}, ${notedOn}, ${data.kind}, ${data.fact}, ${data.sanction}, ${data.detentionOn || null}, ${plain(access.name, 80)})
    `;
	const who = await sql`select first_name, last_name from students where id = ${data.studentId} limit 1`;
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: access.userId,
		area: "zorg",
		action: "incident",
		target: who[0] ? `${who[0].first_name} ${who[0].last_name}` : "leerling",
		detail: data.fact.slice(0, 160)
	});
});
var markStudentLeft_createServerFn_handler = createServerRpc({
	id: "bffd310c0a9d8131b81c9a8d3448e9e1c28e05cf4a21c03693bd9e83005d723c",
	name: "markStudentLeft",
	filename: "src/features/care/api.ts"
}, (opts) => markStudentLeft.__executeServer(opts));
var markStudentLeft = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	studentId: idOf(input.studentId),
	left: Boolean(input.left)
})).handler(markStudentLeft_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(/* @__PURE__ */ new Date());
	await sql`update students set left_on = ${data.left ? today : ""} where id = ${data.studentId}`;
});
//#endregion
export { addCareMember_createServerFn_handler, deleteCareNote_createServerFn_handler, getCareDesk_createServerFn_handler, markStudentLeft_createServerFn_handler, removeCareMember_createServerFn_handler, saveCareMeasure_createServerFn_handler, saveCareNote_createServerFn_handler, saveIncident_createServerFn_handler, setMeasureFlags_createServerFn_handler };

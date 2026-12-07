import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { requireAdmin } from "./access-HNngiGM9.mjs";
import { n as parentFamily, r as readLens, t as childrenOfUser } from "./lens-C9vCe8Yd.mjs";
import { t as ensureSchoolSchema } from "./schema-BQiqpyFS.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-B7vgU_s6.js
var languages = /* @__PURE__ */ new Set([
	"nl",
	"fr",
	"en"
]);
function text(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}
function emailOf(value) {
	const email = text(value, 120).toLowerCase();
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Dat e-mailadres is ongeldig.");
	return email;
}
function languageOf(value) {
	return languages.has(value) ? value : "nl";
}
function flag(value, fallback) {
	return typeof value === "boolean" ? value : fallback;
}
function num(value) {
	const parsed = typeof value === "number" ? value : Number(value);
	return Number.isFinite(parsed) ? parsed : 0;
}
function day(value) {
	if (!value) return null;
	if (value instanceof Date) return value.toISOString().slice(0, 10);
	return String(value).slice(0, 10);
}
var emptySlots = () => [
	{
		slot: 1,
		name: "",
		email: ""
	},
	{
		slot: 2,
		name: "",
		email: ""
	},
	{
		slot: 3,
		name: "",
		email: ""
	}
];
function splitName(name) {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	return {
		firstName: parts[0] ?? "",
		lastName: parts.slice(1).join(" ")
	};
}
function photoOf(value) {
	return value && value.startsWith("data:image/") ? value : "";
}
function prefsFrom(row, fallback) {
	if (!row) return fallback;
	return {
		phone: row.phone ?? fallback.phone,
		language: languageOf(row.language ?? fallback.language),
		notifyMail: row.notify_mail ?? fallback.notifyMail,
		notifyPlanner: row.notify_planner ?? fallback.notifyPlanner,
		notifyGrades: row.notify_grades ?? fallback.notifyGrades
	};
}
async function assignmentLines(sql, teacherId) {
	const rows = await sql`
    select s.name as subject, c.name as class_name
    from teacher_subjects ts
    join subjects s on s.id = ts.subject_id
    left join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
    left join school_classes c on c.id = tsc.class_id and coalesce(c.closed_on, '') = ''
    where ts.teacher_id = ${teacherId}
    order by s.name, c.name
  `;
	const grouped = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const classes = grouped.get(row.subject) ?? [];
		if (row.class_name && !classes.includes(row.class_name)) classes.push(row.class_name);
		grouped.set(row.subject, classes);
	}
	return [...grouped.entries()].map(([subject, classes]) => classes.length > 0 ? `${subject} · ${classes.join(", ")}` : subject);
}
async function sinkFor(sql, actorId) {
	const lens = await readLens(sql, actorId);
	if (lens?.kind === "student") return {
		userId: (await sql`select user_id from students where id = ${lens.personId} limit 1`)[0]?.user_id ?? null,
		studentId: lens.personId,
		teacherId: null
	};
	if (lens?.kind === "teacher") return {
		userId: (await sql`select user_id from teachers where id = ${lens.personId} limit 1`)[0]?.user_id ?? null,
		studentId: null,
		teacherId: lens.personId
	};
	if (lens?.kind === "parent") return {
		userId: null,
		studentId: null,
		teacherId: null
	};
	if ((await sql`select user_id from staff_roles where user_id = ${actorId} and role = 'admin' limit 1`)[0]) return {
		userId: actorId,
		studentId: null,
		teacherId: null
	};
	const students = await sql`select id from students where user_id = ${actorId} limit 1`;
	const teachers = await sql`select id from teachers where user_id = ${actorId} limit 1`;
	return {
		userId: actorId,
		studentId: students[0]?.id ?? null,
		teacherId: teachers[0]?.id ?? null
	};
}
async function linkIdentity(sql, userId, email) {
	const address = email.toLowerCase();
	if (!address) return;
	const { ownerEmail } = await import("./owner.server-BqT7sJRg.mjs");
	if (!(ownerEmail() === address)) {
		await sql`
      update students set user_id = ${userId}
      where lower(email) = ${address} and (user_id is null or user_id = ${userId})
    `;
		await sql`
      update guardians set user_id = ${userId}
      where lower(email) = ${address} and (user_id is null or user_id = ${userId})
    `;
	}
	await sql`
    update teachers set user_id = ${userId}
    where lower(email) = ${address} and (user_id is null or user_id = ${userId})
  `;
}
async function readAccount(sql, userId) {
	const user = (await sql`select name, email from "user" where id = ${userId} limit 1`)[0];
	if (!user) throw new Error("Account niet gevonden.");
	await linkIdentity(sql, userId, user.email);
	const { claimOwner } = await import("./owner.server-BqT7sJRg.mjs");
	await claimOwner(sql, userId);
	await sql`
    insert into mailbox (user_id, message_id, folder, owner_kind, owner_id)
    select g.user_id, r.message_id, 'inbox', 'parent', g.id
    from guardians g
    join message_recipients r on r.person_id = g.id and r.kind = 'parent'
    where g.user_id = ${userId}
    on conflict (owner_kind, owner_id, message_id, folder) do nothing
  `;
	const setting = (await sql`
    select phone, language, notify_mail, notify_planner, notify_grades from user_settings where user_id = ${userId}
  `)[0];
	const passwords = await sql`
    select id from "account" where "userId" = ${userId} and "providerId" = 'credential' and password is not null limit 1
  `;
	const admin = await sql`select role, duty from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
	const teacher = (await sql`
    select id, first_name, last_name, code, photo, phone, language, notify_mail, notify_planner, notify_grades
    from teachers where user_id = ${userId} limit 1
  `)[0] ?? null;
	const student = (await sql`
    select s.id, s.first_name, s.last_name, c.name as class_name, s.photo, s.phone, s.language, s.notify_mail, s.notify_planner, s.notify_grades, s.student_number
    from students s
    left join school_classes c on c.id = s.class_id
    where s.user_id = ${userId}
    limit 1
  `)[0] ?? null;
	const slots = emptySlots();
	if (student) {
		const rows = await sql`
      select slot, name, email from guardians where student_id = ${student.id} order by slot
    `;
		for (const row of rows) if (row.slot === 1 || row.slot === 2 || row.slot === 3) slots[row.slot - 1] = {
			slot: row.slot,
			name: row.name,
			email: row.email
		};
	}
	const role = admin[0] ? "admin" : teacher ? "teacher" : student ? "student" : "member";
	const children = await readChildren(sql, userId);
	const resolved = role === "member" && children.length > 0 ? "parent" : role;
	const fallback = prefsFrom(setting, {
		phone: "",
		language: "nl",
		notifyMail: true,
		notifyPlanner: true,
		notifyGrades: true
	});
	let prefs = fallback;
	if (!setting && resolved === "student" && student) prefs = prefsFrom(student, fallback);
	if (!setting && resolved === "teacher" && teacher) prefs = prefsFrom(teacher, fallback);
	if (!setting && (resolved === "student" || resolved === "teacher")) await sql`
      insert into user_settings (user_id, phone, language, notify_mail, notify_planner, notify_grades)
      values (${userId}, ${prefs.phone}, ${prefs.language}, ${prefs.notifyMail}, ${prefs.notifyPlanner}, ${prefs.notifyGrades})
      on conflict (user_id) do nothing
    `;
	const named = splitName(user.name);
	const firstName = student?.first_name ?? (resolved === "teacher" ? teacher?.first_name : named.firstName) ?? "";
	const lastName = student?.last_name ?? (resolved === "teacher" ? teacher?.last_name : named.lastName) ?? "";
	const photo = photoOf(student?.photo || (resolved === "teacher" ? teacher?.photo : ""));
	const assignments = teacher && resolved === "teacher" ? await assignmentLines(sql, teacher.id) : [];
	const account = {
		role: resolved,
		name: student ? `${student.first_name} ${student.last_name}` : resolved === "teacher" && teacher ? `${teacher.first_name} ${teacher.last_name}` : user.name,
		firstName,
		lastName,
		email: user.email,
		phone: prefs.phone,
		photo,
		className: student?.class_name ?? null,
		studentNumber: student?.student_number ?? "",
		code: resolved === "teacher" ? teacher?.code ?? "" : "",
		assignments,
		personId: null,
		personKind: null,
		language: prefs.language,
		notifyMail: prefs.notifyMail,
		notifyPlanner: prefs.notifyPlanner,
		notifyGrades: prefs.notifyGrades,
		hasPassword: Boolean(passwords[0]),
		student: student ? {
			id: student.id,
			name: `${student.first_name} ${student.last_name}`,
			className: student.class_name,
			photo: photoOf(student.photo)
		} : null,
		guardians: slots,
		children,
		viewing: null,
		duty: admin[0]?.duty === "secretariaat" || admin[0]?.duty === "directie" || admin[0]?.duty === "beheerder" ? admin[0].duty : ""
	};
	const lens = await readLens(sql, userId);
	if (lens?.kind === "student") {
		const person = (await sql`
      select s.id, s.first_name, s.last_name, s.email, c.name as class_name, s.photo, s.phone, s.language, s.notify_mail, s.notify_planner, s.notify_grades, s.student_number, s.user_id
      from students s left join school_classes c on c.id = s.class_id
      where s.id = ${lens.personId} limit 1
    `)[0];
		if (person) {
			const guardianRows = await sql`
        select slot, name, email from guardians where student_id = ${person.id} order by slot
      `;
			const next = emptySlots();
			for (const row of guardianRows) if (row.slot === 1 || row.slot === 2) next[row.slot - 1] = {
				slot: row.slot,
				name: row.name,
				email: row.email
			};
			const viewPrefs = prefsFrom((person.user_id ? await sql`
            select phone, language, notify_mail, notify_planner, notify_grades from user_settings where user_id = ${person.user_id}
          ` : [])[0] ?? person, prefsFrom(person, fallback));
			const viewPhoto = photoOf(person.photo);
			return {
				...account,
				role: "student",
				name: `${person.first_name} ${person.last_name}`,
				firstName: person.first_name,
				lastName: person.last_name,
				email: person.email || "geen schoolmail",
				phone: viewPrefs.phone,
				photo: viewPhoto,
				className: person.class_name,
				studentNumber: person.student_number,
				code: "",
				assignments: [],
				personId: person.id,
				personKind: "student",
				language: viewPrefs.language,
				notifyMail: viewPrefs.notifyMail,
				notifyPlanner: viewPrefs.notifyPlanner,
				notifyGrades: viewPrefs.notifyGrades,
				student: {
					id: person.id,
					name: `${person.first_name} ${person.last_name}`,
					className: person.class_name,
					photo: viewPhoto
				},
				guardians: next,
				children: [],
				viewing: {
					kind: "student",
					name: `${person.first_name} ${person.last_name}`
				}
			};
		}
	}
	if (lens?.kind === "teacher") {
		const person = (await sql`
      select id, first_name, last_name, email, code, photo, phone, language, notify_mail, notify_planner, notify_grades, user_id
      from teachers where id = ${lens.personId} limit 1
    `)[0];
		if (person) {
			const viewPrefs = prefsFrom((person.user_id ? await sql`
            select phone, language, notify_mail, notify_planner, notify_grades from user_settings where user_id = ${person.user_id}
          ` : [])[0] ?? person, prefsFrom(person, fallback));
			return {
				...account,
				role: "teacher",
				name: `${person.first_name} ${person.last_name}`,
				firstName: person.first_name,
				lastName: person.last_name,
				email: person.email || "geen schoolmail",
				phone: viewPrefs.phone,
				photo: photoOf(person.photo),
				className: null,
				studentNumber: "",
				code: person.code,
				assignments: await assignmentLines(sql, person.id),
				personId: person.id,
				personKind: "teacher",
				language: viewPrefs.language,
				notifyMail: viewPrefs.notifyMail,
				notifyPlanner: viewPrefs.notifyPlanner,
				notifyGrades: viewPrefs.notifyGrades,
				student: null,
				children: [],
				viewing: {
					kind: "teacher",
					name: `${person.first_name} ${person.last_name}`
				}
			};
		}
	}
	if (lens?.kind === "parent") {
		const kids = await parentFamily(sql, lens);
		return {
			...account,
			role: "parent",
			name: lens.name,
			firstName: lens.name,
			lastName: "",
			email: "ouder",
			phone: "",
			photo: "",
			className: kids[0]?.class_name ?? null,
			studentNumber: "",
			code: "",
			assignments: [],
			personId: lens.personId,
			personKind: null,
			student: null,
			children: kids.map((kid) => ({
				id: kid.id,
				name: `${kid.first_name} ${kid.last_name}`,
				className: kid.class_name,
				planner: [],
				grades: []
			})),
			viewing: {
				kind: "parent",
				name: lens.name
			}
		};
	}
	return account;
}
async function readChildren(sql, userId) {
	const kids = await sql`
    select distinct s.id, s.first_name, s.last_name, c.name as class_name, s.class_id
    from guardians g
    join students s on s.id = g.student_id
    left join school_classes c on c.id = s.class_id
    where g.user_id = ${userId}
    order by s.last_name, s.first_name
  `;
	if (kids.length === 0) return [];
	const planner = await sql`
    select p.id, p.class_id, p.title, p.body, p.due_on
    from planner_items p
    join students s on s.class_id = p.class_id
    join guardians g on g.student_id = s.id
    where g.user_id = ${userId}
    order by p.due_on nulls last, p.created_at desc
  `;
	const marks = await sql`
    select e.id, e.student_id, sub.name as subject, e.score, a.max_score, e.comment as note, a.assessed_on as graded_on
    from score_entries e
    join assessments a on a.id = e.assessment_id
    join subjects sub on sub.id = a.subject_id
    join guardians g on g.student_id = e.student_id
    where g.user_id = ${userId} and e.score is not null
      and (a.visible_on is null or a.visible_on <= current_date)
      and not exists (select 1 from school_flags f where f.id = 'school' and f.hide_scores)
  `;
	return kids.map((kid) => ({
		id: kid.id,
		name: `${kid.first_name} ${kid.last_name}`,
		className: kid.class_name,
		planner: planner.filter((item) => item.class_id === kid.class_id).slice(0, 20).map((item) => ({
			id: item.id,
			title: item.title,
			body: item.body,
			dueOn: day(item.due_on)
		})),
		grades: marks.filter((item) => item.student_id === kid.id).slice(0, 30).map((item) => ({
			id: item.id,
			subject: item.subject,
			score: num(item.score),
			maxScore: num(item.max_score),
			note: item.note,
			gradedOn: day(item.graded_on) ?? ""
		}))
	}));
}
var getMyAccount_createServerFn_handler = createServerRpc({
	id: "f6381bd9b3201d61d0bd736b7f370163cfb431f62a3a469e3af114b3b68c3abb",
	name: "getMyAccount",
	filename: "src/features/profile/api.ts"
}, (opts) => getMyAccount.__executeServer(opts));
var getMyAccount = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMyAccount_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	return readAccount(await getSql(), context.userId);
});
var saveStudentPhoto_createServerFn_handler = createServerRpc({
	id: "962a9f3ee9fbbc3fed812bdb28d95edc928483cdc19718cb36ccfa2563b8df5d",
	name: "saveStudentPhoto",
	filename: "src/features/profile/api.ts"
}, (opts) => saveStudentPhoto.__executeServer(opts));
var saveStudentPhoto = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((content) => {
	if (typeof content !== "string" || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(content) || content.length > 18e4) throw new Error("Kies een kleinere foto.");
	return content;
}).handler(saveStudentPhoto_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const lens = await readLens(sql, context.userId);
	if (lens?.kind === "parent") throw new Error("Je bekijkt een ouder. Vanuit dit account wijzig je die gegevens niet.");
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	if (lens?.kind === "student") {
		const who = await sql`select first_name, last_name from students where id = ${lens.personId} limit 1`;
		await sql`update students set photo = ${data} where id = ${lens.personId}`;
		await recordAudit(sql, {
			actorId: context.userId,
			area: "profiel",
			action: "foto",
			target: who[0] ? `${who[0].first_name} ${who[0].last_name}` : "leerling",
			detail: "foto gewijzigd"
		});
		return;
	}
	if (lens?.kind === "teacher") {
		const who = await sql`select first_name, last_name from teachers where id = ${lens.personId} limit 1`;
		await sql`update teachers set photo = ${data} where id = ${lens.personId}`;
		await recordAudit(sql, {
			actorId: context.userId,
			area: "profiel",
			action: "foto",
			target: who[0] ? `${who[0].first_name} ${who[0].last_name}` : "leerkracht",
			detail: "foto gewijzigd"
		});
		return;
	}
	const ownStudent = await sql`select id from students where user_id = ${context.userId} limit 1`;
	if (ownStudent[0]) {
		await sql`update students set photo = ${data} where id = ${ownStudent[0].id}`;
		return;
	}
	const ownTeacher = await sql`select id from teachers where user_id = ${context.userId} limit 1`;
	if (!ownTeacher[0]) throw new Error("Enkel een leerling of leerkracht zet hier een foto.");
	await sql`update teachers set photo = ${data} where id = ${ownTeacher[0].id}`;
});
var saveSettings_createServerFn_handler = createServerRpc({
	id: "126f84c782854ada497851f7505ce8944e1e9db9fab530f232f5f1337a7158a9",
	name: "saveSettings",
	filename: "src/features/profile/api.ts"
}, (opts) => saveSettings.__executeServer(opts));
var saveSettings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const phone = text(input.phone, 30);
	if (phone && !/^[0-9+().\s-]{6,30}$/.test(phone)) throw new Error("Telefoonnummer is ongeldig.");
	return {
		phone,
		language: languageOf(input.language),
		notifyMail: flag(input.notifyMail, true),
		notifyPlanner: flag(input.notifyPlanner, true),
		notifyGrades: flag(input.notifyGrades, true),
		keepNotices: input.keepNotices === true
	};
}).handler(saveSettings_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if ((await readLens(sql, context.userId))?.kind === "parent") throw new Error("Je bekijkt een ouder. Vanuit dit account wijzig je die gegevens niet.");
	const sink = await sinkFor(sql, context.userId);
	if (sink.userId && data.keepNotices) await sql`
        insert into user_settings (user_id, phone, language)
        values (${sink.userId}, ${data.phone}, ${data.language})
        on conflict (user_id) do update set phone = excluded.phone, language = excluded.language, updated_at = now()
      `;
	else if (sink.userId) await sql`
        insert into user_settings (user_id, phone, language, notify_mail, notify_planner, notify_grades)
        values (${sink.userId}, ${data.phone}, ${data.language}, ${data.notifyMail}, ${data.notifyPlanner}, ${data.notifyGrades})
        on conflict (user_id) do update set
          phone = excluded.phone,
          language = excluded.language,
          notify_mail = excluded.notify_mail,
          notify_planner = excluded.notify_planner,
          notify_grades = excluded.notify_grades,
          updated_at = now()
      `;
	if (sink.studentId) {
		if (data.keepNotices) await sql`update students set phone = ${data.phone}, language = ${data.language} where id = ${sink.studentId}`;
		else await sql`
          update students set phone = ${data.phone}, language = ${data.language},
            notify_mail = ${data.notifyMail}, notify_planner = ${data.notifyPlanner}, notify_grades = ${data.notifyGrades}
          where id = ${sink.studentId}
        `;
	}
	if (sink.teacherId) {
		if (data.keepNotices) await sql`update teachers set phone = ${data.phone}, language = ${data.language} where id = ${sink.teacherId}`;
		else await sql`
          update teachers set phone = ${data.phone}, language = ${data.language},
            notify_mail = ${data.notifyMail}, notify_planner = ${data.notifyPlanner}, notify_grades = ${data.notifyGrades}
          where id = ${sink.teacherId}
        `;
	}
});
var saveProfile_createServerFn_handler = createServerRpc({
	id: "dc4425f80ecc6f8ab030fa5c5a26c53580f70fa462cd886d71fdfbc5ddd13e44",
	name: "saveProfile",
	filename: "src/features/profile/api.ts"
}, (opts) => saveProfile.__executeServer(opts));
var saveProfile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const firstName = text(input.firstName, 80);
	const lastName = text(input.lastName, 80);
	const phone = text(input.phone, 30);
	if (firstName.length < 2) throw new Error("De naam is te kort.");
	if (phone && !/^[0-9+().\s-]{6,30}$/.test(phone)) throw new Error("Telefoonnummer is ongeldig.");
	return {
		firstName,
		lastName,
		phone
	};
}).handler(saveProfile_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if ((await readLens(sql, context.userId))?.kind === "parent") throw new Error("Je bekijkt een ouder. Vanuit dit account wijzig je die gegevens niet.");
	const sink = await sinkFor(sql, context.userId);
	if ((sink.studentId || sink.teacherId) && data.lastName.length < 2) throw new Error("Vul ook de achternaam in.");
	const full = `${data.firstName} ${data.lastName}`.trim();
	if (sink.studentId) await sql`update students set first_name = ${data.firstName}, last_name = ${data.lastName}, phone = ${data.phone} where id = ${sink.studentId}`;
	if (sink.teacherId) await sql`update teachers set first_name = ${data.firstName}, last_name = ${data.lastName}, phone = ${data.phone} where id = ${sink.teacherId}`;
	if (sink.userId) {
		await sql`update "user" set name = ${full}, "updatedAt" = now() where id = ${sink.userId}`;
		await sql`
        insert into user_settings (user_id, phone)
        values (${sink.userId}, ${data.phone})
        on conflict (user_id) do update set phone = excluded.phone, updated_at = now()
      `;
	}
});
var getSchoolCard_createServerFn_handler = createServerRpc({
	id: "e6e4786df84fd372daf7a4d99a5b9dfe46ab9e906c431e44c2d20f3e45beb6af",
	name: "getSchoolCard",
	filename: "src/features/profile/api.ts"
}, (opts) => getSchoolCard.__executeServer(opts));
var getSchoolCard = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getSchoolCard_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const row = (await (await requireAdmin(context.userId))`
      select school_name, school_address, school_phone, school_website from school_flags where id = 'school'
    `)[0];
	return {
		name: row?.school_name || "Instituut Heilig Hart",
		address: row?.school_address || "Kapellensteenweg 190, 2920 Kalmthout",
		phone: row?.school_phone ?? "",
		website: row?.school_website || "hhartkalmthout.be"
	};
});
var saveSchoolCard_createServerFn_handler = createServerRpc({
	id: "ba8ec07c78672ded8ab11073653e3d95b0d57e3bd11a4c8e41a3df38d9e7a75d",
	name: "saveSchoolCard",
	filename: "src/features/profile/api.ts"
}, (opts) => saveSchoolCard.__executeServer(opts));
var saveSchoolCard = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = text(input.name, 80);
	const phone = text(input.phone, 30);
	if (name.length < 2) throw new Error("De schoolnaam is te kort.");
	if (phone && !/^[0-9+().\s-]{6,30}$/.test(phone)) throw new Error("Telefoonnummer is ongeldig.");
	return {
		name,
		address: text(input.address, 160),
		phone,
		website: text(input.website, 120).replace(/^https?:\/\//, "")
	};
}).handler(saveSchoolCard_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	if (await readLens(sql, context.userId)) throw new Error("Je bekijkt een voorbeeld. Sluit dat eerst.");
	await sql`
      update school_flags set
        school_name = ${data.name},
        school_address = ${data.address},
        school_phone = ${data.phone},
        school_website = ${data.website}
      where id = 'school'
    `;
});
async function childLabels(sql, email) {
	return (await sql`
    select distinct trim(s.first_name || ' ' || s.last_name) as name, c.name as class_name
    from guardians g
    join students s on s.id = g.student_id
    left join school_classes c on c.id = s.class_id
    where g.email <> '' and lower(g.email) = ${email}
    order by 1
  `).map((row) => row.class_name ? `${row.name} · ${row.class_name}` : row.name);
}
async function parentSlip(sql, email, name, reset) {
	const { issueParentLogin } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	const issued = await issueParentLogin(sql, email, name, reset);
	return {
		name,
		email,
		password: issued.password,
		fresh: issued.fresh,
		mailed: issued.mailed,
		children: await childLabels(sql, email)
	};
}
var blankSlots = () => [
	{
		slot: 1,
		name: "",
		email: "",
		hasLogin: false,
		also: []
	},
	{
		slot: 2,
		name: "",
		email: "",
		hasLogin: false,
		also: []
	},
	{
		slot: 3,
		name: "",
		email: "",
		hasLogin: false,
		also: []
	}
];
var getStudentGuardians_createServerFn_handler = createServerRpc({
	id: "37eede859fe610ca8b5c0a8d47b4c3faa059bdffb0033875c0d0c6dfdb4f8a94",
	name: "getStudentGuardians",
	filename: "src/features/profile/api.ts"
}, (opts) => getStudentGuardians.__executeServer(opts));
var getStudentGuardians = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((studentId) => {
	const id = typeof studentId === "string" ? studentId.trim() : "";
	if (id.length < 8) throw new Error("Kies een leerling.");
	return id;
}).handler(getStudentGuardians_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const rows = await sql`
      select g.slot, g.name, g.email,
        exists (
          select 1 from "user" u
          join "account" a on a."userId" = u.id and a."providerId" = 'credential' and a.password is not null
          where lower(u.email) = lower(g.email)
        ) as has_login
      from guardians g
      where g.student_id = ${data}
      order by g.slot
    `;
	const others = await sql`
      select lower(o.email) as email, trim(s.first_name || ' ' || s.last_name) as name, c.name as class_name
      from guardians mine
      join guardians o on o.email <> '' and lower(o.email) = lower(mine.email) and o.student_id <> mine.student_id
      join students s on s.id = o.student_id
      left join school_classes c on c.id = s.class_id
      where mine.student_id = ${data} and mine.email <> ''
    `;
	const slots = blankSlots();
	for (const row of rows) {
		if (row.slot !== 1 && row.slot !== 2 && row.slot !== 3) continue;
		const email = row.email.toLowerCase();
		slots[row.slot - 1] = {
			slot: row.slot,
			name: row.name,
			email: row.email,
			hasLogin: Boolean(row.has_login),
			also: others.filter((item) => item.email === email).map((item) => item.class_name ? `${item.name} · ${item.class_name}` : item.name)
		};
	}
	return slots;
});
var saveGuardians_createServerFn_handler = createServerRpc({
	id: "6ee5408081f8d75b4bf42f1b8f594d94060921afaaf724116ca0a64943e4a088",
	name: "saveGuardians",
	filename: "src/features/profile/api.ts"
}, (opts) => saveGuardians.__executeServer(opts));
var saveGuardians = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const studentId = typeof input.studentId === "string" ? input.studentId.trim() : "";
	if (studentId.length < 8) throw new Error("Kies een leerling.");
	const filled = [];
	for (const slot of [
		1,
		2,
		3
	]) {
		const row = input.guardians?.find((item) => item.slot === slot);
		const name = text(row?.name, 80);
		const raw = text(row?.email, 120).toLowerCase();
		if (!name && !raw) continue;
		if (name.length < 2) throw new Error(`Naam van ouder ${slot} ontbreekt.`);
		filled.push({
			name,
			email: emailOf(raw)
		});
	}
	if (filled.length === 0) throw new Error("Vul minstens één ouder in.");
	const seen = /* @__PURE__ */ new Set();
	for (const row of filled) {
		if (seen.has(row.email)) throw new Error("Een leerling kan hetzelfde ouderadres maar één keer hebben.");
		seen.add(row.email);
	}
	return {
		studentId,
		rows: filled.map((row, index) => ({
			slot: index + 1,
			name: row.name,
			email: row.email
		}))
	};
}).handler(saveGuardians_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	if (await readLens(sql, context.userId)) throw new Error("Je bekijkt een voorbeeld. Sluit dat eerst.");
	const pupil = await sql`
      select id, email, first_name, last_name from students where id = ${data.studentId} limit 1
    `;
	if (!pupil[0]) throw new Error("Die leerling staat niet in de school.");
	const { ownerEmail } = await import("./owner.server-BqT7sJRg.mjs");
	const owner = ownerEmail();
	for (const row of data.rows) {
		if (row.email === owner) throw new Error("Dat adres is van de beheerder, niet van een ouder.");
		if (row.email === pupil[0].email.toLowerCase()) throw new Error("Een ouderadres mag niet het adres van de leerling zijn.");
		if ((await sql`select id from students where lower(email) = ${row.email} limit 1`)[0]) throw new Error("Een ouderadres mag geen leerlingadres zijn.");
	}
	for (const slot of [
		1,
		2,
		3
	]) {
		const row = data.rows.find((item) => item.slot === slot);
		if (!row) {
			await sql`delete from guardians where student_id = ${data.studentId} and slot = ${slot}`;
			continue;
		}
		await sql`
        insert into guardians (id, student_id, slot, name, email)
        values (${crypto.randomUUID()}, ${data.studentId}, ${row.slot}, ${row.name}, ${row.email})
        on conflict (student_id, slot) do update set
          name = excluded.name,
          email = excluded.email,
          user_id = case when lower(guardians.email) = lower(excluded.email) then guardians.user_id else null end
      `;
		await sql`update guardians set name = ${row.name} where lower(email) = ${row.email}`;
	}
	const logins = [];
	for (const row of data.rows) logins.push(await parentSlip(sql, row.email, row.name, false));
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "ouders",
		action: "bewaard",
		target: `${pupil[0].first_name} ${pupil[0].last_name}`,
		detail: data.rows.map((row) => row.email).join(", ")
	});
	return { logins };
});
var listParents_createServerFn_handler = createServerRpc({
	id: "065129b1e162b894afabe48876ffb2b5e91a0de6dbde113dea1badd229d96f7d",
	name: "listParents",
	filename: "src/features/profile/api.ts"
}, (opts) => listParents.__executeServer(opts));
var listParents = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listParents_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const rows = await sql`
      select lower(g.email) as email, g.name, s.id as student_id,
        trim(s.first_name || ' ' || s.last_name) as child, c.name as class_name,
        exists (
          select 1 from "user" u
          join "account" a on a."userId" = u.id and a."providerId" = 'credential' and a.password is not null
          where lower(u.email) = lower(g.email)
        ) as has_login
      from guardians g
      join students s on s.id = g.student_id
      left join school_classes c on c.id = s.class_id
      where g.email <> ''
      order by g.name, s.last_name, s.first_name
    `;
	const welcomed = new Set((await sql`
      select lower(to_email) as email from outbound_mail
      where subject = 'Welkom op Klopt' and status = 'sent'
    `).map((row) => row.email));
	const grouped = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const current = grouped.get(row.email) ?? {
			email: row.email,
			name: row.name,
			hasLogin: Boolean(row.has_login),
			welcomed: welcomed.has(row.email),
			children: []
		};
		if (row.name.length > current.name.length) current.name = row.name;
		current.hasLogin = current.hasLogin || Boolean(row.has_login);
		current.welcomed = current.welcomed || welcomed.has(row.email);
		if (!current.children.some((child) => child.id === row.student_id)) current.children.push({
			id: row.student_id,
			name: row.child,
			className: row.class_name
		});
		grouped.set(row.email, current);
	}
	return [...grouped.values()].sort((a, b) => a.name.localeCompare(b.name, "nl"));
});
var linkParent_createServerFn_handler = createServerRpc({
	id: "5c0b5f33dd563f1ec3a45d8bc34b2235527130079cd45288552bf446b13c49ab",
	name: "linkParent",
	filename: "src/features/profile/api.ts"
}, (opts) => linkParent.__executeServer(opts));
var linkParent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const studentId = typeof input.studentId === "string" ? input.studentId.trim() : "";
	if (studentId.length < 8) throw new Error("Kies een leerling.");
	return {
		studentId,
		email: emailOf(input.email)
	};
}).handler(linkParent_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	if (await readLens(sql, context.userId)) throw new Error("Je bekijkt een voorbeeld. Sluit dat eerst.");
	const pupil = await sql`
      select id, email, first_name, last_name from students where id = ${data.studentId} limit 1
    `;
	if (!pupil[0]) throw new Error("Die leerling staat niet in de school.");
	if (data.email === pupil[0].email.toLowerCase()) throw new Error("Een ouderadres mag niet het adres van de leerling zijn.");
	const known = await sql`
      select name from guardians where lower(email) = ${data.email} and name <> '' order by slot limit 1
    `;
	if (!known[0]) throw new Error("Die ouder staat nog nergens. Vul de naam in bij een leerling.");
	const taken = await sql`select slot, email from guardians where student_id = ${data.studentId}`;
	if (taken.some((row) => row.email.toLowerCase() === data.email)) throw new Error("Die ouder staat al bij deze leerling.");
	const slot = [
		1,
		2,
		3
	].find((item) => !taken.some((row) => Number(row.slot) === item));
	if (!slot) throw new Error("Deze leerling heeft al drie ouders.");
	await sql`
      insert into guardians (id, student_id, slot, name, email)
      values (${crypto.randomUUID()}, ${data.studentId}, ${slot}, ${known[0].name}, ${data.email})
    `;
	const slip = await parentSlip(sql, data.email, known[0].name, false);
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "ouders",
		action: "gekoppeld",
		target: known[0].name,
		detail: `${pupil[0].first_name} ${pupil[0].last_name}`
	});
	return slip;
});
var resetParentPassword_createServerFn_handler = createServerRpc({
	id: "ab560f07bb91d7be65bdc842c2751b24b537567822f81ddd2389a98f52bffd49",
	name: "resetParentPassword",
	filename: "src/features/profile/api.ts"
}, (opts) => resetParentPassword.__executeServer(opts));
var resetParentPassword = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((email) => emailOf(email)).handler(resetParentPassword_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	if (await readLens(sql, context.userId)) throw new Error("Je bekijkt een voorbeeld. Sluit dat eerst.");
	const { ownerEmail } = await import("./owner.server-BqT7sJRg.mjs");
	if (data === ownerEmail()) throw new Error("Het wachtwoord van de beheerder wijzig je in je profiel.");
	const known = await sql`
      select name from guardians where lower(email) = ${data} and name <> '' order by slot limit 1
    `;
	if (!known[0]) throw new Error("Die ouder staat niet in de administratie.");
	const slip = await parentSlip(sql, data, known[0].name, true);
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "wachtwoord",
		action: "tijdelijk",
		target: known[0].name,
		detail: slip.mailed ? `mail naar ${data}` : "wachtwoord getoond, mail niet vertrokken"
	});
	return slip;
});
var welcomeBatch = 20;
async function mailIsReady(sql) {
	const rows = await sql`select host from mail_link where id = 'school'`;
	return Boolean(rows[0]?.host?.trim() || process.env.SMTP_HOST?.trim());
}
async function parentsWithoutWelcome(sql) {
	const { ownerEmail } = await import("./owner.server-BqT7sJRg.mjs");
	return sql`
    select lower(g.email) as email, max(g.name) as name
    from guardians g
    where g.email <> '' and lower(g.email) <> ${ownerEmail()}
      and not exists (
        select 1 from outbound_mail m
        where lower(m.to_email) = lower(g.email) and m.subject = 'Welkom op Klopt' and m.status = 'sent'
      )
    group by lower(g.email)
    order by max(g.name)
  `;
}
var getParentWelcome_createServerFn_handler = createServerRpc({
	id: "a65f876eef1d2bb89f5075cae98b1ed0c0e8163ebae8d9d791d2d25033f93cb3",
	name: "getParentWelcome",
	filename: "src/features/profile/api.ts"
}, (opts) => getParentWelcome.__executeServer(opts));
var getParentWelcome = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getParentWelcome_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	return {
		waiting: (await parentsWithoutWelcome(sql)).length,
		mailReady: await mailIsReady(sql)
	};
});
var sendParentWelcomes_createServerFn_handler = createServerRpc({
	id: "998b42e30e88efc4e731057d9b146a5a1001a0d5368b6974b56f9fcbe8bc7590",
	name: "sendParentWelcomes",
	filename: "src/features/profile/api.ts"
}, (opts) => sendParentWelcomes.__executeServer(opts));
var sendParentWelcomes = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(sendParentWelcomes_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	if (await readLens(sql, context.userId)) throw new Error("Je bekijkt een voorbeeld. Sluit dat eerst.");
	const mailReady = await mailIsReady(sql);
	if (!mailReady) throw new Error("Koppel eerst de mailserver onder Beveiliging. Anders vertrekt er niets.");
	const pending = await parentsWithoutWelcome(sql);
	const slice = pending.slice(0, welcomeBatch);
	const schoolName = (await sql`select school_name from school_flags where id = 'school'`)[0]?.school_name || "Instituut Heilig Hart";
	const { issueParentLogin, sendPlatformWelcome } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	const logins = [];
	let sent = 0;
	let failed = 0;
	for (const parent of slice) {
		const name = parent.name || "Ouder";
		const accounts = await sql`
        select a.id from "user" u
        join "account" a on a."userId" = u.id and a."providerId" = 'credential' and a.password is not null
        where lower(u.email) = ${parent.email}
        limit 1
      `;
		let password = "";
		if (!accounts[0]) password = (await issueParentLogin(sql, parent.email, name, false, false)).password;
		const children = await childLabels(sql, parent.email);
		if (await sendPlatformWelcome(sql, {
			name,
			email: parent.email,
			password,
			children,
			schoolName
		})) sent += 1;
		else {
			failed += 1;
			if (password) logins.push({
				name,
				email: parent.email,
				password,
				fresh: true,
				mailed: false,
				children
			});
		}
	}
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "ouders",
		action: "welkomstmail",
		target: `${sent} verstuurd`,
		detail: failed > 0 ? `${failed} niet vertrokken` : "alle mails van deze lichting vertrokken"
	});
	return {
		sent,
		failed,
		left: Math.max(0, pending.length - sent),
		mailReady,
		logins
	};
});
var getFamilySwitch_createServerFn_handler = createServerRpc({
	id: "7a9ed525cf4a4b859999ce1312d35bdaf2b9c3e8c8d47b91f3368f3556161621",
	name: "getFamilySwitch",
	filename: "src/features/profile/api.ts"
}, (opts) => getFamilySwitch.__executeServer(opts));
var getFamilySwitch = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getFamilySwitch_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const lens = await readLens(sql, context.userId);
	const children = (lens?.kind === "parent" ? await parentFamily(sql, lens) : lens ? [] : await childrenOfUser(sql, context.userId)).map((row) => ({
		id: row.id,
		name: `${row.first_name} ${row.last_name}`,
		className: row.class_name,
		guardianId: row.guardian_id
	}));
	return {
		activeId: lens?.kind === "parent" && children.some((child) => child.id === lens.studentId) ? lens.studentId : children[0]?.id ?? "",
		children
	};
});
var getSchoolDesk_createServerFn_handler = createServerRpc({
	id: "342cd45929694e028ec6769f7d0c17d179e605c3e6dbc12c73243a9324fb0c92",
	name: "getSchoolDesk",
	filename: "src/features/profile/api.ts"
}, (opts) => getSchoolDesk.__executeServer(opts));
var getSchoolDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getSchoolDesk_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const classes = await sql`select id, name from school_classes where closed_on = '' order by name`;
	const students = await sql`
      select s.id, s.first_name, s.last_name, c.name as class_name
      from students s
      left join school_classes c on c.id = s.class_id
      where coalesce(c.closed_on, '') = ''
      order by s.last_name, s.first_name
    `;
	const planner = await sql`
      select p.id, c.name as class_name, p.title, p.due_on
      from planner_items p
      join school_classes c on c.id = p.class_id and c.closed_on = ''
      order by p.created_at desc
      limit 20
    `;
	const marks = await sql`
      select e.id, s.first_name, s.last_name, sub.name as subject, e.score, a.max_score
      from score_entries e
      join assessments a on a.id = e.assessment_id
      join students s on s.id = e.student_id
      join subjects sub on sub.id = a.subject_id
      where e.score is not null
      order by a.assessed_on desc
      limit 20
    `;
	return {
		classes,
		students: students.map((row) => ({
			id: row.id,
			name: `${row.first_name} ${row.last_name}`,
			className: row.class_name
		})),
		planner: planner.map((row) => ({
			id: row.id,
			className: row.class_name,
			title: row.title,
			dueOn: day(row.due_on)
		})),
		grades: marks.map((row) => ({
			id: row.id,
			studentName: `${row.first_name} ${row.last_name}`,
			subject: row.subject,
			score: num(row.score),
			maxScore: num(row.max_score)
		}))
	};
});
var savePlannerItem_createServerFn_handler = createServerRpc({
	id: "e35eb6f6386badd45fbabf5686ba4822ea7cc8c1ccceb42c9d9aa76428b1c7fb",
	name: "savePlannerItem",
	filename: "src/features/profile/api.ts"
}, (opts) => savePlannerItem.__executeServer(opts));
var savePlannerItem = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = text(input.title, 120);
	if (!input.classId || title.length < 2) throw new Error("Klas en titel zijn verplicht.");
	const dueOn = /^\d{4}-\d{2}-\d{2}$/.test(input.dueOn ?? "") ? input.dueOn : "";
	return {
		classId: input.classId,
		title,
		body: text(input.body, 2e3),
		dueOn
	};
}).handler(savePlannerItem_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	if (!(await sql`select id from school_classes where id = ${data.classId}`)[0]) throw new Error("Die klas bestaat niet.");
	await sql`
      insert into planner_items (id, class_id, title, body, due_on, created_by)
      values (${crypto.randomUUID()}, ${data.classId}, ${data.title}, ${data.body}, ${data.dueOn || null}, ${context.userId})
    `;
});
var saveGrade_createServerFn_handler = createServerRpc({
	id: "56e30a6201987b84da7af3d0cbc72ea452284586aa5c1c0dfac921d2b06cdd26",
	name: "saveGrade",
	filename: "src/features/profile/api.ts"
}, (opts) => saveGrade.__executeServer(opts));
var saveGrade = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const subject = text(input.subject, 80);
	const score = num(input.score);
	const maxScore = num(input.maxScore);
	if (!input.studentId || subject.length < 1) throw new Error("Leerling en vak zijn verplicht.");
	if (maxScore <= 0 || maxScore > 100 || score < 0 || score > maxScore) throw new Error("Die punten kloppen niet.");
	return {
		studentId: input.studentId,
		subject,
		score,
		maxScore,
		note: text(input.note, 300)
	};
}).handler(saveGrade_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const student = (await sql`
      select id, class_id, first_name, last_name from students where id = ${data.studentId}
    `)[0];
	if (!student) throw new Error("Die leerling bestaat niet.");
	if (!student.class_id) throw new Error("Deze leerling zit nog niet in een klas.");
	let subjectId = (await sql`select id from subjects where lower(name) = lower(${data.subject}) limit 1`)[0]?.id ?? "";
	if (!subjectId) {
		subjectId = crypto.randomUUID();
		await sql`insert into subjects (id, name) values (${subjectId}, ${data.subject})`;
	}
	const periodId = (await sql`
      select id from evaluation_periods
      where starts_on <= current_date and ends_on >= current_date
      order by starts_on desc limit 1
    `)[0]?.id ?? (await sql`select id from evaluation_periods order by starts_on desc limit 1`)[0]?.id ?? "";
	if (!periodId) throw new Error("Er is nog geen evaluatieperiode. Maak die eerst onder Punten.");
	const assessmentId = crypto.randomUUID();
	await sql`
      insert into assessments (id, class_id, subject_id, period_id, title, kind, max_score, weight, assessed_on)
      values (${assessmentId}, ${student.class_id}, ${subjectId}, ${periodId}, ${data.subject}, 'task', ${data.maxScore}, 1, current_date)
    `;
	await sql`
      insert into score_entries (id, assessment_id, student_id, score, comment)
      values (${crypto.randomUUID()}, ${assessmentId}, ${student.id}, ${data.score}, ${data.note})
    `;
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "punten",
		action: "punt",
		target: `${student.first_name} ${student.last_name}`,
		detail: `${data.subject}: leeg → ${data.score}/${data.maxScore}`
	});
});
function personKind(value) {
	if (value === "student" || value === "teacher" || value === "parent") return value;
	throw new Error("Kies een leerling, leerkracht of ouder.");
}
function personId(value) {
	const id = text(value, 80);
	if (!/^[\w.-]+$/.test(id)) throw new Error("Die persoon bestaat niet.");
	return id;
}
var noteOwnPassword_createServerFn_handler = createServerRpc({
	id: "ea41650644403d8745961a50f728978ed4830a6017e12de9cec48548241f0c57",
	name: "noteOwnPassword",
	filename: "src/features/profile/api.ts"
}, (opts) => noteOwnPassword.__executeServer(opts));
var noteOwnPassword = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(noteOwnPassword_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const { recordAudit } = await import("./log-BGFVQZg7.mjs");
	await recordAudit(sql, {
		actorId: context.userId,
		area: "wachtwoord",
		action: "gewijzigd",
		target: "eigen account",
		detail: "zelf gekozen"
	});
});
var listAccessPeople_createServerFn_handler = createServerRpc({
	id: "589675fb0df0bc30236f5f6b2b8f688966d6551e8e4d605c40cdc1fcea232f96",
	name: "listAccessPeople",
	filename: "src/features/profile/api.ts"
}, (opts) => listAccessPeople.__executeServer(opts));
var listAccessPeople = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listAccessPeople_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const { listPeople } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	return listPeople(sql);
});
var listPasswordMails_createServerFn_handler = createServerRpc({
	id: "da076ac1598bb7ee586e449615a78146856bce767f60c7966f0365c20f8668c8",
	name: "listPasswordMails",
	filename: "src/features/profile/api.ts"
}, (opts) => listPasswordMails.__executeServer(opts));
var listPasswordMails = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listPasswordMails_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const { listMails } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	return listMails(sql);
});
var wipePassword_createServerFn_handler = createServerRpc({
	id: "50940fac91de1d53faf3600e4dc8b92a1636e79e32ae7e6eeedca5b718f6d328",
	name: "wipePassword",
	filename: "src/features/profile/api.ts"
}, (opts) => wipePassword.__executeServer(opts));
var wipePassword = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	kind: personKind(input?.kind),
	id: personId(input?.id)
})).handler(wipePassword_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const { wipeAndMail } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	return wipeAndMail(sql, context.userId, data.kind, data.id);
});
var getMailLink_createServerFn_handler = createServerRpc({
	id: "ff727d768b28d2e10e246dfdc8acfb5aca62348772b30bca9541a919988fccbf",
	name: "getMailLink",
	filename: "src/features/profile/api.ts"
}, (opts) => getMailLink.__executeServer(opts));
var getMailLink = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMailLink_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const { readMailLink } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	return readMailLink(sql);
});
var saveMailLink_createServerFn_handler = createServerRpc({
	id: "873b394fb408aec14bcb97425668e65771b5b864274041c85f077a3fd6d865fb",
	name: "saveMailLink",
	filename: "src/features/profile/api.ts"
}, (opts) => saveMailLink.__executeServer(opts));
var saveMailLink = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const host = text(input.host, 200).replace(/^https?:\/\//, "").replace(/\/.*$/, "");
	const port = Math.round(num(input.port)) || 587;
	const username = text(input.username, 120);
	const password = typeof input.password === "string" ? input.password.slice(0, 200) : "";
	const from = text(input.from, 120);
	if (host && !/^[a-z0-9.-]+$/i.test(host)) throw new Error("Dat mailadres van de server klopt niet.");
	if (port < 1 || port > 65535) throw new Error("Die poort klopt niet.");
	if (from && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)) throw new Error("Het afzenderadres is ongeldig.");
	return {
		host,
		port,
		username,
		password,
		from
	};
}).handler(saveMailLink_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const { writeMailLink } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	await writeMailLink(sql, data);
});
var askPasswordMail_createServerFn_handler = createServerRpc({
	id: "2a3b27874e5868db75962e57d340db7f75f3817c4fb82e4c9b0028bdf1282843",
	name: "askPasswordMail",
	filename: "src/features/profile/api.ts"
}, (opts) => askPasswordMail.__executeServer(opts));
var askPasswordMail = createServerFn({ method: "POST" }).validator((email) => {
	const address = text(email, 120).toLowerCase();
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return "";
	return address;
}).handler(askPasswordMail_createServerFn_handler, async ({ data }) => {
	const { assertSameSiteRequest } = await import("./isolation.server-CS69eWlY.mjs");
	assertSameSiteRequest();
	if (!data) return { ok: true };
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const { requestByEmail } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	await requestByEmail(await getSql(), data);
	return { ok: true };
});
var setPasswordFromMail_createServerFn_handler = createServerRpc({
	id: "9a6c237c4a2047c8ccd9cca3d055c2c807c0ec18cfedac2df59ca6b3fbaa2e54",
	name: "setPasswordFromMail",
	filename: "src/features/profile/api.ts"
}, (opts) => setPasswordFromMail.__executeServer(opts));
var setPasswordFromMail = createServerFn({ method: "POST" }).validator((input) => {
	const token = typeof input.token === "string" ? input.token.trim().slice(0, 200) : "";
	const password = typeof input.password === "string" ? input.password : "";
	if (!token) throw new Error("Deze knop is ongeldig.");
	return {
		token,
		password
	};
}).handler(setPasswordFromMail_createServerFn_handler, async ({ data }) => {
	const { assertSameSiteRequest } = await import("./isolation.server-CS69eWlY.mjs");
	assertSameSiteRequest();
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const { resetWithToken } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	return resetWithToken(await getSql(), data.token, data.password);
});
var getMailConfirm_createServerFn_handler = createServerRpc({
	id: "5c0f8296a83104e5992e5b0f7ef243e1a31824fd32469c9c4189c68187d28584",
	name: "getMailConfirm",
	filename: "src/features/profile/api.ts"
}, (opts) => getMailConfirm.__executeServer(opts));
var getMailConfirm = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMailConfirm_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const { mailConfirmState } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	return mailConfirmState(await getSql(), context.userId);
});
var confirmMailCode_createServerFn_handler = createServerRpc({
	id: "d9691029aff15f267a8d7a4f67c5b679387f1280a4a2a4fc025240aa9fd21c57",
	name: "confirmMailCode",
	filename: "src/features/profile/api.ts"
}, (opts) => confirmMailCode.__executeServer(opts));
var confirmMailCode = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => {
	const clean = typeof code === "string" ? code.replace(/\D/g, "").slice(0, 6) : "";
	if (clean.length !== 6) throw new Error("Vul de 6 cijfers uit de mail in.");
	return clean;
}).handler(confirmMailCode_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const { confirmOwnCode } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	await confirmOwnCode(await getSql(), context.userId, data);
});
var resendMailCode_createServerFn_handler = createServerRpc({
	id: "6ae1c9f32fcbe72fbe9d10b2633527eca6c43cfda1b6c9d02502a8da7a18423b",
	name: "resendMailCode",
	filename: "src/features/profile/api.ts"
}, (opts) => resendMailCode.__executeServer(opts));
var resendMailCode = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(resendMailCode_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const { resendOwnCode } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	return resendOwnCode(await getSql(), context.userId);
});
var applyMailedCode_createServerFn_handler = createServerRpc({
	id: "3dc9c1bc045cb27e71610d907295fe003580bc59f087baf50614545c28488efe",
	name: "applyMailedCode",
	filename: "src/features/profile/api.ts"
}, (opts) => applyMailedCode.__executeServer(opts));
var applyMailedCode = createServerFn({ method: "POST" }).validator((input) => {
	const email = text(input.email, 120).toLowerCase();
	const code = typeof input.code === "string" ? input.code.replace(/\D/g, "").slice(0, 6) : "";
	const password = typeof input.password === "string" ? input.password : "";
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Vul een geldig schooladres in.");
	if (code.length !== 6) throw new Error("Vul de 6 cijfers uit de mail in.");
	return {
		email,
		code,
		password
	};
}).handler(applyMailedCode_createServerFn_handler, async ({ data }) => {
	const { assertSameSiteRequest } = await import("./isolation.server-CS69eWlY.mjs");
	assertSameSiteRequest();
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const { applyMailedCode: applyCode } = await import("./password-server-s-_pU_Fy.mjs").then((n) => n.t);
	return applyCode(await getSql(), data.email, data.code, data.password);
});
//#endregion
export { applyMailedCode_createServerFn_handler, askPasswordMail_createServerFn_handler, confirmMailCode_createServerFn_handler, getFamilySwitch_createServerFn_handler, getMailConfirm_createServerFn_handler, getMailLink_createServerFn_handler, getMyAccount_createServerFn_handler, getParentWelcome_createServerFn_handler, getSchoolCard_createServerFn_handler, getSchoolDesk_createServerFn_handler, getStudentGuardians_createServerFn_handler, linkParent_createServerFn_handler, listAccessPeople_createServerFn_handler, listParents_createServerFn_handler, listPasswordMails_createServerFn_handler, noteOwnPassword_createServerFn_handler, resendMailCode_createServerFn_handler, resetParentPassword_createServerFn_handler, saveGrade_createServerFn_handler, saveGuardians_createServerFn_handler, saveMailLink_createServerFn_handler, savePlannerItem_createServerFn_handler, saveProfile_createServerFn_handler, saveSchoolCard_createServerFn_handler, saveSettings_createServerFn_handler, saveStudentPhoto_createServerFn_handler, sendParentWelcomes_createServerFn_handler, setPasswordFromMail_createServerFn_handler, wipePassword_createServerFn_handler };

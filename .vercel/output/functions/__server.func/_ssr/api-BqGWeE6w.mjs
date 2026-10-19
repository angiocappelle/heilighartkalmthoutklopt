import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-B1gsLvHQ.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { t as ensureSchoolSchema } from "./schema-aqmZGLwV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-BqGWeE6w.js
var folders = /* @__PURE__ */ new Set([
	"inbox",
	"drafts",
	"sent",
	"trash"
]);
var flags = /* @__PURE__ */ new Set([
	"",
	"green",
	"yellow",
	"red",
	"blue"
]);
function cleanSubject(value) {
	if (typeof value !== "string") return "";
	const subject = value.trim().replace(/\s+/g, " ");
	if (subject.length > 200) throw new Error("Het onderwerp is te lang.");
	return subject;
}
function cleanBody(value) {
	if (typeof value !== "string") return "";
	const text = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/<(\/?)(b|strong|i|em|u|br|p|div|ul|ol|li)\b[^>]*>/gi, "<$1$2>").replace(/<(?!\/?(?:b|strong|i|em|u|br|p|div|ul|ol|li)\b)[^>]+>/gi, "");
	if (text.length > 2e4) throw new Error("Het bericht is te lang.");
	return text;
}
function previewOf(body) {
	return body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
}
function stamp(value) {
	const date = value instanceof Date ? value : new Date(value ?? Date.now());
	return new Intl.DateTimeFormat("sv-SE", {
		timeZone: "Europe/Brussels",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit"
	}).format(date).replace(" ", " ");
}
function asFlag(value) {
	return flags.has(value) ? value : "";
}
async function senderName(sql, userId) {
	return (await sql`select name from "user" where id = ${userId} limit 1`)[0]?.name?.trim() || "Personeel";
}
async function resolveRecipients(sql, groups) {
	const students = await sql`select id, first_name, last_name from students`;
	const teachers = await sql`select id, first_name, last_name from teachers`;
	const parents = await sql`select id, name from guardians`;
	const studentNames = new Map(students.map((row) => [row.id, `${row.first_name} ${row.last_name}`]));
	const teacherNames = new Map(teachers.map((row) => [row.id, `${row.first_name} ${row.last_name}`]));
	const parentNames = new Map(parents.map((row) => [row.id, row.name]));
	const seen = /* @__PURE__ */ new Set();
	const resolved = [];
	for (const group of groups) for (const person of group.people) {
		const key = `${group.field}:${person.kind}:${person.personId}`;
		if (seen.has(key)) continue;
		seen.add(key);
		const name = person.kind === "student" ? studentNames.get(person.personId) : person.kind === "teacher" ? teacherNames.get(person.personId) : parentNames.get(person.personId);
		if (!name) throw new Error("Een ontvanger bestaat niet meer.");
		resolved.push({
			field: group.field,
			kind: person.kind,
			personId: person.personId,
			name
		});
	}
	return resolved;
}
function parsePeople(value) {
	if (!Array.isArray(value)) return [];
	return value.filter((item) => {
		if (!item || typeof item !== "object") return false;
		const person = item;
		return (person.kind === "student" || person.kind === "teacher" || person.kind === "parent") && typeof person.personId === "string" && person.personId.length >= 8;
	}).slice(0, 2e3);
}
async function rowsFor(sql, userId, folder, flag) {
	if (folder) return sql`
      select m.id, box.folder, m.sender_name, m.subject, m.body, m.sent_at, m.created_at, box.read_at, box.flag
      from mailbox box
      join messages m on m.id = box.message_id
      where box.user_id = ${userId} and box.folder = ${folder}
      order by coalesce(m.sent_at, m.created_at) desc
    `;
	return sql`
    select m.id, box.folder, m.sender_name, m.subject, m.body, m.sent_at, m.created_at, box.read_at, box.flag
    from mailbox box
    join messages m on m.id = box.message_id
    where box.user_id = ${userId} and box.folder <> 'trash' and box.flag = ${flag ?? ""}
    order by coalesce(m.sent_at, m.created_at) desc
  `;
}
async function listFor(sql, userId, folder, flag) {
	const clean = await rowsFor(sql, userId, folder, flag);
	const ids = new Set(clean.map((row) => row.id));
	const names = /* @__PURE__ */ new Map();
	if (ids.size > 0) {
		const recipients = await sql`
      select message_id, person_name from message_recipients where field = 'to'
    `;
		for (const recipient of recipients) {
			if (!ids.has(recipient.message_id)) continue;
			const list = names.get(recipient.message_id) ?? [];
			list.push(recipient.person_name);
			names.set(recipient.message_id, list);
		}
	}
	return clean.map((row) => ({
		id: row.id,
		folder: folders.has(row.folder) ? row.folder : "inbox",
		senderName: row.sender_name,
		subject: row.subject || "(geen onderwerp)",
		preview: previewOf(row.body),
		at: stamp(row.sent_at ?? row.created_at),
		unread: folder === "inbox" && !row.read_at,
		flag: asFlag(row.flag),
		toLine: (names.get(row.id) ?? []).join(", ")
	}));
}
async function isParentOnly(sql, userId) {
	if ((await sql`
    select user_id as id from staff_roles where user_id = ${userId} and role = 'admin'
    union all
    select id from teachers where user_id = ${userId}
    union all
    select id from students where user_id = ${userId}
    limit 1
  `)[0]) return false;
	const parent = await sql`select id from guardians where user_id = ${userId} limit 1`;
	return Boolean(parent[0]);
}
var getMailRules_createServerFn_handler = createServerRpc({
	id: "6392a5318a201503b1e913d9b05b226afc83ebd9d3188c68b13071932697dcc4",
	name: "getMailRules",
	filename: "src/features/messages/api.ts"
}, (opts) => getMailRules.__executeServer(opts));
var getMailRules = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMailRules_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	return { parentOnly: await isParentOnly(await getSql(), context.userId) };
});
var getDirectory_createServerFn_handler = createServerRpc({
	id: "0f56e426590b400c0d644d9feadc4bc4644b4a8287c299d59fde4d612cb80343",
	name: "getDirectory",
	filename: "src/features/messages/api.ts"
}, (opts) => getDirectory.__executeServer(opts));
var getDirectory = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getDirectory_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (await isParentOnly(sql, context.userId)) return (await sql`
        select id, first_name, last_name, email from teachers order by last_name, first_name
      `).map((row) => ({
		kind: "teacher",
		id: row.id,
		name: `${row.first_name} ${row.last_name}`,
		detail: row.email || "Leerkracht"
	}));
	const [students, teachers, parents] = await Promise.all([
		sql`
        select s.id, s.first_name, s.last_name, c.name as class_name
        from students s
        left join school_classes c on c.id = s.class_id
        order by s.last_name, s.first_name
      `,
		sql`
        select id, first_name, last_name, email from teachers order by last_name, first_name
      `,
		sql`
        select g.id, g.name, s.first_name || ' ' || s.last_name as student_name
        from guardians g
        join students s on s.id = g.student_id
        order by s.last_name, g.slot
      `
	]);
	return [
		...students.map((row) => ({
			kind: "student",
			id: row.id,
			name: `${row.first_name} ${row.last_name}`,
			detail: row.class_name ?? "Leerling"
		})),
		...teachers.map((row) => ({
			kind: "teacher",
			id: row.id,
			name: `${row.first_name} ${row.last_name}`,
			detail: row.email || "Leerkracht"
		})),
		...parents.map((row) => ({
			kind: "parent",
			id: row.id,
			name: row.name,
			detail: `Ouder van ${row.student_name}`
		}))
	];
});
var getMailbox_createServerFn_handler = createServerRpc({
	id: "b93a9e6126c89db0912d7b1cf69b326b54d01daa9a17acdc29c4a4ca7a102da7",
	name: "getMailbox",
	filename: "src/features/messages/api.ts"
}, (opts) => getMailbox.__executeServer(opts));
var getMailbox = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => {
	if (input.folder && !folders.has(input.folder)) throw new Error("Die map bestaat niet.");
	if (input.flag && !flags.has(input.flag)) throw new Error("Die kleur bestaat niet.");
	return {
		folder: input.folder ?? null,
		flag: input.flag ?? null
	};
}).handler(getMailbox_createServerFn_handler, async ({ context, data }) => {
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	return listFor(await getSql(), context.userId, data.folder, data.flag);
});
var getFolderCounts_createServerFn_handler = createServerRpc({
	id: "3fac203eab630e4c439583abebdedbbe4e6d25535496c60be31ee0ed5a56e62c",
	name: "getFolderCounts",
	filename: "src/features/messages/api.ts"
}, (opts) => getFolderCounts.__executeServer(opts));
var getFolderCounts = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getFolderCounts_createServerFn_handler, async ({ context }) => {
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	const row = (await (await getSql())`
      select
        count(*) filter (where folder = 'inbox') as inbox,
        count(*) filter (where folder = 'drafts') as drafts,
        count(*) filter (where folder = 'sent') as sent,
        count(*) filter (where folder = 'trash') as trash,
        count(*) filter (where folder = 'inbox' and read_at is null) as unread
      from mailbox
      where user_id = ${context.userId}
    `)[0];
	const num = (value) => typeof value === "number" ? value : Number(value ?? 0);
	return {
		inbox: num(row?.inbox),
		drafts: num(row?.drafts),
		sent: num(row?.sent),
		trash: num(row?.trash),
		unread: num(row?.unread)
	};
});
var getUnreadCount_createServerFn_handler = createServerRpc({
	id: "416411a78f2ed87f0d9a4db25db6ddd8494168b311b40abbcd94abc43fbe297d",
	name: "getUnreadCount",
	filename: "src/features/messages/api.ts"
}, (opts) => getUnreadCount.__executeServer(opts));
var getUnreadCount = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getUnreadCount_createServerFn_handler, async ({ context }) => {
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const value = (await sql`
      select count(*) as n from mailbox where user_id = ${context.userId} and folder = 'inbox' and read_at is null
    `)[0]?.n ?? 0;
	const count = typeof value === "number" ? value : Number(value);
	try {
		const prefs = await sql`select notify_mail from user_settings where user_id = ${context.userId}`;
		if (prefs[0] && prefs[0].notify_mail === false) return 0;
	} catch {}
	return count;
});
var getMessage_createServerFn_handler = createServerRpc({
	id: "3170870769350d70ca4b49a2589f94aaa008eaf7946c12beb0b0ef1518483727",
	name: "getMessage",
	filename: "src/features/messages/api.ts"
}, (opts) => getMessage.__executeServer(opts));
var getMessage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.id || !folders.has(input.folder)) throw new Error("Bericht ontbreekt.");
	return input;
}).handler(getMessage_createServerFn_handler, async ({ context, data }) => {
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const row = (await sql`
      select m.id, box.folder, m.sender_name, m.subject, m.body, m.sent_at, m.created_at, box.read_at, box.flag
      from mailbox box
      join messages m on m.id = box.message_id
      where box.user_id = ${context.userId} and box.message_id = ${data.id} and box.folder = ${data.folder}
      limit 1
    `)[0];
	if (!row) throw new Error("Bericht niet gevonden.");
	if (data.folder === "inbox" && !row.read_at) await sql`update mailbox set read_at = now() where user_id = ${context.userId} and message_id = ${data.id} and folder = 'inbox'`;
	const recipients = await sql`
      select field, kind, person_id, person_name from message_recipients where message_id = ${data.id}
    `;
	return {
		id: row.id,
		senderName: row.sender_name,
		subject: row.subject || "(geen onderwerp)",
		preview: previewOf(row.body),
		at: stamp(row.sent_at ?? row.created_at),
		unread: false,
		flag: asFlag(row.flag),
		toLine: recipients.filter((item) => item.field === "to").map((item) => item.person_name).join(", "),
		body: row.body,
		folder: data.folder,
		recipients: recipients.map((item) => ({
			field: item.field,
			kind: item.kind,
			personId: item.person_id,
			name: item.person_name
		})),
		answer: await answerTeacher(sql, data.id)
	};
});
async function answerTeacher(sql, messageId) {
	const teacher = (await sql`
    select t.id, t.first_name, t.last_name
    from messages m
    join teachers t on t.user_id = m.sender_user_id
    where m.id = ${messageId}
    limit 1
  `)[0];
	if (!teacher) return null;
	return {
		field: "to",
		kind: "teacher",
		personId: teacher.id,
		name: `${teacher.first_name} ${teacher.last_name}`
	};
}
async function writeMessage(sql, userId, input, send) {
	await ensureSchoolSchema();
	let letter = input;
	if (await isParentOnly(sql, userId)) {
		if (!input.replyTo) throw new Error("Je antwoordt op een leerkracht. Zelf een gesprek beginnen kan niet.");
		const original = await sql`
      select m.sender_user_id
      from messages m
      join mailbox b on b.message_id = m.id
      where m.id = ${input.replyTo} and b.user_id = ${userId} and b.folder = 'inbox'
      limit 1
    `;
		if (!original[0]) throw new Error("Dit bericht staat niet in je postvak.");
		const teachers = await sql`select id from teachers where user_id = ${original[0].sender_user_id} limit 1`;
		if (!teachers[0]) throw new Error("Je kan alleen een leerkracht antwoorden.");
		letter = {
			...input,
			to: [{
				kind: "teacher",
				personId: teachers[0].id
			}],
			cc: [],
			bcc: []
		};
	}
	const all = await resolveRecipients(sql, [
		{
			field: "to",
			people: letter.to
		},
		{
			field: "cc",
			people: letter.cc
		},
		{
			field: "bcc",
			people: letter.bcc
		}
	]);
	const to = all.filter((person) => person.field === "to");
	const cc = all.filter((person) => person.field === "cc");
	const bcc = all.filter((person) => person.field === "bcc");
	if (send && to.length + cc.length + bcc.length === 0) throw new Error("Kies minstens één leerling of leerkracht.");
	if (all.length > 2e3) throw new Error("Te veel ontvangers.");
	const name = await senderName(sql, userId);
	let id = input.id;
	if (id) {
		if (!(await sql`
      select m.id from messages m
      join mailbox box on box.message_id = m.id
      where m.id = ${id} and m.sender_user_id = ${userId} and box.user_id = ${userId} and box.folder = 'drafts'
      limit 1
    `)[0]) throw new Error("Dit ontwerp bestaat niet.");
		await sql`
      update messages
      set subject = ${input.subject}, body = ${input.body}, sent_at = ${send ? (/* @__PURE__ */ new Date()).toISOString() : null}
      where id = ${id}
    `;
		await sql`delete from message_recipients where message_id = ${id}`;
		await sql`delete from mailbox where message_id = ${id} and user_id = ${userId} and folder = 'drafts'`;
	} else {
		id = crypto.randomUUID();
		await sql`
      insert into messages (id, sender_user_id, sender_name, subject, body, sent_at)
      values (${id}, ${userId}, ${name}, ${input.subject}, ${input.body}, ${send ? (/* @__PURE__ */ new Date()).toISOString() : null})
    `;
	}
	for (const person of all) await sql`
      insert into message_recipients (message_id, field, kind, person_id, person_name)
      values (${id}, ${person.field}, ${person.kind}, ${person.personId}, ${person.name})
    `;
	if (!send) {
		await sql`
      insert into mailbox (user_id, message_id, folder, read_at)
      values (${userId}, ${id}, 'drafts', now())
    `;
		return id;
	}
	await sql`
    insert into mailbox (user_id, message_id, folder, read_at)
    values (${userId}, ${id}, 'sent', now())
    on conflict (user_id, message_id, folder) do nothing
  `;
	const teacherIds = all.filter((person) => person.kind === "teacher").map((person) => person.personId);
	if (teacherIds.length > 0) {
		const teachers = await sql`select id, email from teachers where email <> ''`;
		const users = await sql`select id, email from "user" where email <> ''`;
		const userByEmail = new Map(users.map((row) => [row.email.toLowerCase(), row.id]));
		const delivered = /* @__PURE__ */ new Set();
		for (const teacher of teachers) {
			if (!teacherIds.includes(teacher.id)) continue;
			const recipientUser = userByEmail.get(teacher.email.toLowerCase());
			if (!recipientUser || delivered.has(recipientUser)) continue;
			delivered.add(recipientUser);
			await sql`
        insert into mailbox (user_id, message_id, folder)
        values (${recipientUser}, ${id}, 'inbox')
        on conflict (user_id, message_id, folder) do nothing
      `;
		}
	}
	const parentIds = all.filter((person) => person.kind === "parent").map((person) => person.personId);
	if (parentIds.length > 0) {
		const guardians = await sql`select id, email from guardians where email <> ''`;
		const users = await sql`select id, email from "user" where email <> ''`;
		const userByEmail = new Map(users.map((row) => [row.email.toLowerCase(), row.id]));
		for (const guardian of guardians) {
			if (!parentIds.includes(guardian.id)) continue;
			const recipientUser = userByEmail.get(guardian.email.toLowerCase());
			if (!recipientUser) continue;
			await sql`
        insert into mailbox (user_id, message_id, folder)
        values (${recipientUser}, ${id}, 'inbox')
        on conflict (user_id, message_id, folder) do nothing
      `;
		}
	}
	return id;
}
var letterValidator = (input) => ({
	id: input.id,
	to: parsePeople(input.to),
	cc: parsePeople(input.cc),
	bcc: parsePeople(input.bcc),
	subject: cleanSubject(input.subject),
	body: cleanBody(input.body),
	replyTo: typeof input.replyTo === "string" ? input.replyTo.slice(0, 80) : ""
});
var sendMessage_createServerFn_handler = createServerRpc({
	id: "249c845c0a4ce3a1c1c658519d0a228c723f3b2e231bb33c34b3fd5a4302ee16",
	name: "sendMessage",
	filename: "src/features/messages/api.ts"
}, (opts) => sendMessage.__executeServer(opts));
var sendMessage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(letterValidator).handler(sendMessage_createServerFn_handler, async ({ context, data }) => {
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	return { id: await writeMessage(await getSql(), context.userId, data, true) };
});
var saveDraft_createServerFn_handler = createServerRpc({
	id: "fc96af3e144baf0bc7727edcbc80a0af66f2ee675ac7d6f865dfefb8952a489d",
	name: "saveDraft",
	filename: "src/features/messages/api.ts"
}, (opts) => saveDraft.__executeServer(opts));
var saveDraft = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(letterValidator).handler(saveDraft_createServerFn_handler, async ({ context, data }) => {
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	return { id: await writeMessage(await getSql(), context.userId, data, false) };
});
var moveMessage_createServerFn_handler = createServerRpc({
	id: "32ded1c780027b75855dc4d2c7839c0de3e8fc83f9fd96c87537c3544d62090f",
	name: "moveMessage",
	filename: "src/features/messages/api.ts"
}, (opts) => moveMessage.__executeServer(opts));
var moveMessage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.id || !folders.has(input.from) || !folders.has(input.to)) throw new Error("Bericht ontbreekt.");
	return input;
}).handler(moveMessage_createServerFn_handler, async ({ context, data }) => {
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (data.to === data.from) return;
	await sql`
      update mailbox set folder = ${data.to}
      where user_id = ${context.userId} and message_id = ${data.id} and folder = ${data.from}
    `;
});
var setFlag_createServerFn_handler = createServerRpc({
	id: "10c5f9cb21b0e6edb74a56a7dea24d4f97d4f69b4cf0a896e09aececd1e41c80",
	name: "setFlag",
	filename: "src/features/messages/api.ts"
}, (opts) => setFlag.__executeServer(opts));
var setFlag = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.id || !folders.has(input.folder) || !flags.has(input.flag)) throw new Error("Bericht ontbreekt.");
	return input;
}).handler(setFlag_createServerFn_handler, async ({ context, data }) => {
	const { getSql } = await import("./db-Br0uSlqe.mjs").then((n) => n.t).then((n) => n.t);
	await (await getSql())`
      update mailbox set flag = ${data.flag}
      where user_id = ${context.userId} and message_id = ${data.id} and folder = ${data.folder}
    `;
});
//#endregion
export { getDirectory_createServerFn_handler, getFolderCounts_createServerFn_handler, getMailRules_createServerFn_handler, getMailbox_createServerFn_handler, getMessage_createServerFn_handler, getUnreadCount_createServerFn_handler, moveMessage_createServerFn_handler, saveDraft_createServerFn_handler, sendMessage_createServerFn_handler, setFlag_createServerFn_handler };

import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { requireAdmin } from "./access-HNngiGM9.mjs";
import { r as readLens } from "./lens-C9vCe8Yd.mjs";
import { n as assertSafeUpload } from "./safe-file-UZEZ05e-.mjs";
import { t as cleanHtml } from "./clean-html-CpLYpQHt.mjs";
import { t as ensureSchoolSchema } from "./schema-BQiqpyFS.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { rebuildMailGroups } from "./groups-build-CMYzqPKl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-BpwTqo8Z.js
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
	if (value.length > 4e4) throw new Error("Het bericht is te lang.");
	const text = cleanHtml(value);
	if (text.length > 2e4) throw new Error("Het bericht is te lang.");
	return text;
}
function safeMime(mime) {
	const lower = mime.toLowerCase().split(";")[0]?.trim() ?? "";
	if (lower === "image/png" || lower === "image/jpeg" || lower === "image/gif" || lower === "image/webp" || lower === "application/pdf" || lower === "text/plain") return lower;
	return "application/octet-stream";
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
function ownerSets(owners) {
	const pick = (kind) => {
		const ids = owners.filter((owner) => owner.kind === kind).map((owner) => owner.id);
		return ids.length > 0 ? ids : ["__geen__"];
	};
	return {
		accounts: pick("account"),
		students: pick("student"),
		teachers: pick("teacher"),
		parents: pick("parent")
	};
}
async function mailOwners(sql, userId) {
	const owners = [{
		kind: "account",
		id: userId,
		name: await senderName(sql, userId)
	}];
	const students = await sql`
    select id, first_name, last_name from students where user_id = ${userId}
  `;
	for (const row of students) owners.push({
		kind: "student",
		id: row.id,
		name: `${row.first_name} ${row.last_name}`
	});
	const teachers = await sql`
    select id, first_name, last_name from teachers where user_id = ${userId}
  `;
	for (const row of teachers) owners.push({
		kind: "teacher",
		id: row.id,
		name: `${row.first_name} ${row.last_name}`
	});
	const parents = await sql`select id, name from guardians where user_id = ${userId}`;
	for (const row of parents) owners.push({
		kind: "parent",
		id: row.id,
		name: row.name
	});
	const lens = await readLens(sql, userId);
	if (!lens) return owners;
	const blocked = new Set([lens.personId, lens.studentId].filter((id) => id.length > 0));
	return owners.filter((owner) => owner.kind === "account" || !blocked.has(owner.id));
}
function senderOf(owners) {
	const sender = owners.find((owner) => owner.kind === "account") ?? owners.find((owner) => owner.kind === "teacher") ?? owners.find((owner) => owner.kind === "student") ?? owners[0];
	if (!sender) return {
		kind: "account",
		id: "",
		name: "Personeel"
	};
	return sender;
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
async function rowsFor(sql, owners, folder, flag) {
	const sets = ownerSets(owners);
	if (folder) return sql`
      select m.id, box.folder, m.sender_name, m.subject, m.body, m.sent_at, m.created_at, box.read_at, box.flag
      from mailbox box
      join messages m on m.id = box.message_id
      where box.folder = ${folder}
        and owner_in(box.owner_kind, box.owner_id, ${sets.accounts}::text[], ${sets.students}::text[], ${sets.teachers}::text[], ${sets.parents}::text[])
      order by coalesce(m.sent_at, m.created_at) desc
    `;
	return sql`
    select m.id, box.folder, m.sender_name, m.subject, m.body, m.sent_at, m.created_at, box.read_at, box.flag
    from mailbox box
    join messages m on m.id = box.message_id
    where box.folder <> 'trash' and box.flag = ${flag ?? ""}
      and owner_in(box.owner_kind, box.owner_id, ${sets.accounts}::text[], ${sets.students}::text[], ${sets.teachers}::text[], ${sets.parents}::text[])
    order by coalesce(m.sent_at, m.created_at) desc
  `;
}
async function listFor(sql, owners, folder, flag) {
	const clean = await rowsFor(sql, owners, folder, flag);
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
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	return { parentOnly: await isParentOnly(await getSql(), context.userId) };
});
var getDirectory_createServerFn_handler = createServerRpc({
	id: "0f56e426590b400c0d644d9feadc4bc4644b4a8287c299d59fde4d612cb80343",
	name: "getDirectory",
	filename: "src/features/messages/api.ts"
}, (opts) => getDirectory.__executeServer(opts));
var getDirectory = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getDirectory_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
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
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	return listFor(sql, await mailOwners(sql, context.userId), data.folder, data.flag);
});
var getFolderCounts_createServerFn_handler = createServerRpc({
	id: "3fac203eab630e4c439583abebdedbbe4e6d25535496c60be31ee0ed5a56e62c",
	name: "getFolderCounts",
	filename: "src/features/messages/api.ts"
}, (opts) => getFolderCounts.__executeServer(opts));
var getFolderCounts = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getFolderCounts_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const owners = await mailOwners(sql, context.userId);
	const row = (await sql`
      select
        count(*) filter (where folder = 'inbox') as inbox,
        count(*) filter (where folder = 'drafts') as drafts,
        count(*) filter (where folder = 'sent') as sent,
        count(*) filter (where folder = 'trash') as trash,
        count(*) filter (where folder = 'inbox' and read_at is null) as unread
      from mailbox
      where owner_in(owner_kind, owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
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
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const owners = await mailOwners(sql, context.userId);
	const value = (await sql`
      select count(*) as n from mailbox
      where folder = 'inbox' and read_at is null
        and owner_in(owner_kind, owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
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
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const owners = await mailOwners(sql, context.userId);
	const row = (await sql`
      select m.id, box.folder, m.sender_name, m.subject, m.body, m.sent_at, m.created_at, box.read_at, box.flag, m.ack, box.acked_at
      from mailbox box
      join messages m on m.id = box.message_id
      where box.message_id = ${data.id} and box.folder = ${data.folder}
        and owner_in(box.owner_kind, box.owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
      limit 1
    `)[0];
	if (!row) throw new Error("Bericht niet gevonden.");
	if (data.folder === "inbox" && !row.read_at) await sql`
        update mailbox set read_at = now()
        where message_id = ${data.id} and folder = 'inbox'
          and owner_in(owner_kind, owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
      `;
	const recipients = await sql`
      select field, kind, person_id, person_name from message_recipients where message_id = ${data.id}
    `;
	const counts = await sql`
      select count(*) filter (where acked_at is not null) as done, count(*) as total
      from mailbox where message_id = ${data.id} and folder = 'inbox'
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
		body: cleanHtml(row.body).slice(0, 2e4),
		folder: data.folder,
		recipients: recipients.map((item) => ({
			field: item.field,
			kind: item.kind,
			personId: item.person_id,
			name: item.person_name
		})),
		answer: await answerTeacher(sql, data.id),
		files: await sql`
        select id, name, mime from message_files where message_id = ${data.id} order by name
      `,
		ack: Boolean(row.ack),
		acked: Boolean(row.acked_at),
		ackDone: Number(counts[0]?.done ?? 0),
		ackTotal: Number(counts[0]?.total ?? 0)
	};
});
var acknowledgeMessage_createServerFn_handler = createServerRpc({
	id: "e47ea29245bb7ed38f28d305bde78990a67accc50a1baf201162505e7fe5396e",
	name: "acknowledgeMessage",
	filename: "src/features/messages/api.ts"
}, (opts) => acknowledgeMessage.__executeServer(opts));
var acknowledgeMessage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Bericht ontbreekt.");
	return id;
}).handler(acknowledgeMessage_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const owners = await mailOwners(sql, context.userId);
	await sql`
      update mailbox set acked_at = now(), read_at = coalesce(read_at, now())
      where message_id = ${data} and folder = 'inbox' and acked_at is null
        and owner_in(owner_kind, owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
    `;
});
async function answerTeacher(sql, messageId) {
	const teacher = (await sql`
    select t.id, t.first_name, t.last_name
    from messages m
    join teachers t on (
      (m.sender_kind = 'teacher' and t.id = m.sender_person_id)
      or (m.sender_kind <> 'teacher' and t.user_id = m.sender_user_id)
    )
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
	const owners = await mailOwners(sql, userId);
	const sender = senderOf(owners);
	let letter = input;
	if (await isParentOnly(sql, userId)) {
		if (!input.replyTo) throw new Error("Je antwoordt op een leerkracht. Zelf een gesprek beginnen kan niet.");
		if (!(await sql`
      select m.id
      from messages m
      join mailbox b on b.message_id = m.id
      where m.id = ${input.replyTo} and b.folder = 'inbox'
        and owner_in(b.owner_kind, b.owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
      limit 1
    `)[0]) throw new Error("Dit bericht staat niet in je postvak.");
		const teachers = await sql`
      select t.id
      from messages m
      join teachers t on (
        (m.sender_kind = 'teacher' and t.id = m.sender_person_id)
        or (m.sender_kind <> 'teacher' and t.user_id = m.sender_user_id)
      )
      where m.id = ${input.replyTo}
      limit 1
    `;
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
	const senderPerson = sender.kind === "account" ? "" : sender.id;
	const copies = sender.kind === "account" ? [sender, ...owners.filter((owner) => owner.kind === "teacher" || owner.kind === "student")] : [sender];
	let id = input.id;
	if (id) {
		if (!(await sql`
      select m.id from messages m
      join mailbox box on box.message_id = m.id
      where m.id = ${id} and box.folder = 'drafts'
        and box.owner_kind = ${sender.kind} and box.owner_id = ${sender.id}
      limit 1
    `)[0]) throw new Error("Dit ontwerp bestaat niet.");
		await sql`
      update messages
      set subject = ${input.subject}, body = ${input.body}, sender_name = ${sender.name},
          sender_kind = ${sender.kind}, sender_person_id = ${senderPerson},
          sent_at = ${send ? (/* @__PURE__ */ new Date()).toISOString() : null}, ack = ${Boolean(input.ack)}
      where id = ${id}
    `;
		await sql`delete from message_recipients where message_id = ${id}`;
		for (const copy of copies) await sql`delete from mailbox where message_id = ${id} and folder = 'drafts' and owner_kind = ${copy.kind} and owner_id = ${copy.id}`;
	} else {
		id = crypto.randomUUID();
		await sql`
      insert into messages (id, sender_user_id, sender_name, sender_kind, sender_person_id, subject, body, sent_at, ack)
      values (${id}, ${userId}, ${sender.name}, ${sender.kind}, ${senderPerson}, ${input.subject}, ${input.body}, ${send ? (/* @__PURE__ */ new Date()).toISOString() : null}, ${Boolean(input.ack)})
    `;
	}
	for (const person of all) await sql`
      insert into message_recipients (message_id, field, kind, person_id, person_name)
      values (${id}, ${person.field}, ${person.kind}, ${person.personId}, ${person.name})
    `;
	await sql`delete from message_files where message_id = ${id} and not (id = any(${input.keep}))`;
	for (const file of input.files) await sql`
      insert into message_files (id, message_id, name, mime, content)
      values (${crypto.randomUUID()}, ${id}, ${file.name}, ${file.mime}, ${file.content})
    `;
	if (!send) {
		for (const copy of copies) await sql`
        insert into mailbox (user_id, message_id, folder, read_at, owner_kind, owner_id)
        values (${userId}, ${id}, 'drafts', now(), ${copy.kind}, ${copy.id})
        on conflict (owner_kind, owner_id, message_id, folder) do nothing
      `;
		return id;
	}
	for (const copy of copies) await sql`
      insert into mailbox (user_id, message_id, folder, read_at, owner_kind, owner_id)
      values (${userId}, ${id}, 'sent', now(), ${copy.kind}, ${copy.id})
      on conflict (owner_kind, owner_id, message_id, folder) do nothing
    `;
	const delivered = /* @__PURE__ */ new Set();
	const fresh = [];
	for (const person of all) {
		const key = `${person.kind}:${person.personId}`;
		if (delivered.has(key)) continue;
		if (person.kind === sender.kind && person.personId === sender.id) continue;
		delivered.add(key);
		fresh.push({
			kind: person.kind,
			id: person.personId
		});
		await sql`
      insert into mailbox (user_id, message_id, folder, owner_kind, owner_id)
      values (${person.personId}, ${id}, 'inbox', ${person.kind}, ${person.personId})
      on conflict (owner_kind, owner_id, message_id, folder) do nothing
    `;
	}
	try {
		const { notifyInbox } = await import("./notify-C56q86rR.mjs");
		await notifyInbox(sql, userId, sender.name, input.subject, fresh);
	} catch {}
	return id;
}
var letterValidator = (input) => {
	const parsed = parseFiles(input.files);
	return {
		id: input.id,
		to: parsePeople(input.to),
		cc: parsePeople(input.cc),
		bcc: parsePeople(input.bcc),
		subject: cleanSubject(input.subject),
		body: cleanBody(input.body),
		replyTo: typeof input.replyTo === "string" ? input.replyTo.slice(0, 80) : "",
		ack: Boolean(input.ack),
		files: parsed.fresh,
		keep: parsed.keep
	};
};
function parseFiles(value) {
	if (!Array.isArray(value)) return {
		keep: [],
		fresh: []
	};
	const keep = [];
	const fresh = [];
	for (const item of value.slice(0, 3)) {
		if (!item || typeof item !== "object") continue;
		const file = item;
		const name = typeof file.name === "string" && file.name.trim() ? file.name.trim().slice(0, 120) : "bijlage";
		if (typeof file.id === "string" && file.id.length >= 8 && (typeof file.content !== "string" || file.content === "")) {
			keep.push(file.id);
			continue;
		}
		if (typeof file.content !== "string" || !file.content) continue;
		const raw = file.content.includes(",") ? file.content.slice(file.content.indexOf(",") + 1) : file.content;
		const mime = typeof file.mime === "string" && file.mime.trim() ? file.mime.trim().slice(0, 120) : "";
		fresh.push(assertSafeUpload(name, mime, raw));
	}
	if (keep.length + fresh.length > 3) throw new Error("Je kunt maximaal 3 bijlagen toevoegen.");
	return {
		keep,
		fresh
	};
}
var sendMessage_createServerFn_handler = createServerRpc({
	id: "249c845c0a4ce3a1c1c658519d0a228c723f3b2e231bb33c34b3fd5a4302ee16",
	name: "sendMessage",
	filename: "src/features/messages/api.ts"
}, (opts) => sendMessage.__executeServer(opts));
var sendMessage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(letterValidator).handler(sendMessage_createServerFn_handler, async ({ context, data }) => {
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	return { id: await writeMessage(await getSql(), context.userId, data, true) };
});
var saveDraft_createServerFn_handler = createServerRpc({
	id: "fc96af3e144baf0bc7727edcbc80a0af66f2ee675ac7d6f865dfefb8952a489d",
	name: "saveDraft",
	filename: "src/features/messages/api.ts"
}, (opts) => saveDraft.__executeServer(opts));
var saveDraft = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(letterValidator).handler(saveDraft_createServerFn_handler, async ({ context, data }) => {
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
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
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (data.to === data.from) return;
	const sets = ownerSets(await mailOwners(sql, context.userId));
	if (data.to === "trash") await sql`
        delete from mailbox box
        where box.message_id = ${data.id} and box.folder = 'trash'
          and owner_in(box.owner_kind, box.owner_id, ${sets.accounts}::text[], ${sets.students}::text[], ${sets.teachers}::text[], ${sets.parents}::text[])
          and exists (
            select 1 from mailbox source
            where source.owner_kind = box.owner_kind
              and source.owner_id = box.owner_id
              and source.message_id = box.message_id
              and source.folder = ${data.from}
          )
      `;
	else await sql`
        delete from mailbox box
        where box.message_id = ${data.id} and box.folder = ${data.from}
          and owner_in(box.owner_kind, box.owner_id, ${sets.accounts}::text[], ${sets.students}::text[], ${sets.teachers}::text[], ${sets.parents}::text[])
          and exists (
            select 1 from mailbox kept
            where kept.owner_kind = box.owner_kind
              and kept.owner_id = box.owner_id
              and kept.message_id = box.message_id
              and kept.folder = ${data.to}
          )
      `;
	await sql`
      update mailbox set folder = ${data.to}
      where message_id = ${data.id} and folder = ${data.from}
        and owner_in(owner_kind, owner_id, ${sets.accounts}::text[], ${sets.students}::text[], ${sets.teachers}::text[], ${sets.parents}::text[])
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
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const owners = await mailOwners(sql, context.userId);
	await sql`
      update mailbox set flag = ${data.flag}
      where message_id = ${data.id} and folder = ${data.folder}
        and owner_in(owner_kind, owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
    `;
});
var getMessageFile_createServerFn_handler = createServerRpc({
	id: "d2c3d4a7f55d9e6a54e2fafcb3d0814307182efaec42af21aa3719becc79dbcb",
	name: "getMessageFile",
	filename: "src/features/messages/api.ts"
}, (opts) => getMessageFile.__executeServer(opts));
var getMessageFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Bijlage ontbreekt.");
	return id;
}).handler(getMessageFile_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const owners = await mailOwners(sql, context.userId);
	const file = (await sql`
      select f.name, f.mime, f.content
      from message_files f
      join mailbox b on b.message_id = f.message_id
      where f.id = ${data}
        and owner_in(b.owner_kind, b.owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
      limit 1
    `)[0];
	if (!file) throw new Error("Bijlage niet gevonden.");
	return {
		name: file.name.replace(/[\\/]/g, "").slice(0, 120),
		mime: safeMime(file.mime),
		content: file.content
	};
});
async function groupList(sql) {
	const groups = await sql`select id, name from mail_groups order by name`;
	const members = await sql`select group_id, kind, person_id from mail_group_members`;
	const students = await sql`select id, first_name, last_name from students`;
	const teachers = await sql`select id, first_name, last_name from teachers`;
	const parents = await sql`select id, name from guardians`;
	const names = /* @__PURE__ */ new Map();
	for (const row of students) names.set(`student:${row.id}`, `${row.first_name} ${row.last_name}`);
	for (const row of teachers) names.set(`teacher:${row.id}`, `${row.first_name} ${row.last_name}`);
	for (const row of parents) names.set(`parent:${row.id}`, row.name);
	return groups.map((group) => ({
		id: group.id,
		name: group.name,
		members: members.flatMap((member) => {
			if (member.group_id !== group.id) return [];
			const name = names.get(`${member.kind}:${member.person_id}`);
			if (!name || member.kind !== "student" && member.kind !== "teacher" && member.kind !== "parent") return [];
			return [{
				kind: member.kind,
				personId: member.person_id,
				name
			}];
		})
	}));
}
var getMailGroups_createServerFn_handler = createServerRpc({
	id: "5ab0d02592f2b1cccae9ad9d76719c9168c0c7d8ffd30ba9908b0accdf749a2b",
	name: "getMailGroups",
	filename: "src/features/messages/api.ts"
}, (opts) => getMailGroups.__executeServer(opts));
var getMailGroups = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMailGroups_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (await isParentOnly(sql, context.userId)) return [];
	return groupList(sql);
});
var getMailGroupDesk_createServerFn_handler = createServerRpc({
	id: "c2727d7e7c3e23c6d085b588ef6e02b9c13ccb3c44a6eb2b4a7b711b385acbde",
	name: "getMailGroupDesk",
	filename: "src/features/messages/api.ts"
}, (opts) => getMailGroupDesk.__executeServer(opts));
var getMailGroupDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMailGroupDesk_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	await rebuildMailGroups(sql);
	const groups = await groupList(sql);
	const rows = await sql`
      select s.name as subject, t.id, t.first_name, t.last_name
      from teacher_subjects ts
      join subjects s on s.id = ts.subject_id
      join teachers t on t.id = ts.teacher_id
      order by s.name, t.last_name, t.first_name
    `;
	const subjects = [];
	for (const row of rows) {
		const current = subjects.find((item) => item.name === row.subject);
		const teacher = {
			id: row.id,
			name: `${row.first_name} ${row.last_name}`
		};
		if (current) {
			if (!current.teachers.some((item) => item.id === teacher.id)) current.teachers.push(teacher);
		} else subjects.push({
			name: row.subject,
			teachers: [teacher]
		});
	}
	return {
		groups,
		subjects,
		classes: await classLists(sql)
	};
});
async function classLists(sql) {
	const classes = await sql`
    select id, name from school_classes where closed_on = '' order by name
  `;
	const teachers = await sql`
    select distinct link.class_id, t.id, t.first_name, t.last_name
    from (
      select class_id, teacher_id from schedule_slots where teacher_id is not null
      union
      select c.class_id, s.teacher_id
      from teacher_subject_classes c
      join teacher_subjects s on s.id = c.teacher_subject_id
    ) link
    join teachers t on t.id = link.teacher_id
  `;
	const students = await sql`
    select id, class_id, first_name, last_name from students where class_id is not null order by last_name, first_name
  `;
	return classes.map((item) => ({
		id: item.id,
		name: item.name,
		teachers: teachers.filter((row) => row.class_id === item.id).map((row) => ({
			id: row.id,
			name: `${row.first_name} ${row.last_name}`
		})),
		students: students.filter((row) => row.class_id === item.id).map((row) => ({
			id: row.id,
			name: `${row.first_name} ${row.last_name}`
		}))
	}));
}
var refreshClassGroups_createServerFn_handler = createServerRpc({
	id: "627bcec8039cc6640987f0e997f35cb38f43d49b51877187b3fd75b5cfe28d52",
	name: "refreshClassGroups",
	filename: "src/features/messages/api.ts"
}, (opts) => refreshClassGroups.__executeServer(opts));
var refreshClassGroups = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((classId) => {
	if (classId !== "all" && (typeof classId !== "string" || classId.length < 2)) throw new Error("Kies een klas.");
	return classId;
}).handler(refreshClassGroups_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	return { made: await rebuildMailGroups(sql) };
});
var saveMailGroup_createServerFn_handler = createServerRpc({
	id: "eb29fbe25d14b01a505cbb220efddb81656b35f7c5c2dd97bb919c941d894bc8",
	name: "saveMailGroup",
	filename: "src/features/messages/api.ts"
}, (opts) => saveMailGroup.__executeServer(opts));
var saveMailGroup = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = typeof input.name === "string" ? input.name.trim().replace(/\s+/g, " ") : "";
	if (name.length < 2 || name.length > 60) throw new Error("Geef de groep een korte naam.");
	const members = parsePeople(input.members).slice(0, 300);
	if (members.length === 0) throw new Error("Kies minstens één persoon.");
	return {
		id: typeof input.id === "string" ? input.id : "",
		name,
		members
	};
}).handler(saveMailGroup_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const people = await resolveRecipients(sql, [{
		field: "to",
		people: data.members
	}]);
	const id = data.id || crypto.randomUUID();
	if (data.id) {
		if (!(await sql`select id from mail_groups where id = ${id} limit 1`)[0]) throw new Error("Die groep bestaat niet meer.");
		await sql`update mail_groups set name = ${data.name} where id = ${id}`;
		await sql`delete from mail_group_members where group_id = ${id}`;
	} else await sql`insert into mail_groups (id, name) values (${id}, ${data.name})`;
	for (const person of people) await sql`
        insert into mail_group_members (group_id, kind, person_id)
        values (${id}, ${person.kind}, ${person.personId})
        on conflict do nothing
      `;
	return { id };
});
var removeMailGroup_createServerFn_handler = createServerRpc({
	id: "23819b6cdae8d3b2c55e33a07d87beb569193498d441ec8cee8aab94be97115a",
	name: "removeMailGroup",
	filename: "src/features/messages/api.ts"
}, (opts) => removeMailGroup.__executeServer(opts));
var removeMailGroup = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Groep ontbreekt.");
	return id;
}).handler(removeMailGroup_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	await (await requireAdmin(context.userId))`delete from mail_groups where id = ${data}`;
});
//#endregion
export { acknowledgeMessage_createServerFn_handler, getDirectory_createServerFn_handler, getFolderCounts_createServerFn_handler, getMailGroupDesk_createServerFn_handler, getMailGroups_createServerFn_handler, getMailRules_createServerFn_handler, getMailbox_createServerFn_handler, getMessageFile_createServerFn_handler, getMessage_createServerFn_handler, getUnreadCount_createServerFn_handler, moveMessage_createServerFn_handler, refreshClassGroups_createServerFn_handler, removeMailGroup_createServerFn_handler, saveDraft_createServerFn_handler, saveMailGroup_createServerFn_handler, sendMessage_createServerFn_handler, setFlag_createServerFn_handler };

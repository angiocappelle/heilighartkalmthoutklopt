import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-3qKb-xG7.mjs";
import { r as readLens } from "./lens-C9vCe8Yd.mjs";
import { t as cleanHtml } from "./clean-html-CpLYpQHt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-Da0kXtjC.js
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
function parsePeople(value) {
	if (!Array.isArray(value)) return [];
	return value.filter((item) => {
		if (!item || typeof item !== "object") return false;
		const person = item;
		return (person.kind === "student" || person.kind === "teacher" || person.kind === "parent") && typeof person.personId === "string" && person.personId.length >= 8;
	}).slice(0, 2e3);
}
var getMailRules = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6392a5318a201503b1e913d9b05b226afc83ebd9d3188c68b13071932697dcc4"));
var getDirectory = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("0f56e426590b400c0d644d9feadc4bc4644b4a8287c299d59fde4d612cb80343"));
var getMailbox = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => {
	if (input.folder && !folders.has(input.folder)) throw new Error("Die map bestaat niet.");
	if (input.flag && !flags.has(input.flag)) throw new Error("Die kleur bestaat niet.");
	return {
		folder: input.folder ?? null,
		flag: input.flag ?? null
	};
}).handler(createSsrRpc("b93a9e6126c89db0912d7b1cf69b326b54d01daa9a17acdc29c4a4ca7a102da7"));
var getFolderCounts = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("3fac203eab630e4c439583abebdedbbe4e6d25535496c60be31ee0ed5a56e62c"));
var getUnreadCount = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("416411a78f2ed87f0d9a4db25db6ddd8494168b311b40abbcd94abc43fbe297d"));
var getMessage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.id || !folders.has(input.folder)) throw new Error("Bericht ontbreekt.");
	return input;
}).handler(createSsrRpc("3170870769350d70ca4b49a2589f94aaa008eaf7946c12beb0b0ef1518483727"));
var acknowledgeMessage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Bericht ontbreekt.");
	return id;
}).handler(createSsrRpc("e47ea29245bb7ed38f28d305bde78990a67accc50a1baf201162505e7fe5396e"));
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
		if (raw.length > 12e5) throw new Error("Een bijlage is te groot. Houd ze onder ongeveer 800 KB.");
		const mime = safeMime(typeof file.mime === "string" && file.mime.trim() ? file.mime.trim().slice(0, 80) : "application/octet-stream");
		fresh.push({
			name,
			mime,
			content: raw
		});
	}
	if (keep.length + fresh.length > 3) throw new Error("Je kunt maximaal 3 bijlagen toevoegen.");
	return {
		keep,
		fresh
	};
}
var sendMessage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(letterValidator).handler(createSsrRpc("249c845c0a4ce3a1c1c658519d0a228c723f3b2e231bb33c34b3fd5a4302ee16"));
var saveDraft = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator(letterValidator).handler(createSsrRpc("fc96af3e144baf0bc7727edcbc80a0af66f2ee675ac7d6f865dfefb8952a489d"));
var moveMessage = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.id || !folders.has(input.from) || !folders.has(input.to)) throw new Error("Bericht ontbreekt.");
	return input;
}).handler(createSsrRpc("32ded1c780027b75855dc4d2c7839c0de3e8fc83f9fd96c87537c3544d62090f"));
var setFlag = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.id || !folders.has(input.folder) || !flags.has(input.flag)) throw new Error("Bericht ontbreekt.");
	return input;
}).handler(createSsrRpc("10c5f9cb21b0e6edb74a56a7dea24d4f97d4f69b4cf0a896e09aececd1e41c80"));
var getMessageFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Bijlage ontbreekt.");
	return id;
}).handler(createSsrRpc("d2c3d4a7f55d9e6a54e2fafcb3d0814307182efaec42af21aa3719becc79dbcb"));
var getMailGroups = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("5ab0d02592f2b1cccae9ad9d76719c9168c0c7d8ffd30ba9908b0accdf749a2b"));
var getMailGroupDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("c2727d7e7c3e23c6d085b588ef6e02b9c13ccb3c44a6eb2b4a7b711b385acbde"));
var refreshClassGroups = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((classId) => {
	if (classId !== "all" && (typeof classId !== "string" || classId.length < 2)) throw new Error("Kies een klas.");
	return classId;
}).handler(createSsrRpc("627bcec8039cc6640987f0e997f35cb38f43d49b51877187b3fd75b5cfe28d52"));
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
}).handler(createSsrRpc("eb29fbe25d14b01a505cbb220efddb81656b35f7c5c2dd97bb919c941d894bc8"));
var removeMailGroup = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Groep ontbreekt.");
	return id;
}).handler(createSsrRpc("23819b6cdae8d3b2c55e33a07d87beb569193498d441ec8cee8aab94be97115a"));
//#endregion
export { saveMailGroup as _, getMailGroups as a, getMessage as c, mailOwners as d, moveMessage as f, saveDraft as g, removeMailGroup as h, getMailGroupDesk as i, getMessageFile as l, refreshClassGroups as m, getDirectory as n, getMailRules as o, ownerSets as p, getFolderCounts as r, getMailbox as s, acknowledgeMessage as t, getUnreadCount as u, sendMessage as v, setFlag as y };

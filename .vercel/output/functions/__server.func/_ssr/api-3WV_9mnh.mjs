import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { requireAdmin } from "./access-jvvvPtOg.mjs";
import { t as ensureSchoolSchema } from "./schema-DW3vYcTN.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-3WV_9mnh.js
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().slice(0, max);
}
function hostOf(value) {
	const host = plain(value, 160).replace(/\/+$/, "");
	if (!host) return "";
	if (!/^https:\/\/[a-z0-9.-]+$/i.test(host)) throw new Error("Gebruik het https-adres van jullie Toolbox, zonder pad.");
	return host;
}
function everyOf(value) {
	if (value === "daily" || value === "off") return value;
	return "weekly";
}
function pick(row, keys) {
	for (const key of keys) {
		const value = row[key];
		if (typeof value === "string" && value.trim()) return value.trim().slice(0, 120);
	}
	return "";
}
function rowsFromUnknown(value) {
	const source = Array.isArray(value) ? value : value && typeof value === "object" ? value.leerlingen ?? value.data ?? value.students ?? [] : [];
	if (!Array.isArray(source)) return [];
	const rows = [];
	for (const item of source) {
		if (!item || typeof item !== "object") continue;
		const row = item;
		const first = pick(row, [
			"voornaam",
			"firstName",
			"firstname",
			"first_name",
			"Voornaam"
		]);
		const last = pick(row, [
			"achternaam",
			"lastName",
			"lastname",
			"last_name",
			"naam",
			"Achternaam"
		]);
		const className = pick(row, [
			"klas",
			"class",
			"klasnaam",
			"className",
			"Klas"
		]);
		if (!first || !last || !className) continue;
		rows.push({
			first,
			last,
			className,
			number: pick(row, [
				"leerlingnummer",
				"nummer",
				"studentNumber",
				"internnummer",
				"stamnummer"
			]),
			email: pick(row, [
				"email",
				"e-mail",
				"emailadres",
				"schoolmail"
			]).toLowerCase()
		});
	}
	return rows.slice(0, 5e3);
}
async function applyRows(sql, rows) {
	let created = 0;
	let updated = 0;
	const seen = /* @__PURE__ */ new Set();
	for (const row of rows) {
		let classId = (await sql`select id from school_classes where lower(name) = lower(${row.className}) and closed_on = '' limit 1`)[0]?.id ?? "";
		if (!classId) {
			classId = crypto.randomUUID();
			await sql`insert into school_classes (id, name) values (${classId}, ${row.className})`;
		}
		const existing = row.number ? await sql`select id from students where student_number = ${row.number} limit 1` : await sql`select id from students where lower(first_name) = lower(${row.first}) and lower(last_name) = lower(${row.last}) and class_id = ${classId} limit 1`;
		if (existing[0]) {
			await sql`
        update students
        set first_name = ${row.first}, last_name = ${row.last}, class_id = ${classId}, email = case when ${row.email} = '' then email else ${row.email} end
        where id = ${existing[0].id}
      `;
			seen.add(existing[0].id);
			updated += 1;
		} else {
			const id = crypto.randomUUID();
			await sql`
        insert into students (id, first_name, last_name, student_number, class_id, email)
        values (${id}, ${row.first}, ${row.last}, ${row.number}, ${classId}, ${row.email})
      `;
			seen.add(id);
			created += 1;
		}
	}
	const missing = (await sql`select id from students`).filter((item) => !seen.has(item.id) && !item.id.startsWith("demo-")).length;
	return `${created} nieuwe leerlingen, ${updated} bijgewerkt. ${missing} bestaande leerlingen zaten niet in deze lijst en blijven staan. Punten, foto's en commentaar worden niet overschreven.`;
}
async function pullToolbox(sql) {
	const link = (await sql`
    select host, username, password from toolbox_link where id = 'school'
  `)[0];
	const password = link?.password ? (await import("./secret-box.server-e0yx-AYX.mjs").then((n) => n.r).then((n) => n.r)).open(link.password) : "";
	if (!link?.host || !link.username || !password) throw new Error("Vul eerst het adres, de gebruikersnaam en het wachtwoord in.");
	const token = Buffer.from(`${link.username}:${password}`).toString("base64");
	const response = await fetch(`${link.host}/public/api/v1/leerlingenkaarten/`, {
		headers: {
			authorization: `Basic ${token}`,
			accept: "application/json"
		},
		signal: AbortSignal.timeout(15e3)
	});
	if (!response.ok) throw new Error(`Toolbox antwoordde met ${response.status}. Vraag de API-gegevens na bij de Toolbox-helpdesk.`);
	const incoming = rowsFromUnknown(await response.json());
	if (incoming.length === 0) throw new Error("Toolbox antwoordde, maar er stonden geen leerlingen in met voornaam, achternaam en klas.");
	return applyRows(sql, incoming);
}
async function remember(sql, report) {
	await sql`
    update toolbox_link
    set last_sync_at = now(), last_report = ${report.slice(0, 500)}
    where id = 'school'
  `;
}
var getToolbox_createServerFn_handler = createServerRpc({
	id: "efaf7cdd51ccda130f4476169eb57468185ddd27a2e44b5c8b69061c04c6ed43",
	name: "getToolbox",
	filename: "src/features/toolbox/api.ts"
}, (opts) => getToolbox.__executeServer(opts));
var getToolbox = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getToolbox_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const row = (await (await requireAdmin(context.userId))`
      select host, username, password, every, last_sync_at, last_report from toolbox_link where id = 'school'
    `)[0];
	return {
		host: row?.host ?? "",
		username: row?.username ?? "",
		hasPassword: Boolean(row?.password),
		every: everyOf(row?.every),
		lastSyncAt: row?.last_sync_at ? new Date(row.last_sync_at).toISOString() : "",
		lastReport: row?.last_report ?? ""
	};
});
var saveToolbox_createServerFn_handler = createServerRpc({
	id: "c93bf6649818001ec793dd1156f5c2ec6b403ea874a564502f896523f41b0608",
	name: "saveToolbox",
	filename: "src/features/toolbox/api.ts"
}, (opts) => saveToolbox.__executeServer(opts));
var saveToolbox = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	host: hostOf(input.host),
	username: plain(input.username, 80),
	password: plain(input.password, 120),
	every: everyOf(input.every)
})).handler(saveToolbox_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const current = await sql`select password from toolbox_link where id = 'school'`;
	const { seal, open } = await import("./secret-box.server-e0yx-AYX.mjs").then((n) => n.r).then((n) => n.r);
	const kept = current[0]?.password?.startsWith("enc1:") ? current[0].password : seal(open(current[0]?.password || ""));
	const password = data.password ? seal(data.password) : kept;
	await sql`
      insert into toolbox_link (id, host, username, password, every)
      values ('school', ${data.host}, ${data.username}, ${password}, ${data.every})
      on conflict (id) do update set host = excluded.host, username = excluded.username, password = excluded.password, every = excluded.every
    `;
});
var syncToolbox_createServerFn_handler = createServerRpc({
	id: "624c7414f5b6ea69647f37f52921ea88a3f530b56252eaa7851d63da3992f2e8",
	name: "syncToolbox",
	filename: "src/features/toolbox/api.ts"
}, (opts) => syncToolbox.__executeServer(opts));
var syncToolbox = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(syncToolbox_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const report = await pullToolbox(sql);
	await remember(sql, report);
	return report;
});
var syncToolboxFile_createServerFn_handler = createServerRpc({
	id: "4a771238bf0e5c2ffcd6ee89021e1d90baadca8dc87760748574cd823f9b61aa",
	name: "syncToolboxFile",
	filename: "src/features/toolbox/api.ts"
}, (opts) => syncToolboxFile.__executeServer(opts));
var syncToolboxFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((text) => {
	if (typeof text !== "string" || text.length < 2 || text.length > 2e6) throw new Error("Het bestand is leeg of te groot.");
	return text;
}).handler(syncToolboxFile_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	let parsed;
	try {
		parsed = JSON.parse(data);
	} catch {
		parsed = csvRows(data);
	}
	const incoming = Array.isArray(parsed) && parsed[0] && "first" in parsed[0] ? parsed : rowsFromUnknown(parsed);
	if (incoming.length === 0) throw new Error("Geen leerlingen gevonden. Gebruik de JSON van de Toolbox-API of een CSV met voornaam, achternaam en klas.");
	const report = await applyRows(sql, incoming);
	await sql`
      insert into toolbox_link (id, last_sync_at, last_report)
      values ('school', now(), ${report.slice(0, 500)})
      on conflict (id) do update set last_sync_at = now(), last_report = excluded.last_report
    `;
	return report;
});
var runDueToolboxSync_createServerFn_handler = createServerRpc({
	id: "ea2ceb7c9e6440be158a0959aecd8000708a045cc093f4fb7d55a5a57dc70e0b",
	name: "runDueToolboxSync",
	filename: "src/features/toolbox/api.ts"
}, (opts) => runDueToolboxSync.__executeServer(opts));
var runDueToolboxSync = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(runDueToolboxSync_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const row = (await sql`
      select every, last_sync_at, host, password from toolbox_link where id = 'school'
    `)[0];
	if (!row?.host || !row.password || row.every === "off") return "";
	if ((row.last_sync_at ? Date.now() - new Date(row.last_sync_at).getTime() : Number.POSITIVE_INFINITY) < (row.every === "daily" ? 864e5 : 6048e5)) return "";
	const report = await pullToolbox(sql);
	await remember(sql, report);
	return report;
});
function csvRows(text) {
	const lines = text.split(/\r?\n/).filter((line) => line.trim());
	const head = (lines[0] ?? "").split(/[;,]/).map((cell) => cell.trim().toLowerCase());
	const index = (names) => head.findIndex((cell) => names.includes(cell));
	const first = index(["voornaam", "firstname"]);
	const last = index([
		"achternaam",
		"naam",
		"lastname"
	]);
	const klas = index(["klas", "class"]);
	const number = index(["leerlingnummer", "nummer"]);
	const email = index(["email", "e-mail"]);
	if (first < 0 || last < 0 || klas < 0) return [];
	return lines.slice(1).map((line) => {
		const cells = line.split(/[;,]/).map((cell) => cell.trim());
		return {
			first: cells[first] ?? "",
			last: cells[last] ?? "",
			className: cells[klas] ?? "",
			number: number >= 0 ? cells[number] ?? "" : "",
			email: email >= 0 ? (cells[email] ?? "").toLowerCase() : ""
		};
	}).filter((row) => row.first && row.last && row.className);
}
//#endregion
export { getToolbox_createServerFn_handler, runDueToolboxSync_createServerFn_handler, saveToolbox_createServerFn_handler, syncToolboxFile_createServerFn_handler, syncToolbox_createServerFn_handler };

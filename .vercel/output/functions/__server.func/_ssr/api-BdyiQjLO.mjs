import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-DgGJOn8r.mjs";
import { r as readLens } from "./lens-C9vCe8Yd.mjs";
import { t as ensureSchoolSchema } from "./schema-D-ykyXyG.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-BdyiQjLO.js
var kinds = /* @__PURE__ */ new Set([
	"lokaal",
	"kar",
	"materiaal"
]);
var slots = /* @__PURE__ */ new Set([
	"voormiddag",
	"namiddag",
	"hele dag"
]);
var devices = /* @__PURE__ */ new Set([
	"iPad",
	"Beamer",
	"Laptop",
	"MacBook",
	"Ander",
	"Werkman",
	"Secretariaat"
]);
var statuses = /* @__PURE__ */ new Set([
	"open",
	"bezig",
	"opgelost"
]);
var desks = /* @__PURE__ */ new Set([
	"ict",
	"werkman",
	"secretariaat"
]);
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}
function day(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Kies een datum.");
	return value;
}
async function roleOf(sql, userId) {
	const lens = await readLens(sql, userId);
	const users = await sql`select name from "user" where id = ${userId} limit 1`;
	const admin = await sql`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
	const teacher = await sql`select id from teachers where user_id = ${userId} limit 1`;
	const pupil = await sql`select id from students where user_id = ${userId} limit 1`;
	const parent = await sql`select id from guardians where user_id = ${userId} limit 1`;
	if (lens?.kind === "student" || lens?.kind === "parent" || !admin[0] && !teacher[0] && Boolean(pupil[0] || parent[0]) || lens?.kind !== "teacher" && !admin[0] && !teacher[0]) throw new Response("Forbidden", { status: 403 });
	return {
		admin: Boolean(admin[0]) && lens?.kind !== "teacher",
		teacher: Boolean(teacher[0]) || lens?.kind === "teacher",
		name: users[0]?.name ?? ""
	};
}
var assertReservationPage_createServerFn_handler = createServerRpc({
	id: "4196a9074c6ce2fa07948153b788f3dd1630e6b86957a37590c4521aa5d69a71",
	name: "assertReservationPage",
	filename: "src/features/reservations/api.ts"
}, (opts) => assertReservationPage.__executeServer(opts));
var assertReservationPage = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(assertReservationPage_createServerFn_handler, async ({ context }) => {
	try {
		await ensureSchoolSchema();
		const { getSql } = await import("./db-FdyHKmFz.mjs").then((n) => n.t).then((n) => n.t);
		await roleOf(await getSql(), context.userId);
		return true;
	} catch {
		return false;
	}
});
function roomKey(name) {
	return `rooster-${(name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "") || "lokaal").slice(0, 40)}`;
}
async function syncRosterRooms(sql) {
	await sql`alter table bookable_items add column if not exists room_code text not null default ''`;
	const rooms = await sql`select distinct trim(room) as room from schedule_slots where trim(room) <> ''`;
	if (rooms.length === 0) return;
	const existing = await sql`
    select id, name, room_code from bookable_items where kind = 'lokaal'
  `;
	const byName = /* @__PURE__ */ new Map();
	for (const item of existing) {
		const code = item.room_code.trim().toLowerCase();
		const name = item.name.trim().toLowerCase();
		if (code) byName.set(code, item);
		if (name) byName.set(name, item);
	}
	for (const row of rooms) {
		const name = row.room.trim();
		if (!name) continue;
		const found = byName.get(name.toLowerCase());
		if (found) {
			if (!found.room_code.trim()) {
				await sql`update bookable_items set room_code = ${name} where id = ${found.id} and trim(room_code) = ''`;
				found.room_code = name;
			}
			continue;
		}
		const id = roomKey(name);
		await sql`
      insert into bookable_items (id, kind, name, detail, room_code)
      values (${id}, 'lokaal', ${name}, 'Uit het rooster', ${name})
      on conflict (id) do update set room_code = excluded.room_code
      where bookable_items.room_code = ''
    `;
		byName.set(name.toLowerCase(), {
			id,
			room_code: name
		});
	}
}
var getReservations_createServerFn_handler = createServerRpc({
	id: "65bb3519d66b9f492555992f1338589e2d5df015f8a2f905e444bf31da06ca95",
	name: "getReservations",
	filename: "src/features/reservations/api.ts"
}, (opts) => getReservations.__executeServer(opts));
var getReservations = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getReservations_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-FdyHKmFz.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await syncRosterRooms(sql);
	const role = await roleOf(sql, context.userId);
	const items = await sql`
      select id, kind, name, detail from bookable_items order by kind, name
    `;
	const bookings = await sql`
      select b.id, b.item_id, i.name as item_name, b.who_name, b.starts_on, b.slot, b.note, b.user_id
      from bookings b
      join bookable_items i on i.id = b.item_id
      where b.starts_on >= current_date - 1
      order by b.starts_on, i.name
      limit 200
    `;
	const lessons = await sql`
      select b.id as item_id, s.day_of_week, s.period, s.subject_label, c.name as class_name, s.teacher_label
      from schedule_slots s
      join school_classes c on c.id = s.class_id
      join bookable_items b on b.kind = 'lokaal'
        and trim(s.room) <> ''
        and (
          lower(trim(b.room_code)) = lower(trim(s.room))
          or lower(trim(b.name)) = lower(trim(s.room))
        )
      order by s.day_of_week, s.period, c.name
    `;
	const tickets = await sql`
      select id, user_id, who_name, desk, device, place, problem, status, created_at
      from ict_tickets
      where user_id = ${context.userId} or ${role.admin}
      order by created_at desc
      limit 80
    `;
	return {
		canBook: role.admin || role.teacher,
		canManage: role.admin,
		items: items.map((row) => ({
			id: row.id,
			kind: kinds.has(row.kind) ? row.kind : "materiaal",
			name: row.name,
			detail: row.detail
		})),
		bookings: bookings.map((row) => ({
			id: row.id,
			itemId: row.item_id,
			itemName: row.item_name,
			who: row.who_name,
			date: String(row.starts_on).slice(0, 10),
			slot: row.slot,
			note: row.note,
			mine: row.user_id === context.userId
		})),
		lessons: lessons.map((row) => ({
			itemId: row.item_id,
			day: Number(row.day_of_week),
			period: Number(row.period),
			subject: row.subject_label,
			className: row.class_name,
			teacher: row.teacher_label
		})),
		tickets: tickets.map((row) => ({
			id: row.id,
			who: row.who_name,
			desk: desks.has(row.desk ?? "") ? row.desk : "ict",
			device: row.device,
			place: row.place,
			problem: row.problem,
			status: statuses.has(row.status) ? row.status : "open",
			at: new Date(row.created_at).toISOString(),
			mine: row.user_id === context.userId
		}))
	};
});
var saveBooking_createServerFn_handler = createServerRpc({
	id: "9210f3d9ef0ba96ea0c4a52b56772c8a4fdde0d1d395e09faf23ec5d6234bf05",
	name: "saveBooking",
	filename: "src/features/reservations/api.ts"
}, (opts) => saveBooking.__executeServer(opts));
var saveBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const itemId = plain(input.itemId, 80);
	const slot = plain(input.slot, 20);
	if (!itemId) throw new Error("Kies wat je reserveert.");
	if (!slots.has(slot)) throw new Error("Kies voormiddag, namiddag of de hele dag.");
	return {
		itemId,
		date: day(input.date),
		slot,
		note: plain(input.note, 200)
	};
}).handler(saveBooking_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-FdyHKmFz.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const role = await roleOf(sql, context.userId);
	if (!role.admin && !role.teacher) throw new Error("Enkel leerkrachten reserveren een lokaal of een kar.");
	const item = await sql`select name from bookable_items where id = ${data.itemId} limit 1`;
	if (!item[0]) throw new Error("Dat staat niet in de lijst.");
	if ((await sql`
      select id from bookings
      where item_id = ${data.itemId} and starts_on = ${data.date}
        and (slot = 'hele dag' or ${data.slot} = 'hele dag' or slot = ${data.slot})
      limit 1
    `)[0]) throw new Error("Dat is dan al gereserveerd.");
	const id = crypto.randomUUID();
	await sql`
      insert into bookings (id, item_id, user_id, who_name, starts_on, slot, note)
      values (${id}, ${data.itemId}, ${context.userId}, ${role.name}, ${data.date}, ${data.slot}, ${data.note})
    `;
	return {
		id,
		itemId: data.itemId,
		itemName: item[0].name,
		who: role.name,
		date: data.date,
		slot: data.slot,
		note: data.note,
		mine: true
	};
});
var cancelBooking_createServerFn_handler = createServerRpc({
	id: "a50d1f6dc25eaeacacc9755c5b9db84e4ad618bc07d4c9cb85bbf5add4400246",
	name: "cancelBooking",
	filename: "src/features/reservations/api.ts"
}, (opts) => cancelBooking.__executeServer(opts));
var cancelBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	const clean = plain(id, 80);
	if (clean.length < 8) throw new Error("Reservatie ontbreekt.");
	return clean;
}).handler(cancelBooking_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-FdyHKmFz.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const role = await roleOf(sql, context.userId);
	const rows = await sql`select user_id from bookings where id = ${data} limit 1`;
	if (!rows[0]) return;
	if (!role.admin && rows[0].user_id !== context.userId) throw new Error("Deze reservatie is niet van jou.");
	await sql`delete from bookings where id = ${data}`;
});
var addBookable_createServerFn_handler = createServerRpc({
	id: "e1322950f100f297c5cdde712231144826431ac60ad76395fa0bff693b92580a",
	name: "addBookable",
	filename: "src/features/reservations/api.ts"
}, (opts) => addBookable.__executeServer(opts));
var addBookable = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const kind = plain(input.kind, 20);
	const name = plain(input.name, 80);
	if (!kinds.has(kind)) throw new Error("Kies lokaal, kar of materiaal.");
	if (name.length < 2) throw new Error("De naam is te kort.");
	return {
		kind,
		name,
		detail: plain(input.detail, 120)
	};
}).handler(addBookable_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-FdyHKmFz.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (!(await roleOf(sql, context.userId)).admin) throw new Error("Enkel het secretariaat voegt iets toe.");
	await sql`
      insert into bookable_items (id, kind, name, detail)
      values (${crypto.randomUUID()}, ${data.kind}, ${data.name}, ${data.detail})
    `;
});
var saveBookable_createServerFn_handler = createServerRpc({
	id: "0ea7044b28dd0d3b18559a184188ae0622238ab728562e211fe34eb850d74f12",
	name: "saveBookable",
	filename: "src/features/reservations/api.ts"
}, (opts) => saveBookable.__executeServer(opts));
var saveBookable = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input.id, 80);
	const name = plain(input.name, 80);
	if (id.length < 2) throw new Error("Kies een lokaal.");
	if (name.length < 2) throw new Error("De naam is te kort.");
	return {
		id,
		name,
		detail: plain(input.detail, 120)
	};
}).handler(saveBookable_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-FdyHKmFz.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (!(await roleOf(sql, context.userId)).admin) throw new Error("Enkel het secretariaat wijzigt een lokaal.");
	if (!(await sql`select id from bookable_items where id = ${data.id} limit 1`)[0]) throw new Error("Dat staat niet in de lijst.");
	await sql`update bookable_items set name = ${data.name}, detail = ${data.detail} where id = ${data.id}`;
});
var removeBookable_createServerFn_handler = createServerRpc({
	id: "1d44cd6449c1dba3bbff23ac4ab6c989bcd0ef24e9964ac70ce589f3c6093fc4",
	name: "removeBookable",
	filename: "src/features/reservations/api.ts"
}, (opts) => removeBookable.__executeServer(opts));
var removeBookable = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	const clean = plain(id, 80);
	if (clean.length < 2) throw new Error("Kies een lokaal.");
	return clean;
}).handler(removeBookable_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-FdyHKmFz.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (!(await roleOf(sql, context.userId)).admin) throw new Error("Enkel het secretariaat schrapt een lokaal.");
	await sql`delete from bookable_items where id = ${data}`;
});
var saveTicket_createServerFn_handler = createServerRpc({
	id: "4cf845373e410d698a828ea22b732b7aa6a444866abc9119f603fea118d21bac",
	name: "saveTicket",
	filename: "src/features/reservations/api.ts"
}, (opts) => saveTicket.__executeServer(opts));
var saveTicket = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const desk = plain(input.desk, 20) || "ict";
	if (!desks.has(desk)) throw new Error("Kies ICT, de werkman of het secretariaat.");
	const problem = plain(input.problem, 800);
	const place = plain(input.place, 80);
	if (problem.length < 4) throw new Error(desk === "secretariaat" ? "Schrijf kort wat je vraagt." : "Schrijf kort wat er mis is.");
	if (desk === "werkman" && place.length < 2) throw new Error("Zeg in welk lokaal het is.");
	let device = plain(input.device, 40);
	if (desk === "werkman") device = "Werkman";
	if (desk === "secretariaat") device = "Secretariaat";
	if (desk === "ict" && !devices.has(device)) throw new Error("Kies iPad, beamer, laptop of ander.");
	return {
		desk,
		device,
		place,
		problem
	};
}).handler(saveTicket_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-FdyHKmFz.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const role = await roleOf(sql, context.userId);
	await sql`
      insert into ict_tickets (id, user_id, who_name, desk, device, place, problem)
      values (${crypto.randomUUID()}, ${context.userId}, ${role.name}, ${data.desk}, ${data.device}, ${data.place}, ${data.problem})
    `;
});
var setTicketStatus_createServerFn_handler = createServerRpc({
	id: "af4f1f657062a0105cc2a9c6a8e7b90a6a905c369283f0038e6a24b0bd12af78",
	name: "setTicketStatus",
	filename: "src/features/reservations/api.ts"
}, (opts) => setTicketStatus.__executeServer(opts));
var setTicketStatus = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input.id, 80);
	const status = plain(input.status, 20);
	if (id.length < 8) throw new Error("Melding ontbreekt.");
	if (!statuses.has(status)) throw new Error("Kies open, bezig of opgelost.");
	return {
		id,
		status
	};
}).handler(setTicketStatus_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-FdyHKmFz.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (!(await roleOf(sql, context.userId)).admin) throw new Error("Enkel het secretariaat zet een melding op opgelost.");
	await sql`update ict_tickets set status = ${data.status} where id = ${data.id}`;
});
//#endregion
export { addBookable_createServerFn_handler, assertReservationPage_createServerFn_handler, cancelBooking_createServerFn_handler, getReservations_createServerFn_handler, removeBookable_createServerFn_handler, saveBookable_createServerFn_handler, saveBooking_createServerFn_handler, saveTicket_createServerFn_handler, setTicketStatus_createServerFn_handler };

import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-DPHfpey5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-BcfnOfqc.js
var api_BcfnOfqc_exports = /* @__PURE__ */ __exportAll({
	a: () => removeBookable,
	c: () => saveTicket,
	i: () => getReservations,
	l: () => setTicketStatus,
	n: () => api_exports,
	o: () => saveBookable,
	r: () => cancelBooking,
	s: () => saveBooking,
	t: () => addBookable
});
var api_exports = /* @__PURE__ */ __exportAll$1({
	addBookable: () => addBookable,
	cancelBooking: () => cancelBooking,
	getReservations: () => getReservations,
	removeBookable: () => removeBookable,
	saveBookable: () => saveBookable,
	saveBooking: () => saveBooking,
	saveTicket: () => saveTicket,
	setTicketStatus: () => setTicketStatus,
	syncRosterRooms: () => syncRosterRooms
});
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
var getReservations = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("65bb3519d66b9f492555992f1338589e2d5df015f8a2f905e444bf31da06ca95"));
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
}).handler(createSsrRpc("9210f3d9ef0ba96ea0c4a52b56772c8a4fdde0d1d395e09faf23ec5d6234bf05"));
var cancelBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	const clean = plain(id, 80);
	if (clean.length < 8) throw new Error("Reservatie ontbreekt.");
	return clean;
}).handler(createSsrRpc("a50d1f6dc25eaeacacc9755c5b9db84e4ad618bc07d4c9cb85bbf5add4400246"));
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
}).handler(createSsrRpc("e1322950f100f297c5cdde712231144826431ac60ad76395fa0bff693b92580a"));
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
}).handler(createSsrRpc("0ea7044b28dd0d3b18559a184188ae0622238ab728562e211fe34eb850d74f12"));
var removeBookable = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	const clean = plain(id, 80);
	if (clean.length < 2) throw new Error("Kies een lokaal.");
	return clean;
}).handler(createSsrRpc("1d44cd6449c1dba3bbff23ac4ab6c989bcd0ef24e9964ac70ce589f3c6093fc4"));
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
}).handler(createSsrRpc("4cf845373e410d698a828ea22b732b7aa6a444866abc9119f603fea118d21bac"));
var setTicketStatus = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input.id, 80);
	const status = plain(input.status, 20);
	if (id.length < 8) throw new Error("Melding ontbreekt.");
	if (!statuses.has(status)) throw new Error("Kies open, bezig of opgelost.");
	return {
		id,
		status
	};
}).handler(createSsrRpc("af4f1f657062a0105cc2a9c6a8e7b90a6a905c369283f0038e6a24b0bd12af78"));
//#endregion
export { removeBookable as a, saveTicket as c, getReservations as i, setTicketStatus as l, api_BcfnOfqc_exports as n, saveBookable as o, cancelBooking as r, saveBooking as s, addBookable as t };

import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-3qKb-xG7.mjs";
import { requireAdmin } from "./access-Bl6pzSgv.mjs";
import { r as readLens } from "./lens-C9vCe8Yd.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/edit-api-C1KgTD4C.js
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}
function bodyOf(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").replace(/\r\n/g, "\n").trim().slice(0, max);
}
function urlOf(value) {
	const url = plain(value, 400);
	if (!url) return null;
	if (!/^https?:\/\/\S+$/i.test(url)) throw new Error("Een link begint met https://");
	return url;
}
async function desk(userId) {
	const sql = await requireAdmin(userId);
	if (await readLens(sql, userId)) throw new Error("Je bekijkt een voorbeeld. Ga terug naar je account om de startpagina te wijzigen.");
	return sql;
}
var canEditHome_createServerFn_handler = createServerRpc({
	id: "c74d70312eccdaa14a2bb24f400ee95e5e1023944d90ef4d496c8ba0a485437d",
	name: "canEditHome",
	filename: "src/features/start/edit-api.ts"
}, (opts) => canEditHome.__executeServer(opts));
var canEditHome = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(canEditHome_createServerFn_handler, async ({ context }) => {
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	if (!(await sql`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`)[0]) return false;
	return !await readLens(sql, context.userId);
});
var saveFrame_createServerFn_handler = createServerRpc({
	id: "c1b974c85b3f0e47ff59dc7baccf6a3d2cc23c75c69f8913c105c8dd3f586309",
	name: "saveFrame",
	filename: "src/features/start/edit-api.ts"
}, (opts) => saveFrame.__executeServer(opts));
var saveFrame = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input.id, 40);
	const title = plain(input.title, 160);
	if (!id || title.length < 1) throw new Error("Het kader heeft een titel nodig.");
	const actions = (input.actions ?? []).slice(0, 8).map((action) => ({
		id: plain(action.id, 40),
		label: plain(action.label, 160),
		url: typeof action.url === "string" ? action.url : ""
	}));
	if (actions.some((action) => !action.id || action.label.length < 1)) throw new Error("Elke link heeft een tekst nodig.");
	return {
		id,
		title,
		body: bodyOf(input.body, 2e3),
		actions: actions.map((action) => ({
			...action,
			url: urlOf(action.url)
		}))
	};
}).handler(saveFrame_createServerFn_handler, async ({ context, data }) => {
	const sql = await desk(context.userId);
	if (!(await sql`select id from notices where id = ${data.id} limit 1`)[0]) throw new Error("Dit kader bestaat niet.");
	await sql`update notices set title = ${data.title}, body = ${data.body} where id = ${data.id}`;
	for (const action of data.actions) {
		const rows = await sql`select link_placement from notice_actions where id = ${action.id} and notice_id = ${data.id} limit 1`;
		if (!rows[0]) continue;
		await sql`update notice_actions set label = ${action.label} where id = ${action.id}`;
		if (rows[0].link_placement) await sql`update external_links set url = ${action.url} where placement = ${rows[0].link_placement}`;
	}
});
var saveDuty_createServerFn_handler = createServerRpc({
	id: "cb47f613d34a19c2b129ec582fb1b1042bc9e5df220fa0c1ba2402b4a0deb5e0",
	name: "saveDuty",
	filename: "src/features/start/edit-api.ts"
}, (opts) => saveDuty.__executeServer(opts));
var saveDuty = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const position = Number(input.position);
	const heading = plain(input.heading, 80);
	if (!Number.isInteger(position) || position < 0 || position > 7 || !heading) throw new Error("Die kolom bestaat niet.");
	return {
		position,
		heading,
		detail: bodyOf(input.detail, 240)
	};
}).handler(saveDuty_createServerFn_handler, async ({ context, data }) => {
	await (await desk(context.userId))`update duty_columns set heading = ${data.heading}, detail = ${data.detail} where position = ${data.position}`;
});
var saveWeekCell_createServerFn_handler = createServerRpc({
	id: "cfdb1b6563375c18fef394dab15c598742d07f8fd29f7a1e4830d209b4407023",
	name: "saveWeekCell",
	filename: "src/features/start/edit-api.ts"
}, (opts) => saveWeekCell.__executeServer(opts));
var saveWeekCell = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const weekIndex = Number(input.weekIndex);
	const dayIndex = Number(input.dayIndex);
	const dayLabel = plain(input.dayLabel, 40);
	if (![0, 1].includes(weekIndex) || dayIndex < 0 || dayIndex > 6 || !dayLabel) throw new Error("Die dag bestaat niet.");
	return {
		weekIndex,
		dayIndex,
		dayLabel,
		body: bodyOf(input.body, 400)
	};
}).handler(saveWeekCell_createServerFn_handler, async ({ context, data }) => {
	await (await desk(context.userId))`
      update week_cells set day_label = ${data.dayLabel}, body = ${data.body}
      where week_index = ${data.weekIndex} and day_index = ${data.dayIndex}
    `;
});
var saveHomeLink_createServerFn_handler = createServerRpc({
	id: "c9334d25ae25a26ee2792f19fc438771dc8728797fbf84a9afcb1e12cf7600b7",
	name: "saveHomeLink",
	filename: "src/features/start/edit-api.ts"
}, (opts) => saveHomeLink.__executeServer(opts));
var saveHomeLink = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input.id, 40);
	const label = plain(input.label, 80);
	if (!id || label.length < 2) throw new Error("Geef de link een naam.");
	return {
		id,
		label,
		url: urlOf(input.url),
		showInMenu: Boolean(input.showInMenu)
	};
}).handler(saveHomeLink_createServerFn_handler, async ({ context, data }) => {
	const sql = await desk(context.userId);
	if (!(await sql`select id from external_links where id = ${data.id} limit 1`)[0]) throw new Error("Die link bestaat niet.");
	await sql`update external_links set label = ${data.label}, url = ${data.url}, show_in_menu = ${data.showInMenu} where id = ${data.id}`;
});
var addHomeLink_createServerFn_handler = createServerRpc({
	id: "e81b462cdef7924a4c371750560191999b809a41efa701ec2c7e571162793c0e",
	name: "addHomeLink",
	filename: "src/features/start/edit-api.ts"
}, (opts) => addHomeLink.__executeServer(opts));
var addHomeLink = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const label = plain(input.label, 80);
	const url = urlOf(input.url);
	if (label.length < 2 || !url) throw new Error("Naam en https-adres zijn allebei nodig.");
	return {
		label,
		url
	};
}).handler(addHomeLink_createServerFn_handler, async ({ context, data }) => {
	const sql = await desk(context.userId);
	const id = `link-${crypto.randomUUID().slice(0, 8)}`;
	const order = await sql`select coalesce(max(sort_order), 0) + 1 as next from external_links`;
	await sql`
      insert into external_links (id, label, url, placement, show_in_menu, sort_order)
      values (${id}, ${data.label}, ${data.url}, ${id}, true, ${order[0]?.next ?? 20})
    `;
});
var removeHomeLink_createServerFn_handler = createServerRpc({
	id: "9471ead4630eddd438b6914341803cb0954f6db27103d19748277a47efd0a0ec",
	name: "removeHomeLink",
	filename: "src/features/start/edit-api.ts"
}, (opts) => removeHomeLink.__executeServer(opts));
var removeHomeLink = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 40)).handler(removeHomeLink_createServerFn_handler, async ({ context, data }) => {
	const sql = await desk(context.userId);
	const rows = await sql`select placement from external_links where id = ${data} limit 1`;
	if (!rows[0]) return;
	if ((await sql`select id from notice_actions where link_placement = ${rows[0].placement} limit 1`)[0]) throw new Error("Deze link hoort bij een kader. Maak het adres leeg via het pennetje van dat kader.");
	await sql`delete from external_links where id = ${data}`;
});
var WEEKDAYS = [
	"ZONDAG",
	"MAANDAG",
	"DINSDAG",
	"WOENSDAG",
	"DONDERDAG",
	"VRIJDAG",
	"ZATERDAG"
];
function brusselsYear(now = /* @__PURE__ */ new Date()) {
	const [year, month] = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Europe/Brussels",
		year: "numeric",
		month: "2-digit"
	}).format(now).split("-").map(Number);
	return {
		year,
		month
	};
}
function yearFor(labelMonth, today) {
	if (labelMonth <= 7 && today.month >= 8) return today.year + 1;
	if (labelMonth >= 8 && today.month <= 7) return today.year - 1;
	return today.year;
}
function shiftLabel(label, days, today) {
	const match = label.match(/(\d{1,2})\/(\d{1,2})/);
	if (!match) return label;
	const day = Number(match[1]);
	const month = Number(match[2]);
	const date = new Date(Date.UTC(yearFor(month, today), month - 1, day + days));
	return `${WEEKDAYS[date.getUTCDay()]} ${String(date.getUTCDate()).padStart(2, "0")}/${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}
var saveWeekBoard_createServerFn_handler = createServerRpc({
	id: "58bf4dfef82d0ac7236edf3c91a75bfb6652c5c0b3a7539cc68eaa79ac13e45a",
	name: "saveWeekBoard",
	filename: "src/features/start/edit-api.ts"
}, (opts) => saveWeekBoard.__executeServer(opts));
var saveWeekBoard = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const cells = (input.cells ?? []).slice(0, 14).map((cell) => {
		const weekIndex = Number(cell.weekIndex);
		const dayIndex = Number(cell.dayIndex);
		const dayLabel = plain(cell.dayLabel, 40);
		if (![0, 1].includes(weekIndex) || dayIndex < 0 || dayIndex > 6 || !dayLabel) throw new Error("Een dag klopt niet.");
		return {
			weekIndex,
			dayIndex,
			dayLabel,
			body: bodyOf(cell.body, 400)
		};
	});
	if (cells.length === 0) throw new Error("De kalender is leeg.");
	return { cells };
}).handler(saveWeekBoard_createServerFn_handler, async ({ context, data }) => {
	const sql = await desk(context.userId);
	for (const cell of data.cells) await sql`
        update week_cells set day_label = ${cell.dayLabel}, body = ${cell.body}
        where week_index = ${cell.weekIndex} and day_index = ${cell.dayIndex}
      `;
});
var shiftWeekBoard_createServerFn_handler = createServerRpc({
	id: "1b3a9a46a69abf82c2851f8e0e78277b0576b0c3432d5db97f946ef0c656b178",
	name: "shiftWeekBoard",
	filename: "src/features/start/edit-api.ts"
}, (opts) => shiftWeekBoard.__executeServer(opts));
var shiftWeekBoard = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(shiftWeekBoard_createServerFn_handler, async ({ context }) => {
	const sql = await desk(context.userId);
	const rows = await sql`
      select week_index, day_index, day_label from week_cells order by week_index, day_index
    `;
	const today = brusselsYear();
	for (const row of rows) await sql`update week_cells set day_label = ${shiftLabel(row.day_label, 7, today)} where week_index = ${row.week_index} and day_index = ${row.day_index}`;
});
function imageOf(value) {
	if (typeof value !== "string") return "";
	const image = value.trim();
	if (!image) return "";
	if (/^https:\/\/\S+$/i.test(image) && image.length <= 400) return image;
	if (/^data:image\/jpeg;base64,[a-z0-9+/=\s]+$/i.test(image) && image.length <= 12e4) return image.replace(/\s/g, "");
	throw new Error("Kies een foto, of een adres dat met https:// begint.");
}
var addHomeCard_createServerFn_handler = createServerRpc({
	id: "8745019a469c5281efb9635318101d9214b65424d1772a08832a6ed709b90426",
	name: "addHomeCard",
	filename: "src/features/start/edit-api.ts"
}, (opts) => addHomeCard.__executeServer(opts));
var addHomeCard = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const region = input.region === "right" ? "right" : input.region === "left" ? "left" : "";
	const title = plain(input.title, 80);
	if (!region || title.length < 2) throw new Error("Geef de kaart een titel en een kant.");
	return {
		region,
		title
	};
}).handler(addHomeCard_createServerFn_handler, async ({ context, data }) => {
	const sql = await desk(context.userId);
	const id = `card-${crypto.randomUUID().slice(0, 8)}`;
	const order = await sql`select coalesce(max(sort_order), 0) + 1 as next from notices where region = ${data.region}`;
	await sql`
      insert into notices (id, region, layout, title, body, image, sort_order)
      values (${id}, ${data.region}, 'card', ${data.title}, '', '', ${order[0]?.next ?? 20})
    `;
	return { id };
});
var saveHomeCard_createServerFn_handler = createServerRpc({
	id: "788875adc0d7862c2aaca33f31da315836944aeabc3168d6cf50935779bb6e97",
	name: "saveHomeCard",
	filename: "src/features/start/edit-api.ts"
}, (opts) => saveHomeCard.__executeServer(opts));
var saveHomeCard = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input.id, 40);
	const title = plain(input.title, 80);
	if (!id.startsWith("card-") || title.length < 2) throw new Error("Deze kaart kan je zo niet bewaren.");
	const buttons = (input.buttons ?? []).slice(0, 4).map((button) => ({
		label: plain(button.label, 40),
		url: typeof button.url === "string" ? button.url.trim() : ""
	})).filter((button) => button.label || button.url);
	if (buttons.some((button) => button.label.length < 1 || !button.url)) throw new Error("Elke knop heeft een tekst en een https-adres.");
	return {
		id,
		title,
		body: bodyOf(input.body, 600),
		image: imageOf(input.image),
		buttons: buttons.map((button) => ({
			...button,
			url: urlOf(button.url)
		}))
	};
}).handler(saveHomeCard_createServerFn_handler, async ({ context, data }) => {
	const sql = await desk(context.userId);
	if (!(await sql`select id from notices where id = ${data.id} and layout = 'card' limit 1`)[0]) throw new Error("Deze kaart bestaat niet.");
	await sql`update notices set title = ${data.title}, body = ${data.body}, image = ${data.image} where id = ${data.id}`;
	const old = await sql`select link_placement from notice_actions where notice_id = ${data.id}`;
	await sql`delete from notice_actions where notice_id = ${data.id}`;
	for (const action of old) if (action.link_placement) await sql`delete from external_links where placement = ${action.link_placement}`;
	for (const [index, button] of data.buttons.entries()) {
		const placement = `${data.id}-k${index}`;
		await sql`
        insert into external_links (id, label, url, placement, show_in_menu, sort_order)
        values (${placement}, ${button.label}, ${button.url}, ${placement}, false, ${index})
      `;
		await sql`
        insert into notice_actions (id, notice_id, label, kind, link_placement, sort_order)
        values (${placement}, ${data.id}, ${button.label}, 'link', ${placement}, ${index})
      `;
	}
});
var removeHomeCard_createServerFn_handler = createServerRpc({
	id: "64192d56fae8f1d2bec2f070c2fe0f1eda503808eec08284d736ae87d843dece",
	name: "removeHomeCard",
	filename: "src/features/start/edit-api.ts"
}, (opts) => removeHomeCard.__executeServer(opts));
var removeHomeCard = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	const clean = plain(id, 40);
	if (!clean.startsWith("card-")) throw new Error("Dit kader hoort bij de school. Dat schrap je niet.");
	return clean;
}).handler(removeHomeCard_createServerFn_handler, async ({ context, data }) => {
	const sql = await desk(context.userId);
	if (!(await sql`select id from notices where id = ${data} and layout = 'card' limit 1`)[0]) return;
	const old = await sql`select link_placement from notice_actions where notice_id = ${data}`;
	await sql`delete from notice_actions where notice_id = ${data}`;
	for (const action of old) if (action.link_placement) await sql`delete from external_links where placement = ${action.link_placement}`;
	await sql`delete from notices where id = ${data}`;
});
//#endregion
export { addHomeCard_createServerFn_handler, addHomeLink_createServerFn_handler, canEditHome_createServerFn_handler, removeHomeCard_createServerFn_handler, removeHomeLink_createServerFn_handler, saveDuty_createServerFn_handler, saveFrame_createServerFn_handler, saveHomeCard_createServerFn_handler, saveHomeLink_createServerFn_handler, saveWeekBoard_createServerFn_handler, saveWeekCell_createServerFn_handler, shiftWeekBoard_createServerFn_handler };

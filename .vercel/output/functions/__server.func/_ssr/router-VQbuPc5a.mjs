import { o as __toESM, r as __exportAll } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { C as useRouter, J as redirect, _ as lazyRouteComponent, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, v as createFileRoute, y as createRootRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BVwO3Car.mjs";
import { n as parentFamily, r as readLens } from "./lens-C9vCe8Yd.mjs";
import { n as assertSafeUpload } from "./safe-file-UZEZ05e-.mjs";
import { Bt as literal, Ht as number, Kt as string, Ut as object, qt as union } from "../_libs/@better-auth/core+[...].mjs";
import { t as getStartDashboard } from "./api-DLgBpT86.mjs";
import { t as ensureSchoolSchema } from "./schema-CJp6Dbpn.mjs";
import { n as subjectPalette, t as subjectKey } from "./types-B39xPkC0.mjs";
import { a as TriangleAlert } from "../_libs/lucide-react.mjs";
import { r as assertReservationPage } from "./api-C-cBzi5o.mjs";
import { t as auth } from "./server-pj_Vi4x1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin._tab-LgK4FCNA.js
var $$splitComponentImporter$18 = () => import("./admin._tab-BA0S7Dr5.mjs");
var Route$23 = createFileRoute("/admin/$tab")({
	head: () => ({ meta: [{ title: "Administratie — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$18, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/api-CWP4ZkWT.js
function iso(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}
function mondayOf(isoDate) {
	const [year, month, day] = isoDate.split("-").map(Number);
	const date = new Date(Date.UTC(year, month - 1, day));
	const weekday = date.getUTCDay();
	if (weekday === 6) {
		date.setUTCDate(date.getUTCDate() + 2);
		return date.toISOString().slice(0, 10);
	}
	if (weekday === 0) {
		date.setUTCDate(date.getUTCDate() + 1);
		return date.toISOString().slice(0, 10);
	}
	const diff = 1 - weekday;
	date.setUTCDate(date.getUTCDate() + diff);
	return date.toISOString().slice(0, 10);
}
function addDays(isoDate, count) {
	const [year, month, day] = isoDate.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, day + count)).toISOString().slice(0, 10);
}
function todayIso() {
	return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(/* @__PURE__ */ new Date());
}
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}
function linkOf(value) {
	const link = plain(value, 400);
	if (!link) return "";
	if (!/^https?:\/\//i.test(link)) throw new Error("Een bijlage-link begint met http:// of https://.");
	return link;
}
function num(value) {
	return typeof value === "number" ? value : Number(value ?? 0);
}
var linkedUsers = /* @__PURE__ */ new Set();
async function linkPeople(sql, userId) {
	if (linkedUsers.has(userId)) return;
	const email = (await sql`select email from "user" where id = ${userId} limit 1`)[0]?.email?.toLowerCase() ?? "";
	if (!email) return;
	await sql`update students set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
	await sql`update teachers set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
	await sql`update guardians set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
	linkedUsers.add(userId);
}
async function readViewer(sql, userId) {
	await linkPeople(sql, userId);
	const admin = await sql`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
	const teachers = await sql`select id from teachers where user_id = ${userId} limit 1`;
	const students = await sql`
    select s.class_id, c.name as class_name from students s
    left join school_classes c on c.id = s.class_id
    where s.user_id = ${userId} limit 1
  `;
	const children = await sql`
    select distinct s.id, s.first_name, s.last_name, s.class_id, c.name as class_name
    from guardians g
    join students s on s.id = g.student_id
    left join school_classes c on c.id = s.class_id
    where g.user_id = ${userId}
    order by s.last_name, s.first_name
  `;
	const isAdmin = Boolean(admin[0]);
	const teacherId = teachers[0]?.id ?? null;
	const student = students[0];
	const kids = children.map((row) => ({
		id: row.id,
		name: `${row.first_name} ${row.last_name}`,
		classId: row.class_id,
		className: row.class_name
	}));
	const role = isAdmin ? "admin" : teacherId ? "teacher" : student ? "student" : kids.length ? "parent" : "member";
	const lens = await readLens(sql, userId);
	if (lens?.kind === "student") {
		const rows = await sql`
      select s.class_id, c.name as class_name from students s
      left join school_classes c on c.id = s.class_id
      where s.id = ${lens.personId} limit 1
    `;
		return {
			role: "student",
			teacherId: null,
			isAdmin: false,
			classId: rows[0]?.class_id ?? null,
			className: rows[0]?.class_name ?? null,
			children: []
		};
	}
	if (lens?.kind === "teacher") return {
		role: "teacher",
		teacherId: lens.personId,
		isAdmin: false,
		classId: null,
		className: null,
		children: []
	};
	if (lens?.kind === "parent") return {
		role: "parent",
		teacherId: null,
		isAdmin: false,
		classId: null,
		className: null,
		children: (await parentFamily(sql, lens)).map((person) => ({
			id: person.id,
			name: `${person.first_name} ${person.last_name}`,
			classId: person.class_id,
			className: person.class_name
		}))
	};
	return {
		role,
		teacherId,
		isAdmin,
		classId: student?.class_id ?? null,
		className: student?.class_name ?? null,
		children: kids
	};
}
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("33480b1cfe56b5d7e64604aafe85bbe7d0763bf2d42464bb49cb75bf7e1c7e4f"));
var getPlannerWeek = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	weekStart: mondayOf(iso(input?.weekStart) ?? todayIso()),
	childId: typeof input?.childId === "string" ? input.childId : "",
	classId: typeof input?.classId === "string" ? input.classId : "",
	teacherId: typeof input?.teacherId === "string" ? input.teacherId : ""
})).handler(createSsrRpc("9aa267cf32c5f18c23dd30ddc8e8183dfd4c742781d591332159fe4e980cbb62"));
function scaleOf(value) {
	if (value === "small" || value === "large" || value === "exam" || value === "material") return value;
	return "";
}
function periodFromTime(value) {
	const match = /^(\d{1,2})/.exec(value.trim());
	if (!match) return 0;
	const hour = Number(match[1]);
	if (hour < 8 || hour > 18) return 0;
	return Math.min(12, hour - 7);
}
function asPeriod(value) {
	const period = num(value ?? 0);
	if (!Number.isInteger(period) || period < 0 || period > 12) return 0;
	return period;
}
var searchPlanner = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((query) => typeof query === "string" ? query.trim().slice(0, 40) : "").handler(createSsrRpc("d38a09cc8b0dc1d98ba62070c703d5f0020aeb27ebdc4b786e9f37d92ccbd55f"));
var importUntis = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((text) => {
	if (typeof text !== "string" || text.length < 2 || text.length > 5e5) throw new Error("Het roosterbestand is leeg of te groot.");
	return text;
}).handler(createSsrRpc("b856f3b902bc9129d72d04904e7f2cd7812d1cee5877aee19a5791b08155017f"));
var saveLesson = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	slotId: input.slotId,
	occursOn: iso(input.occursOn) ?? "",
	topic: plain(input.topic, 200),
	homework: plain(input.homework, 2e3),
	linkUrl: linkOf(input.linkUrl),
	file: fileOf(input.fileName, input.fileMime, input.fileBase64)
})).handler(createSsrRpc("4c92d6c7483fbd0756d9fa62500c2a243274ab284da9aa0b8f03b089ddc6960e"));
var saveAssessment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (input.kind !== "task" && input.kind !== "test") throw new Error("Kies een taak of een toets.");
	const scale = scaleOf(typeof input.scale === "string" ? input.scale : "");
	if ((scale === "small" || scale === "large" || scale === "exam") && input.kind !== "test") throw new Error("Kies de soort opnieuw.");
	if (scale === "material" && input.kind !== "task") throw new Error("Kies de soort opnieuw.");
	const title = plain(input.title, 160);
	if (title.length < 2) throw new Error("Geef de taak of toets een naam.");
	return {
		slotId: input.slotId,
		occursOn: iso(input.occursOn) ?? "",
		kind: input.kind,
		scale,
		title,
		body: plain(input.body, 2e3),
		linkUrl: linkOf(input.linkUrl),
		file: fileOf(input.fileName, input.fileMime, input.fileBase64),
		goalIds: Array.isArray(input.goalIds) ? input.goalIds.filter((id) => typeof id === "string").slice(0, 24) : []
	};
}).handler(createSsrRpc("326117d25e9f675919cc7153ca703736afdc927bdfe2bb9c1e1290687c164e88"));
function fileOf(name, mime, content) {
	if (typeof content !== "string" || !content) return null;
	const raw = content.includes(",") ? content.slice(content.indexOf(",") + 1) : content;
	const cleanName = plain(name, 120) || "bijlage";
	const cleanMime = plain(mime, 120);
	return assertSafeUpload(cleanName, cleanMime, raw);
}
var getPlannerFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Bijlage ontbreekt.");
	return id;
}).handler(createSsrRpc("a9971f95f76c7fcd62882060f349e6275236cd15f96b075117dd851f6a5cd7ea"));
var getPlannerTodos = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	childId: typeof input?.childId === "string" ? input.childId : "",
	classId: typeof input?.classId === "string" ? input.classId : ""
})).handler(createSsrRpc("55a3fa37122c0f05ac692e9db0ecd790fa498d4204e3af4e5d0aa3be8eaa1c45"));
var saveOwnPlan = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) throw new Error("Kies een datum.");
	const title = plain(input.title, 140);
	if (title.length < 2) throw new Error("Geef je to do een naam.");
	const period = asPeriod(input.period ?? 0);
	return {
		date: input.date,
		title,
		remind: Boolean(input.remind),
		period
	};
}).handler(createSsrRpc("57e67b5e9685cf8b7ad15b022392bd2e0fe30465509338b3b785b87caf171805"));
var saveMeeting = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) throw new Error("Kies een datum.");
	const title = plain(input.title, 140);
	if (title.length < 2) throw new Error("Geef de vergadering een naam.");
	const teacherIds = Array.isArray(input.teacherIds) ? [...new Set(input.teacherIds.filter((id) => typeof id === "string" && id.length > 0))].slice(0, 40) : [];
	if (teacherIds.length === 0) throw new Error("Kies minstens één collega.");
	const time = plain(input.time, 8);
	const chosen = asPeriod(input.period ?? 0);
	return {
		date: input.date,
		time,
		title,
		note: plain(input.note, 400),
		teacherIds,
		period: chosen || periodFromTime(time)
	};
}).handler(createSsrRpc("17b1aa0c14b81e8df3b524906a87497c2f72971c25d21b524df034a8bc502952"));
var saveExtraLesson = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) throw new Error("Kies een datum.");
	const period = asPeriod(input.period);
	if (period < 1) throw new Error("Kies een lesuur.");
	const topic = plain(input.topic, 140);
	if (topic.length < 2) throw new Error("Geef het lesonderwerp.");
	const classId = plain(input.classId, 80);
	if (classId.length < 8) throw new Error("Kies een klas.");
	return {
		date: input.date,
		period,
		classId,
		topic,
		homework: plain(input.homework ?? "", 400)
	};
}).handler(createSsrRpc("928f18b26e4d01a84799035719983e91c08092f3b8bd734e59b51ccd45651cf2"));
var saveSubjectColor = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const subject = subjectKey(typeof input.subject === "string" ? input.subject : "");
	if (subject.length < 1) throw new Error("Kies een vak.");
	return {
		subject,
		color: subjectPalette.includes(input.color) ? input.color : ""
	};
}).handler(createSsrRpc("8d3fcea0cc16ac2b49a17dc99d1bf04cf2cf80887f68a542998acc2ecb0d9e26"));
var removeOwnPlan = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Dat punt staat er niet.");
	return id;
}).handler(createSsrRpc("6073698c6e38cd9ce08d9f0d758934a7ae6ff4069038eaf0d413eb9fa439b9a9"));
var getLessonNotes = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input.slotId, 80),
	occursOn: iso(input.occursOn) ?? ""
})).handler(createSsrRpc("e848df7a64d0c50a1e140f4aa3b763ddf24bc1572bd9f61d8ea94ed3a74faaff"));
var saveLessonNote = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const body = plain(input.body, 160);
	if (body.length < 2) throw new Error("Schrijf een korte opmerking.");
	const occursOn = iso(input.occursOn);
	if (!occursOn) throw new Error("De datum klopt niet.");
	return {
		slotId: plain(input.slotId, 80),
		occursOn,
		studentId: plain(input.studentId, 80),
		body
	};
}).handler(createSsrRpc("eae03ef64a54f7a0ed3ee6b2e381224be8b1c433bc0a5a9e1098cfbc410911d2"));
var deleteLessonNote = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(createSsrRpc("57ac147f8f547d7ad8cf4ad26fb735cc15009e429142a08e34c41fae9370c597"));
async function icsForToken(token) {
	if (!/^[a-f0-9]{32,80}$/i.test(token)) return null;
	await ensureSchoolSchema();
	const { getSql } = await import("./db-BqKj17J0.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const userId = (await sql`select user_id from user_settings where feed_token = ${token} limit 1`)[0]?.user_id;
	if (!userId) return null;
	const viewer = await readViewer(sql, userId);
	const start = mondayOf(todayIso());
	const classIds = viewer.role === "teacher" ? [] : [viewer.classId, ...viewer.children.map((child) => child.classId)].filter((id) => Boolean(id));
	const slots = viewer.teacherId && viewer.role !== "student" && viewer.role !== "parent" ? await sql`
        select s.id, s.class_id, c.name as class_name, s.subject_label, s.teacher_label, s.teacher_id, s.room, s.day_of_week, s.period
        from schedule_slots s join school_classes c on c.id = s.class_id
        where s.teacher_id = ${viewer.teacherId}
      ` : classIds.length ? (await sql`
          select s.id, s.class_id, c.name as class_name, s.subject_label, s.teacher_label, s.teacher_id, s.room, s.day_of_week, s.period
          from schedule_slots s join school_classes c on c.id = s.class_id
        `).filter((row) => classIds.includes(row.class_id)) : [];
	const lines = [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Klopt//Agenda//NL",
		"CALSCALE:GREGORIAN"
	];
	for (let week = 0; week < 16; week += 1) {
		const monday = addDays(start, week * 7);
		for (const slot of slots) {
			const date = addDays(monday, slot.day_of_week - 1).replace(/-/g, "");
			const stamp = `${date}T${String(7 + slot.period).padStart(2, "0")}0000`;
			lines.push("BEGIN:VEVENT", `UID:${slot.id}-${date}@klopt`, `DTSTART:${stamp}`, `SUMMARY:${escapeIcs(`${slot.subject_label} ${slot.class_name}`)}`, `LOCATION:${escapeIcs(slot.room)}`, "END:VEVENT");
		}
	}
	lines.push("END:VCALENDAR");
	return lines.join("\r\n");
}
function escapeIcs(value) {
	return value.replace(/[,;\\]/g, " ").slice(0, 120);
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/afwezigheden-B8j1RPeP.js
var $$splitComponentImporter$17 = () => import("./afwezigheden-DZu__dfU.mjs");
var Route$22 = createFileRoute("/afwezigheden")({
	validateSearch: (search) => ({
		slot: typeof search.slot === "string" ? search.slot : "",
		date: typeof search.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(search.date) ? search.date : ""
	}),
	head: () => ({ meta: [{ title: "Afwezigheden — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/punten-DrwjUK4W.js
var $$splitComponentImporter$16 = () => import("./punten-UwUaKHvb.mjs");
var Route$21 = createFileRoute("/punten")({
	validateSearch: (search) => ({
		klas: typeof search.klas === "string" ? search.klas : "",
		vak: typeof search.vak === "string" ? search.vak : ""
	}),
	head: () => ({ meta: [{ title: "Punten — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/rapporten-5-TLjYpE.js
var $$splitComponentImporter$15 = () => import("./rapporten-BlwUg5OI.mjs");
var Route$20 = createFileRoute("/rapporten")({
	validateSearch: (search) => ({
		period: typeof search.period === "string" ? search.period : "",
		classes: typeof search.classes === "string" ? search.classes : "",
		afdruk: search.afdruk === "1" ? "1" : ""
	}),
	head: () => ({ meta: [{ title: "Rapporten — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BdAqXJJm.js
var $$splitComponentImporter$14 = () => import("./routes-DFJ0XMVf.mjs");
var Route$19 = createFileRoute("/")({
	loader: () => getStartDashboard(),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/vak._courseId-CkWT0UP6.js
var $$splitComponentImporter$13 = () => import("./vak._courseId-64EaYm7T.mjs");
var Route$18 = createFileRoute("/vak/$courseId")({
	head: () => ({ meta: [{ title: "Vak — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-VQbuPc5a.js
var router_VQbuPc5a_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* Path-based preview hosts serve the dev server under `/{port_id}/` and strip
* that prefix before forwarding, so SSR sees `/` while the browser URL keeps the
* prefix. TanStack Start resets `basepath` on hydration, so a `rewrite` keeps
* client routing and generated links aligned with the public URL.
*/
var PATH_BASED_PREVIEW_HOSTS = /* @__PURE__ */ new Set([
	"preview.grok.genai.mil",
	"preview.grok.mil",
	"preview.grokgsac.com"
]);
var PORT_ID_PREFIX = /^\/hds-[a-z0-9]+-\d+-[a-z0-9]+(?=\/|$)/i;
function previewPathPrefix(hostname, pathname) {
	if (!PATH_BASED_PREVIEW_HOSTS.has(hostname.toLowerCase())) return void 0;
	return PORT_ID_PREFIX.exec(pathname)?.[0];
}
function prefixRewrite(prefix) {
	return {
		input: ({ url }) => {
			if (url.pathname === prefix) url.pathname = "/";
			else if (url.pathname.startsWith(`${prefix}/`)) url.pathname = url.pathname.slice(prefix.length);
			return url;
		},
		output: ({ url }) => {
			url.pathname = `${prefix}${url.pathname}`;
			return url;
		}
	};
}
function previewPathRewrite() {
	if (typeof window === "undefined") return void 0;
	const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
	return prefix ? prefixRewrite(prefix) : void 0;
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var styles_default = "/assets/styles-U2UvjYin.css";
var APP_NAME = "Klopt";
var Route$17 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover"
			},
			{ title: `${APP_NAME} — schoolplatform` },
			{
				name: "description",
				content: "Startpagina van Klopt, het schoolplatform van Instituut Heilig Hart."
			},
			{
				name: "theme-color",
				content: "#327E9E"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-title",
				content: "Klopt"
			},
			{
				name: "apple-mobile-web-app-status-bar-style",
				content: "default"
			}
		],
		links: [
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
			},
			{
				rel: "icon",
				type: "image/png",
				href: "/favicon.png"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/manifest.webmanifest"
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			}
		]
	}),
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "nl",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", {
			className: "min-h-screen bg-page font-sans text-ink antialiased",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
			]
		})]
	})
});
var $$splitComponentImporter$12 = () => import("./admin-CQB2nl6y.mjs");
var Route$16 = createFileRoute("/admin")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("./berichten-OrQ9Ql2k.mjs");
var Route$15 = createFileRoute("/berichten")({
	head: () => ({ meta: [{ title: "Berichten — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./handleiding-BbBpmQsY.mjs");
var Route$14 = createFileRoute("/handleiding")({
	head: () => ({ meta: [{ title: "Handleiding — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./login-CEMuPvWP.mjs");
var Route$13 = createFileRoute("/login")({
	head: () => ({ meta: [{ title: "Aanmelden — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./mijn-vakken-Dk2VUxsK.mjs");
var Route$12 = createFileRoute("/mijn-vakken")({
	head: () => ({ meta: [{ title: "Klassen en collega's — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./oudercontact-DeGc5bdH.mjs");
var Route$11 = createFileRoute("/oudercontact")({
	head: () => ({ meta: [{ title: "Oudercontact — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./planner-B8hwtOR-.mjs");
var Route$10 = createFileRoute("/planner")({
	head: () => ({ meta: [{ title: "Agenda — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./profiel-B7VfHhTg.mjs");
var Route$9 = createFileRoute("/profiel")({
	head: () => ({ meta: [{ title: "Profiel — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./reservaties-BKS3Qh8c.mjs");
var Route$8 = createFileRoute("/reservaties")({
	head: () => ({ meta: [{ title: "Reservaties — Klopt" }] }),
	beforeLoad: async () => {
		if (!await assertReservationPage()) throw redirect({ to: "/" });
	},
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./vakken-DbvZEWN6.mjs");
var Route$7 = createFileRoute("/vakken")({
	head: () => ({ meta: [{ title: "Vakken — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./vorig-jaar-BI2sHWeL.mjs");
var Route$6 = createFileRoute("/vorig-jaar")({
	head: () => ({ meta: [{ title: "Vorig schooljaar — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./zorg-sWxklMF9.mjs");
var Route$5 = createFileRoute("/zorg")({
	head: () => ({ meta: [{ title: "Zorg — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./admin.index-CX2Yus_Y.mjs");
var Route$4 = createFileRoute("/admin/")({
	head: () => ({ meta: [{ title: "Administratie — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
async function handle(request) {
	const { ensureSchoolSchema } = await import("./schema-CJp6Dbpn.mjs").then((n) => n.n).then((n) => n.n);
	await ensureSchoolSchema();
	return auth.handler(request);
}
var Route$3 = createFileRoute("/api/auth/$")({ server: { handlers: {
	GET: ({ request }) => handle(request),
	POST: ({ request }) => handle(request)
} } });
var Route$2 = createFileRoute("/api/microsoft/callback")({ server: { handlers: { GET: async ({ request }) => {
	const { finishMicrosoft } = await import("./flow.server-CoeSr4uc.mjs");
	return finishMicrosoft(request);
} } } });
var Route$1 = createFileRoute("/api/microsoft/start")({ server: { handlers: { GET: async ({ request }) => {
	const { beginMicrosoft } = await import("./flow.server-CoeSr4uc.mjs");
	return beginMicrosoft(request);
} } } });
var Route = createFileRoute("/api/planner/$token")({ server: { handlers: { GET: async ({ params }) => {
	const body = await icsForToken(params.token);
	if (!body) return new Response("Niet gevonden", { status: 404 });
	return new Response(body, { headers: {
		"Content-Type": "text/calendar; charset=utf-8",
		"Content-Disposition": "inline; filename=klopt.ics"
	} });
} } } });
var IndexRoute = Route$19.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$17
});
var AdminRoute = Route$16.update({
	id: "/admin",
	path: "/admin",
	getParentRoute: () => Route$17
});
var AfwezighedenRoute = Route$22.update({
	id: "/afwezigheden",
	path: "/afwezigheden",
	getParentRoute: () => Route$17
});
var BerichtenRoute = Route$15.update({
	id: "/berichten",
	path: "/berichten",
	getParentRoute: () => Route$17
});
var HandleidingRoute = Route$14.update({
	id: "/handleiding",
	path: "/handleiding",
	getParentRoute: () => Route$17
});
var LoginRoute = Route$13.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$17
});
var MijnVakkenRoute = Route$12.update({
	id: "/mijn-vakken",
	path: "/mijn-vakken",
	getParentRoute: () => Route$17
});
var OudercontactRoute = Route$11.update({
	id: "/oudercontact",
	path: "/oudercontact",
	getParentRoute: () => Route$17
});
var PlannerRoute = Route$10.update({
	id: "/planner",
	path: "/planner",
	getParentRoute: () => Route$17
});
var ProfielRoute = Route$9.update({
	id: "/profiel",
	path: "/profiel",
	getParentRoute: () => Route$17
});
var PuntenRoute = Route$21.update({
	id: "/punten",
	path: "/punten",
	getParentRoute: () => Route$17
});
var RapportenRoute = Route$20.update({
	id: "/rapporten",
	path: "/rapporten",
	getParentRoute: () => Route$17
});
var ReservatiesRoute = Route$8.update({
	id: "/reservaties",
	path: "/reservaties",
	getParentRoute: () => Route$17
});
var VakkenRoute = Route$7.update({
	id: "/vakken",
	path: "/vakken",
	getParentRoute: () => Route$17
});
var VorigJaarRoute = Route$6.update({
	id: "/vorig-jaar",
	path: "/vorig-jaar",
	getParentRoute: () => Route$17
});
var ZorgRoute = Route$5.update({
	id: "/zorg",
	path: "/zorg",
	getParentRoute: () => Route$17
});
var AdminIndexRoute = Route$4.update({
	id: "/",
	path: "/",
	getParentRoute: () => AdminRoute
});
var AdminTabRoute = Route$23.update({
	id: "/$tab",
	path: "/$tab",
	getParentRoute: () => AdminRoute
});
var VakCourseIdRoute = Route$18.update({
	id: "/vak/$courseId",
	path: "/vak/$courseId",
	getParentRoute: () => Route$17
});
var ApiAuthSplatRoute = Route$3.update({
	id: "/api/auth/$",
	path: "/api/auth/$",
	getParentRoute: () => Route$17
});
var ApiMicrosoftCallbackRoute = Route$2.update({
	id: "/api/microsoft/callback",
	path: "/api/microsoft/callback",
	getParentRoute: () => Route$17
});
var ApiMicrosoftStartRoute = Route$1.update({
	id: "/api/microsoft/start",
	path: "/api/microsoft/start",
	getParentRoute: () => Route$17
});
var ApiPlannerTokenRoute = Route.update({
	id: "/api/planner/$token",
	path: "/api/planner/$token",
	getParentRoute: () => Route$17
});
var AdminRouteChildren = {
	AdminTabRoute,
	AdminIndexRoute
};
var rootRouteChildren = {
	IndexRoute,
	AdminRoute: AdminRoute._addFileChildren(AdminRouteChildren),
	AfwezighedenRoute,
	BerichtenRoute,
	HandleidingRoute,
	LoginRoute,
	MijnVakkenRoute,
	OudercontactRoute,
	PlannerRoute,
	ProfielRoute,
	PuntenRoute,
	RapportenRoute,
	ReservatiesRoute,
	VakkenRoute,
	VorigJaarRoute,
	ZorgRoute,
	VakCourseIdRoute,
	ApiAuthSplatRoute,
	ApiMicrosoftCallbackRoute,
	ApiMicrosoftStartRoute,
	ApiPlannerTokenRoute
};
var routeTree = Route$17._addFileChildren(rootRouteChildren)._addFileTypes();
function getRouter() {
	return createRouter({
		routeTree,
		rewrite: previewPathRewrite(),
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { Route$23 as S, saveLessonNote as _, Route$21 as a, saveSubjectColor as b, getLessonNotes as c, getPlannerWeek as d, importUntis as f, saveLesson as g, getRouter, saveExtraLesson as h, Route$20 as i, getPlannerFile as l, saveAssessment as m, Route$18 as n, Route$22 as o, removeOwnPlan as p, Route$19 as r, deleteLessonNote as s, router_VQbuPc5a_exports as t, getPlannerTodos as u, saveMeeting as v, searchPlanner as x, saveOwnPlan as y };

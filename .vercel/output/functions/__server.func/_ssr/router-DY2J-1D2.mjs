import { o as __toESM, r as __exportAll } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { C as useRouter, J as redirect, K as isRedirect, _ as lazyRouteComponent, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, v as createFileRoute, y as createRootRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as createServerFn, t as createMiddleware } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { n as parentFamily, r as readLens } from "./lens-C9vCe8Yd.mjs";
import { n as assertSafeUpload } from "./safe-file-UZEZ05e-.mjs";
import { Bt as literal, Ht as number, Kt as string, Ut as object, qt as union } from "../_libs/@better-auth/core+[...].mjs";
import { F as useCurrentUserState, i as PlatformShell } from "./shell-CzPkhMOJ.mjs";
import { t as getStartDashboard } from "./api-DLgBpT86.mjs";
import { t as ensureSchoolSchema } from "./schema-DW3vYcTN.mjs";
import { n as subjectPalette, t as subjectKey } from "./types-B39xPkC0.mjs";
import { r as assertReservationPage } from "./api-DRNOJYlR.mjs";
import { _ as examLaneMiddleware, i as cleanTitle, n as cleanDuration, r as cleanPreset } from "./policy-CT8-nJNn.mjs";
import { t as auth } from "./server-Ed9-JS01.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin._tab-C8Fvrv9E.js
var $$splitComponentImporter$22 = () => import("./admin._tab-j6p23eTx.mjs");
var Route$29 = createFileRoute("/admin/$tab")({
	head: () => ({ meta: [{ title: "Administratie — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$22, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/api-c71uR0FY.js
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
    select s.id, s.class_id, c.name as class_name from students s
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
			studentId: lens.personId,
			classId: rows[0]?.class_id ?? null,
			className: rows[0]?.class_name ?? null,
			children: []
		};
	}
	if (lens?.kind === "teacher") return {
		role: "teacher",
		teacherId: lens.personId,
		isAdmin: false,
		studentId: null,
		classId: null,
		className: null,
		children: []
	};
	if (lens?.kind === "parent") return {
		role: "parent",
		teacherId: null,
		isAdmin: false,
		studentId: null,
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
		studentId: student?.id ?? null,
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
var updateAssessment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (typeof input.id !== "string" || input.id.length < 8) throw new Error("Die taak staat er niet.");
	if (input.kind !== "task" && input.kind !== "test") throw new Error("Kies een taak of een toets.");
	const scale = scaleOf(typeof input.scale === "string" ? input.scale : "");
	const title = plain(input.title, 160);
	if (title.length < 2) throw new Error("Geef de taak of toets een naam.");
	return {
		id: input.id,
		slotId: input.slotId,
		occursOn: iso(input.occursOn) ?? "",
		kind: input.kind,
		scale,
		title,
		body: plain(input.body, 2e3),
		linkUrl: linkOf(input.linkUrl)
	};
}).handler(createSsrRpc("a535fc2520018c66a5cb0f9b1250b8a71d2eeaeaec83e3f10800985728a847e4"));
var deleteAssessment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (typeof input.id !== "string" || input.id.length < 8) throw new Error("Die taak staat er niet.");
	return {
		id: input.id,
		slotId: plain(input.slotId, 80)
	};
}).handler(createSsrRpc("15f435befc46ac405da3e075def41072c18e4bc475b8b2f169af988f4d74c9e7"));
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
createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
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
var searchPlannerPupils = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({ query: plain(input?.query, 80) })).handler(createSsrRpc("bc4c7e3b3aa102256039097caedc4560229854a57b4274295c9f103cfb7bd394"));
var savePupilPlan = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) throw new Error("Kies een datum.");
	const title = plain(input.title, 140);
	if (title.length < 2) throw new Error("Geef het een naam.");
	const studentIds = Array.isArray(input.studentIds) ? [...new Set(input.studentIds.filter((id) => typeof id === "string" && id.length > 0))].slice(0, 40) : [];
	if (studentIds.length === 0) throw new Error("Kies minstens één leerling.");
	const time = plain(input.time, 8);
	const chosen = asPeriod(input.period ?? 0);
	return {
		date: input.date,
		time,
		title,
		note: plain(input.note, 400),
		studentIds,
		period: chosen || periodFromTime(time)
	};
}).handler(createSsrRpc("db698136684d08136229b8e90956ff241aadb99b296c9daac893d304b2a76318"));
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
var getOwnPlan = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Dat punt staat er niet.");
	return id;
}).handler(createSsrRpc("1ce4a4c99acf9835e8852fab30a9899ada4c98c39e7f43941a6e500dc2d3423c"));
var updateOwnPlan = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (typeof input.id !== "string" || input.id.length < 8) throw new Error("Dat punt staat er niet.");
	if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) throw new Error("Kies een datum.");
	const title = plain(input.title, 140);
	if (title.length < 2) throw new Error("Geef het een naam.");
	const time = plain(input.time ?? "", 8);
	const period = asPeriod(input.period ?? 0) || periodFromTime(time);
	const studentIds = Array.isArray(input.studentIds) ? [...new Set(input.studentIds.filter((id) => typeof id === "string" && id.length > 0))].slice(0, 40) : [];
	const teacherIds = Array.isArray(input.teacherIds) ? [...new Set(input.teacherIds.filter((id) => typeof id === "string" && id.length > 0))].slice(0, 40) : [];
	return {
		id: input.id,
		title,
		note: plain(input.note ?? "", 400),
		date: input.date,
		time,
		period,
		remind: Boolean(input.remind),
		classId: plain(input.classId ?? "", 80),
		studentIds,
		teacherIds
	};
}).handler(createSsrRpc("ace930879423776596fbf7ab3ba7e3791a5c4847d18129f1c61872b972b616e6"));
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
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const userId = (await sql`select user_id from user_settings where feed_token = ${token} limit 1`)[0]?.user_id;
	if (!userId) return null;
	const { findLock } = await import("./guard.server-BEgxqBPf.mjs");
	if (await findLock(userId)) return null;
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
var getTimetable = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	mode: input?.mode === "lokaal" ? "lokaal" : "klas",
	classId: typeof input?.classId === "string" ? input.classId.slice(0, 80) : "",
	room: typeof input?.room === "string" ? input.room.slice(0, 40) : ""
})).handler(createSsrRpc("8f4cbfbd6904f2c7770414030cdaffc1a1137a3bdb91a7a6ba153c59fbfa72a1"));
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/afwezigheden-CwMA_VWX.js
var $$splitComponentImporter$21 = () => import("./afwezigheden-DyM3YAww.mjs");
var Route$28 = createFileRoute("/afwezigheden")({
	validateSearch: (search) => ({
		slot: typeof search.slot === "string" ? search.slot : "",
		date: typeof search.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(search.date) ? search.date : ""
	}),
	head: () => ({ meta: [{ title: "Afwezigheden — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$21, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/punten-BzxRuudY.js
var $$splitComponentImporter$20 = () => import("./punten-BLxO_Hx8.mjs");
var Route$27 = createFileRoute("/punten")({
	validateSearch: (search) => ({
		klas: typeof search.klas === "string" ? search.klas : "",
		vak: typeof search.vak === "string" ? search.vak : ""
	}),
	head: () => ({ meta: [{ title: "Punten — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$20, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/rapporten-2O1fvjd1.js
var $$splitComponentImporter$19 = () => import("./rapporten-BvWVDBh1.mjs");
var Route$26 = createFileRoute("/rapporten")({
	validateSearch: (search) => ({
		period: typeof search.period === "string" ? search.period : "",
		classes: typeof search.classes === "string" ? search.classes : "",
		afdruk: search.afdruk === "1" ? "1" : ""
	}),
	head: () => ({ meta: [{ title: "Rapporten — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$19, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/api-HrKAWtkz.js
var examSessionMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) => {
	const { getBearerToken } = await import("./client-DF0Z2VKi.mjs").then((n) => n.r).then((n) => n.r);
	return next({ sendContext: { bearerToken: getBearerToken() ?? void 0 } });
}).server(async ({ next, context }) => {
	const { getSessionUser } = await import("./verify.server-D8xrC165.mjs");
	return next({ context: { userId: (await getSessionUser(context.bearerToken))?.id ?? "" } });
});
var getExamGate = createServerFn({ method: "GET" }).middleware([examSessionMiddleware]).handler(createSsrRpc("3cd2c34e39cd38c5657f73327c3ff3aca03ce3deacd81985cf651c1cd68675e3"));
var getExamHome = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("50a63920d8799422c32cc30943747cee316279fa743abea7a785b3117924421f"));
var previewExamClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((classId) => {
	if (typeof classId !== "string" || classId.trim().length < 4) throw new Error("Kies een klas.");
	return classId.trim();
}).handler(createSsrRpc("c112b6319eb441229d6de4df745bdf9c736fa69f9302884f2dbf2aac23b7842c"));
var startExam = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	title: cleanTitle(input?.title),
	classId: typeof input?.classId === "string" ? input.classId.trim() : "",
	durationMin: cleanDuration(input?.durationMin),
	preset: cleanPreset(input?.preset),
	ack: input?.ack === true
})).handler(createSsrRpc("831726053f6146c496a5bd35241d95b31d79a09edc4b7e00d4081d618ccf63c7"));
var endExam = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	sessionId: typeof input?.sessionId === "string" ? input.sessionId.trim() : "",
	clientSaysAdmin: input?.admin === true
})).handler(createSsrRpc("cff4dbc2319922c5afd93f3f2e181bedc9b09de24c9448670bd783d8ad355be3"));
var joinExam = createServerFn({ method: "POST" }).middleware([examLaneMiddleware, authMiddleware]).validator((code) => typeof code === "string" ? code : "").handler(createSsrRpc("d6e52f3a5b74ddc49fefe22117c664c50ceca63517df89f5493491c63a7db6eb"));
var pulseExam = createServerFn({ method: "POST" }).middleware([examLaneMiddleware, authMiddleware]).validator((sessionId) => typeof sessionId === "string" ? sessionId : "").handler(createSsrRpc("d1716d2f93014ffe4785ae99bc449479dd4578124e52f9ad56140fe285bd87c6"));
var finishExam = createServerFn({ method: "POST" }).middleware([examLaneMiddleware, authMiddleware]).validator((sessionId) => typeof sessionId === "string" ? sessionId : "").handler(createSsrRpc("6c00c8dc20b9adec03013a13645a507c9dee8aaae50bef2926bb889f653ef6ec"));
var loadExamWork = createServerFn({ method: "POST" }).middleware([examLaneMiddleware, authMiddleware]).validator((sessionId) => typeof sessionId === "string" ? sessionId : "").handler(createSsrRpc("aa2220d70f5f2942bc985e2a7daf682bbdceeb3bc5b75995ba043d9b3a15a686"));
var saveExamWork = createServerFn({ method: "POST" }).middleware([examLaneMiddleware, authMiddleware]).validator((input) => ({
	sessionId: typeof input?.sessionId === "string" ? input.sessionId : "",
	revision: Number.isInteger(input?.revision) && input.revision >= 0 && input.revision < 1e9 ? input.revision : 0,
	body: input?.body
})).handler(createSsrRpc("e244ff182efde32e23b107691567ef9e0ec4f2e1c2e60ca0050c0d674c9d55c7"));
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/routes-Bh2KuWax.js
var $$splitComponentImporter$18 = () => import("./routes-DZdVBOid.mjs");
var Route$25 = createFileRoute("/")({
	loader: () => getStartDashboard(),
	component: lazyRouteComponent($$splitComponentImporter$18, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/toets._code-DsF-wJEL.js
var $$splitComponentImporter$17 = () => import("./toets._code-Dr4oIm6-.mjs");
var Route$24 = createFileRoute("/toets/$code")({
	head: () => ({ meta: [{ title: "Toets — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/vak._courseId-Q8HMtJw-.js
var $$splitComponentImporter$16 = () => import("./vak._courseId-CikrEaeX.mjs");
var Route$23 = createFileRoute("/vak/$courseId")({
	head: () => ({ meta: [{ title: "Vak — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-DY2J-1D2.js
var router_DY2J_1D2_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function shownMessage(error) {
	const raw = error instanceof Error ? error.message : typeof error === "string" ? error : "";
	if (!raw || raw.length > 160 || /ENOENT|pglite|\/var\/|node_modules|ECONN|fetch failed|is not a function|undefined|SQL|syntax error/i.test(raw)) return "De schoolgegevens zijn even niet bereikbaar. Vernieuw de pagina. Blijft dit zo, wacht een moment en probeer opnieuw.";
	return raw;
}
function AppErrorComponent({ error }) {
	if (typeof console !== "undefined") console.error(error);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-[60vh] items-center justify-center bg-page px-4 py-16 text-ink",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "w-full max-w-md rounded-2xl border border-line bg-surface px-6 py-8 text-center shadow-soft",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold tracking-wide text-ihh-blue",
					children: "Klopt"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 text-xl font-semibold",
					children: "Dit lukt even niet"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: shownMessage(error)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "inline-flex h-11 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
						onClick: () => {
							if (typeof window !== "undefined") window.location.reload();
						},
						children: "Vernieuwen"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold",
						children: "Naar de start"
					})]
				})
			]
		})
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
var freshMs = 8e3;
var memory = null;
var flight = null;
function readExamGateCache() {
	if (typeof window === "undefined" || !memory) return null;
	if (Date.now() - memory.at > freshMs) return null;
	return memory.gate;
}
function writeExamGateCache(gate) {
	if (typeof window === "undefined") return;
	memory = {
		at: Date.now(),
		gate: gate.locked && gate.code ? {
			locked: true,
			code: gate.code
		} : { locked: false }
	};
}
function snapOf(gate) {
	return gate.locked && gate.code ? {
		locked: true,
		code: gate.code
	} : { locked: false };
}
/** Vraagt de server. Loopt er al een vraag, dan wachten we op diezelfde. */
function loadExamGate() {
	if (flight) return flight;
	flight = getExamGate().then((fresh) => {
		const snap = snapOf(fresh);
		writeExamGateCache(fresh);
		if (typeof window !== "undefined" && snap.locked) {
			if (window.location.pathname.replace(/\/$/, "").toUpperCase() !== `/toets/${snap.code}`.toUpperCase()) window.location.replace(`/toets/${snap.code}`);
		}
		return snap;
	}).finally(() => {
		flight = null;
	});
	return flight;
}
var HINT = "klopt-exam-hold";
function sameExam(path, code) {
	return path.replace(/\/$/, "").toUpperCase() === `/toets/${code}`.toUpperCase();
}
/**
* Open tabbladen laten mails en punten los zodra de server zegt dat de toets loopt.
* De vlag in sessionStorage verbergt alleen; ze geeft nooit toegang.
*/
function ExamHold({ children }) {
	const { user, isPending } = useCurrentUserState();
	const [blocked, setBlocked] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (isPending || !user) return;
		let stop = false;
		const tick = async () => {
			try {
				const gate = await loadExamGate();
				if (stop) return;
				if (gate.locked && gate.code) {
					sessionStorage.setItem(HINT, gate.code);
					if (!sameExam(window.location.pathname, gate.code)) {
						setBlocked(true);
						window.location.replace(`/toets/${gate.code}`);
						return;
					}
					setBlocked(false);
					return;
				}
				sessionStorage.removeItem(HINT);
				setBlocked(false);
			} catch {
				const hint = sessionStorage.getItem(HINT);
				if (hint && !sameExam(window.location.pathname, hint)) setBlocked(true);
			}
		};
		tick();
		const id = window.setInterval(tick, 8e3);
		const onShow = () => void tick();
		window.addEventListener("pageshow", onShow);
		document.addEventListener("visibilitychange", onShow);
		return () => {
			stop = true;
			window.clearInterval(id);
			window.removeEventListener("pageshow", onShow);
			document.removeEventListener("visibilitychange", onShow);
		};
	}, [isPending, user?.id]);
	if (blocked) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-screen place-items-center bg-page px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-xl font-semibold",
				children: "Toets bezig"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Mails, punten en de rest van Klopt blijven dicht. Een verbroken verbinding of een andere klok maakt ze niet open. Alleen je leerkracht of een beheerder beëindigt de toets."
			})]
		})
	});
	return children;
}
var styles_default = "/assets/styles-BAKEvR2p.css";
var APP_NAME = "Klopt";
var Route$22 = createRootRoute({
	beforeLoad: async ({ location }) => {
		const cached = readExamGateCache();
		const gate = cached ?? await loadExamGate().catch((error) => {
			if (isRedirect(error)) throw error;
			return null;
		});
		if (cached) loadExamGate().catch(() => void 0);
		if (!gate?.locked) return;
		if (location.pathname.replace(/\/$/, "").toUpperCase() === `/toets/${gate.code}`.toUpperCase()) return;
		throw redirect({
			to: "/toets/$code",
			params: { code: gate.code }
		});
	},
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamHold, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }) }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
			]
		})]
	})
});
var $$splitComponentImporter$15 = () => import("./aanvraag-Cxo5WKPf.mjs");
var Route$21 = createFileRoute("/aanvraag")({
	head: () => ({ meta: [{ title: "Aanvraag — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
var $$splitComponentImporter$14 = () => import("./admin-CQB2nl6y.mjs");
var Route$20 = createFileRoute("/admin")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("./berichten-T5fAw4bu.mjs");
var Route$19 = createFileRoute("/berichten")({
	head: () => ({ meta: [{ title: "Berichten — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./handleiding-BDk-MTTR.mjs");
var Route$18 = createFileRoute("/handleiding")({
	head: () => ({ meta: [{ title: "Handleiding — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./leerplandoelen-DwOdCD4X.mjs");
var Route$17 = createFileRoute("/leerplandoelen")({
	head: () => ({ meta: [{ title: "Leerplandoelen — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./login-CPIvzbTD.mjs");
var Route$16 = createFileRoute("/login")({
	head: () => ({ meta: [{ title: "Aanmelden — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./mijn-vakken-CAHGBWCV.mjs");
var Route$15 = createFileRoute("/mijn-vakken")({
	head: () => ({ meta: [{ title: "Klassen en collega's — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./oudercontact-CdrmbnrI.mjs");
var Route$14 = createFileRoute("/oudercontact")({
	head: () => ({ meta: [{ title: "Oudercontact — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./planner-DCtWV99x.mjs");
var Route$13 = createFileRoute("/planner")({
	head: () => ({ meta: [{ title: "Agenda — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./profiel-BIWm-I8k.mjs");
var Route$12 = createFileRoute("/profiel")({
	head: () => ({ meta: [{ title: "Profiel — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./rekentoestel-C4h3mZWM.mjs");
var Route$11 = createFileRoute("/rekentoestel")({
	head: () => ({ meta: [{ title: "Rekentoestel — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./reservaties-_Y05rggc.mjs");
var Route$10 = createFileRoute("/reservaties")({
	head: () => ({ meta: [{ title: "Reservaties — Klopt" }] }),
	beforeLoad: async () => {
		if (!await assertReservationPage()) throw redirect({ to: "/" });
	},
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./vakken-X4wiCDVV.mjs");
var Route$9 = createFileRoute("/vakken")({
	head: () => ({ meta: [{ title: "Vakken — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./vorig-jaar-CMYGLQhT.mjs");
var Route$8 = createFileRoute("/vorig-jaar")({
	head: () => ({ meta: [{ title: "Vorig schooljaar — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./zorg-BTx_6dZE.mjs");
var Route$7 = createFileRoute("/zorg")({
	head: () => ({ meta: [{ title: "Zorg — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./admin.index-CX2Yus_Y.mjs");
var Route$6 = createFileRoute("/admin/")({
	head: () => ({ meta: [{ title: "Administratie — Klopt" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
async function handle(request) {
	const { ensureSchoolSchema } = await import("./schema-DW3vYcTN.mjs").then((n) => n.n).then((n) => n.n);
	await ensureSchoolSchema();
	return auth.handler(request);
}
var Route$5 = createFileRoute("/api/auth/$")({ server: { handlers: {
	GET: ({ request }) => handle(request),
	POST: ({ request }) => handle(request)
} } });
var Route$4 = createFileRoute("/api/microsoft/callback")({ server: { handlers: { GET: async ({ request }) => {
	const { finishMicrosoft } = await import("./flow.server-wLw1K2PH.mjs");
	return finishMicrosoft(request);
} } } });
var Route$3 = createFileRoute("/api/microsoft/start")({ server: { handlers: { GET: async ({ request }) => {
	const { beginMicrosoft } = await import("./flow.server-wLw1K2PH.mjs");
	return beginMicrosoft(request);
} } } });
var Route$2 = createFileRoute("/api/planner/$token")({ server: { handlers: { GET: async ({ params }) => {
	const body = await icsForToken(params.token);
	if (!body) return new Response("Niet gevonden", { status: 404 });
	return new Response(body, { headers: {
		"Content-Type": "text/calendar; charset=utf-8",
		"Content-Disposition": "inline; filename=klopt.ics"
	} });
} } } });
var Route$1 = createFileRoute("/api/smartschool/callback")({ server: { handlers: { GET: async ({ request }) => {
	const { finishSmartschool } = await import("./flow.server-B01PO4Cl.mjs");
	return finishSmartschool(request);
} } } });
var Route = createFileRoute("/api/smartschool/start")({ server: { handlers: { GET: async ({ request }) => {
	const { beginSmartschool } = await import("./flow.server-B01PO4Cl.mjs");
	return beginSmartschool(request);
} } } });
var IndexRoute = Route$25.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$22
});
var AanvraagRoute = Route$21.update({
	id: "/aanvraag",
	path: "/aanvraag",
	getParentRoute: () => Route$22
});
var AdminRoute = Route$20.update({
	id: "/admin",
	path: "/admin",
	getParentRoute: () => Route$22
});
var AfwezighedenRoute = Route$28.update({
	id: "/afwezigheden",
	path: "/afwezigheden",
	getParentRoute: () => Route$22
});
var BerichtenRoute = Route$19.update({
	id: "/berichten",
	path: "/berichten",
	getParentRoute: () => Route$22
});
var HandleidingRoute = Route$18.update({
	id: "/handleiding",
	path: "/handleiding",
	getParentRoute: () => Route$22
});
var LeerplandoelenRoute = Route$17.update({
	id: "/leerplandoelen",
	path: "/leerplandoelen",
	getParentRoute: () => Route$22
});
var LoginRoute = Route$16.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$22
});
var MijnVakkenRoute = Route$15.update({
	id: "/mijn-vakken",
	path: "/mijn-vakken",
	getParentRoute: () => Route$22
});
var OudercontactRoute = Route$14.update({
	id: "/oudercontact",
	path: "/oudercontact",
	getParentRoute: () => Route$22
});
var PlannerRoute = Route$13.update({
	id: "/planner",
	path: "/planner",
	getParentRoute: () => Route$22
});
var ProfielRoute = Route$12.update({
	id: "/profiel",
	path: "/profiel",
	getParentRoute: () => Route$22
});
var PuntenRoute = Route$27.update({
	id: "/punten",
	path: "/punten",
	getParentRoute: () => Route$22
});
var RapportenRoute = Route$26.update({
	id: "/rapporten",
	path: "/rapporten",
	getParentRoute: () => Route$22
});
var RekentoestelRoute = Route$11.update({
	id: "/rekentoestel",
	path: "/rekentoestel",
	getParentRoute: () => Route$22
});
var ReservatiesRoute = Route$10.update({
	id: "/reservaties",
	path: "/reservaties",
	getParentRoute: () => Route$22
});
var VakkenRoute = Route$9.update({
	id: "/vakken",
	path: "/vakken",
	getParentRoute: () => Route$22
});
var VorigJaarRoute = Route$8.update({
	id: "/vorig-jaar",
	path: "/vorig-jaar",
	getParentRoute: () => Route$22
});
var ZorgRoute = Route$7.update({
	id: "/zorg",
	path: "/zorg",
	getParentRoute: () => Route$22
});
var AdminIndexRoute = Route$6.update({
	id: "/",
	path: "/",
	getParentRoute: () => AdminRoute
});
var AdminTabRoute = Route$29.update({
	id: "/$tab",
	path: "/$tab",
	getParentRoute: () => AdminRoute
});
var ToetsCodeRoute = Route$24.update({
	id: "/toets/$code",
	path: "/toets/$code",
	getParentRoute: () => Route$22
});
var VakCourseIdRoute = Route$23.update({
	id: "/vak/$courseId",
	path: "/vak/$courseId",
	getParentRoute: () => Route$22
});
var ApiAuthSplatRoute = Route$5.update({
	id: "/api/auth/$",
	path: "/api/auth/$",
	getParentRoute: () => Route$22
});
var ApiMicrosoftCallbackRoute = Route$4.update({
	id: "/api/microsoft/callback",
	path: "/api/microsoft/callback",
	getParentRoute: () => Route$22
});
var ApiMicrosoftStartRoute = Route$3.update({
	id: "/api/microsoft/start",
	path: "/api/microsoft/start",
	getParentRoute: () => Route$22
});
var ApiPlannerTokenRoute = Route$2.update({
	id: "/api/planner/$token",
	path: "/api/planner/$token",
	getParentRoute: () => Route$22
});
var ApiSmartschoolCallbackRoute = Route$1.update({
	id: "/api/smartschool/callback",
	path: "/api/smartschool/callback",
	getParentRoute: () => Route$22
});
var ApiSmartschoolStartRoute = Route.update({
	id: "/api/smartschool/start",
	path: "/api/smartschool/start",
	getParentRoute: () => Route$22
});
var AdminRouteChildren = {
	AdminTabRoute,
	AdminIndexRoute
};
var rootRouteChildren = {
	IndexRoute,
	AanvraagRoute,
	AdminRoute: AdminRoute._addFileChildren(AdminRouteChildren),
	AfwezighedenRoute,
	BerichtenRoute,
	HandleidingRoute,
	LeerplandoelenRoute,
	LoginRoute,
	MijnVakkenRoute,
	OudercontactRoute,
	PlannerRoute,
	ProfielRoute,
	PuntenRoute,
	RapportenRoute,
	RekentoestelRoute,
	ReservatiesRoute,
	VakkenRoute,
	VorigJaarRoute,
	ZorgRoute,
	ToetsCodeRoute,
	VakCourseIdRoute,
	ApiAuthSplatRoute,
	ApiMicrosoftCallbackRoute,
	ApiMicrosoftStartRoute,
	ApiPlannerTokenRoute,
	ApiSmartschoolCallbackRoute,
	ApiSmartschoolStartRoute
};
var routeTree = Route$22._addFileChildren(rootRouteChildren)._addFileTypes();
function getRouter() {
	return createRouter({
		routeTree,
		rewrite: previewPathRewrite(),
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { saveLessonNote as A, getPlannerWeek as C, saveAssessment as D, removeOwnPlan as E, searchPlanner as F, searchPlannerPupils as I, updateAssessment as L, saveOwnPlan as M, savePupilPlan as N, saveExtraLesson as O, saveSubjectColor as P, updateOwnPlan as R, getPlannerFile as S, importUntis as T, Route$28 as _, endExam as a, getLessonNotes as b, getExamHome as c, previewExamClass as d, pulseExam as f, Route$27 as g, getRouter, Route$26 as h, Route$25 as i, saveMeeting as j, saveLesson as k, joinExam as l, startExam as m, Route$23 as n, finishExam as o, saveExamWork as p, Route$24 as r, getExamGate as s, router_DY2J_1D2_exports as t, loadExamWork as u, deleteAssessment as v, getTimetable as w, getOwnPlan as x, deleteLessonNote as y, Route$29 as z };

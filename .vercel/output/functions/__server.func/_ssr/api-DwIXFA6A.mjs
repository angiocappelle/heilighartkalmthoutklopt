import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { requireAdmin } from "./access-jvvvPtOg.mjs";
import { n as parentFamily, r as readLens } from "./lens-C9vCe8Yd.mjs";
import { n as assertSafeUpload } from "./safe-file-UZEZ05e-.mjs";
import { t as ensureSchoolSchema } from "./schema-DW3vYcTN.mjs";
import { n as subjectPalette, t as subjectKey } from "./types-B39xPkC0.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { rebuildMailGroups } from "./groups-build-CMYzqPKl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-DwIXFA6A.js
var dayNames = {
	ma: 1,
	mo: 1,
	maandag: 1,
	monday: 1,
	montag: 1,
	di: 2,
	tu: 2,
	dinsdag: 2,
	tuesday: 2,
	dienstag: 2,
	wo: 3,
	we: 3,
	woensdag: 3,
	wednesday: 3,
	mittwoch: 3,
	do: 4,
	th: 4,
	donderdag: 4,
	thursday: 4,
	donnerstag: 4,
	vr: 5,
	fr: 5,
	vrijdag: 5,
	friday: 5,
	freitag: 5
};
/** Untis GPU001, CSV met koppen, of een eenvoudig les-XML. Dag 1 = maandag. */
function parseUntis(raw) {
	const text = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
	if (!text) return {
		rows: [],
		issues: [{
			line: 0,
			message: "Het bestand is leeg."
		}]
	};
	if (text.startsWith("<")) return parseXml(text);
	const lines = text.split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
	const header = lines[0]?.toLowerCase() ?? "";
	if (/(klas|klasse|class)/.test(header) && /(dag|tag|day)/.test(header) && /(uur|stunde|period|hour)/.test(header)) return parseTable(lines);
	return parseGpu(lines);
}
function parseGpu(lines) {
	const rows = [];
	const issues = [];
	lines.forEach((line, index) => {
		const fields = splitCsv(line, line.includes(";") && !line.includes(",") ? ";" : ",");
		pushLesson(rows, issues, index + 1, {
			className: fields[1] ?? "",
			teacherCode: fields[2] ?? "",
			subject: fields[3] ?? "",
			room: fields[4] ?? "",
			day: fields[5] ?? "",
			period: fields[6] ?? ""
		});
	});
	return {
		rows,
		issues
	};
}
function parseTable(lines) {
	const sep = lines[0].includes(";") ? ";" : ",";
	const head = splitCsv(lines[0], sep).map((cell) => fold$1(cell));
	const at = (aliases) => head.findIndex((cell) => aliases.includes(cell));
	const classAt = at([
		"klas",
		"klasse",
		"class",
		"klasgroep"
	]);
	const teacherAt = at([
		"leerkracht",
		"leraar",
		"leraarcode",
		"teacher",
		"lehrer",
		"afkorting",
		"code"
	]);
	const subjectAt = at([
		"vak",
		"fach",
		"subject",
		"course"
	]);
	const roomAt = at([
		"lokaal",
		"lokaalcode",
		"raum",
		"room"
	]);
	const dayAt = at([
		"dag",
		"tag",
		"day"
	]);
	const periodAt = at([
		"lesuur",
		"uur",
		"stunde",
		"period",
		"hour",
		"lesuur"
	]);
	const rows = [];
	const issues = [];
	if (classAt < 0 || dayAt < 0 || periodAt < 0) return {
		rows,
		issues: [{
			line: 1,
			message: "De koppen moeten klas, dag en lesuur bevatten."
		}]
	};
	lines.slice(1).forEach((line, index) => {
		const fields = splitCsv(line, sep);
		pushLesson(rows, issues, index + 2, {
			className: fields[classAt] ?? "",
			teacherCode: teacherAt >= 0 ? fields[teacherAt] ?? "" : "",
			subject: subjectAt >= 0 ? fields[subjectAt] ?? "" : "",
			room: roomAt >= 0 ? fields[roomAt] ?? "" : "",
			day: fields[dayAt] ?? "",
			period: fields[periodAt] ?? ""
		});
	});
	return {
		rows,
		issues
	};
}
function parseXml(text) {
	const rows = [];
	const issues = [];
	const tags = text.match(/<lesson\b[^>]*>/gi) ?? [];
	if (tags.length === 0) return {
		rows,
		issues: [{
			line: 0,
			message: "Geen <lesson>-regels in het XML-bestand."
		}]
	};
	tags.forEach((tag, index) => {
		pushLesson(rows, issues, index + 1, {
			className: attr(tag, "class") || attr(tag, "klasse"),
			teacherCode: attr(tag, "teacher") || attr(tag, "lehrer"),
			subject: attr(tag, "subject") || attr(tag, "fach"),
			room: attr(tag, "room") || attr(tag, "raum"),
			day: attr(tag, "day") || attr(tag, "tag"),
			period: attr(tag, "period") || attr(tag, "stunde")
		});
	});
	return {
		rows,
		issues
	};
}
function pushLesson(rows, issues, line, input) {
	const classes = input.className.split("~").map((part) => part.trim()).filter(Boolean);
	const day = dayOf(input.day);
	const period = Number(input.period);
	if (classes.length === 0 || !input.subject.trim()) {
		issues.push({
			line,
			message: "Klas of vak ontbreekt."
		});
		return;
	}
	if (!day) {
		issues.push({
			line,
			message: "Dag is ongeldig. Gebruik 1 tot 5 (maandag = 1)."
		});
		return;
	}
	if (!Number.isInteger(period) || period < 1 || period > 12) {
		issues.push({
			line,
			message: "Lesuur moet tussen 1 en 12 liggen."
		});
		return;
	}
	for (const className of classes) rows.push({
		line,
		className,
		teacherCode: input.teacherCode.split("~")[0]?.trim() ?? "",
		subject: input.subject.trim(),
		room: input.room.trim(),
		day,
		period
	});
}
function dayOf(value) {
	const clean = fold$1(value);
	if (!clean) return null;
	if (/^[1-5]$/.test(clean)) return Number(clean);
	return dayNames[clean] ?? null;
}
function attr(tag, name) {
	return tag.match(new RegExp(`${name}="([^"]*)"`, "i"))?.[1]?.trim() ?? "";
}
function fold$1(value) {
	return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
function splitCsv(line, sep) {
	const out = [];
	let cur = "";
	let quoted = false;
	for (let i = 0; i < line.length; i += 1) {
		const char = line[i];
		if (char === "\"") {
			if (quoted && line[i + 1] === "\"") {
				cur += "\"";
				i += 1;
			} else quoted = !quoted;
		} else if (char === sep && !quoted) {
			out.push(cur.trim());
			cur = "";
		} else cur += char;
	}
	out.push(cur.trim());
	return out;
}
var dayLabel = [
	"",
	"Ma",
	"Di",
	"Wo",
	"Do",
	"Vr"
];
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
async function feedPath(sql, userId) {
	let token = (await sql`select feed_token from user_settings where user_id = ${userId}`)[0]?.feed_token ?? "";
	if (!token) {
		token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, "");
		await sql`
      insert into user_settings (user_id, feed_token) values (${userId}, ${token})
      on conflict (user_id) do update set feed_token = coalesce(user_settings.feed_token, excluded.feed_token)
    `;
		token = (await sql`select feed_token from user_settings where user_id = ${userId}`)[0]?.feed_token ?? token;
	}
	return `/api/planner/${token}`;
}
var refreshFeed_createServerFn_handler = createServerRpc({
	id: "33480b1cfe56b5d7e64604aafe85bbe7d0763bf2d42464bb49cb75bf7e1c7e4f",
	name: "refreshFeed",
	filename: "src/features/planner/api.ts"
}, (opts) => refreshFeed.__executeServer(opts));
var refreshFeed = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(refreshFeed_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, "");
	await sql`
      insert into user_settings (user_id, feed_token) values (${context.userId}, ${token})
      on conflict (user_id) do update set feed_token = excluded.feed_token
    `;
	return `/api/planner/${token}`;
});
var rosterCache = null;
async function staffRoster(sql) {
	if (rosterCache && Date.now() - rosterCache.at < 6e4) return rosterCache;
	const classes = await sql`select id, name from school_classes where closed_on = '' order by name`;
	const teachers = await sql`select id, first_name, last_name from teachers order by last_name, first_name`;
	rosterCache = {
		at: Date.now(),
		classes,
		teachers
	};
	return rosterCache;
}
var getPlannerWeek_createServerFn_handler = createServerRpc({
	id: "9aa267cf32c5f18c23dd30ddc8e8183dfd4c742781d591332159fe4e980cbb62",
	name: "getPlannerWeek",
	filename: "src/features/planner/api.ts"
}, (opts) => getPlannerWeek.__executeServer(opts));
var getPlannerWeek = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	weekStart: mondayOf(iso(input?.weekStart) ?? todayIso()),
	childId: typeof input?.childId === "string" ? input.childId : "",
	classId: typeof input?.classId === "string" ? input.classId : "",
	teacherId: typeof input?.teacherId === "string" ? input.teacherId : ""
})).handler(getPlannerWeek_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const staff = viewer.role === "admin" || viewer.role === "teacher";
	const roster = staff ? await staffRoster(sql) : {
		classes: [],
		teachers: []
	};
	const classes = roster.classes;
	const teachers = roster.teachers;
	const child = viewer.children.find((item) => item.id === data.childId) ?? viewer.children[0] ?? null;
	let classId = "";
	let browseTeacher = "";
	if (viewer.role === "student") classId = viewer.classId ?? "";
	else if (viewer.role === "parent") classId = child?.classId ?? "";
	else if (data.classId && classes.some((item) => item.id === data.classId)) classId = data.classId;
	else if (data.teacherId && teachers.some((item) => item.id === data.teacherId) && data.teacherId !== viewer.teacherId) browseTeacher = data.teacherId;
	else if (!viewer.teacherId && classes[0]) classId = classes[0].id;
	const showMine = staff && !classId && !browseTeacher && Boolean(viewer.teacherId);
	const slotTeacher = browseTeacher || (showMine ? viewer.teacherId : "");
	const slots = classId ? await sql`
          select s.id, s.class_id, c.name as class_name, s.subject_id, s.subject_label, s.teacher_label, s.teacher_id, s.room, s.day_of_week, s.period
          from schedule_slots s join school_classes c on c.id = s.class_id
          where s.class_id = ${classId}
          order by s.day_of_week, s.period
        ` : slotTeacher ? await sql`
            select s.id, s.class_id, c.name as class_name, s.subject_id, s.subject_label, s.teacher_label, s.teacher_id, s.room, s.day_of_week, s.period
            from schedule_slots s join school_classes c on c.id = s.class_id
            where s.teacher_id = ${slotTeacher}
            order by s.day_of_week, s.period
          ` : [];
	const end = addDays(data.weekStart, 4);
	const slotIds = slots.map((slot) => slot.id);
	const items = slotIds.length ? await sql`
          select p.id, p.kind, p.scale, p.slot_id, p.title, p.body, p.topic, p.homework, p.link_url, p.occurs_on::text as occurs_on,
            (select f.name from planner_files f where f.item_id = p.id limit 1) as file_name
          from planner_items p
          where p.occurs_on between ${data.weekStart} and ${end}
            and p.slot_id = any(${slotIds}::text[])
        ` : [];
	const bySlot = /* @__PURE__ */ new Map();
	for (const item of items) {
		if (!item.slot_id) continue;
		const list = bySlot.get(item.slot_id) ?? [];
		list.push(item);
		bySlot.set(item.slot_id, list);
	}
	const maxPeriod = slots.reduce((max, slot) => Math.max(max, slot.period), 0);
	const cells = slots.map((slot) => {
		const mine = (bySlot.get(slot.id) ?? []).filter((item) => {
			const date = addDays(data.weekStart, slot.day_of_week - 1);
			return String(item.occurs_on).slice(0, 10) === date;
		});
		const lesson = mine.find((item) => item.kind === "lesson") ?? null;
		const marks = mine.filter((item) => item.kind === "task" || item.kind === "test").map((item) => ({
			id: item.id,
			kind: item.kind,
			scale: scaleOf(item.scale),
			title: item.title,
			body: item.body,
			linkUrl: item.link_url,
			fileName: item.file_name
		}));
		return {
			slotId: slot.id,
			classId: slot.class_id,
			className: slot.class_name,
			subjectId: slot.subject_id ?? "",
			subject: slot.subject_label,
			teacher: slot.teacher_label,
			room: slot.room,
			day: slot.day_of_week,
			period: slot.period,
			canEdit: (viewer.role === "admin" || viewer.role === "teacher") && (viewer.role === "admin" || slot.teacher_id === viewer.teacherId),
			topic: lesson?.topic || lesson?.title || "",
			homework: lesson?.homework || "",
			linkUrl: lesson?.link_url || "",
			lessonId: lesson?.id ?? null,
			fileName: lesson?.file_name ?? null,
			marks
		};
	});
	if (slots.length > 0) {
		const briefs = await sql`
        select slot_id, occurs_on::text as occurs_on, pupil_text
        from lesson_briefs
        where occurs_on between ${data.weekStart} and ${end}
          and slot_id = any(${slots.map((slot) => slot.id)})
          and pupil_text <> ''
      `;
		const byBrief = new Map(briefs.map((row) => [`${row.slot_id}|${String(row.occurs_on).slice(0, 10)}`, row.pupil_text]));
		for (const cell of cells) {
			if (cell.topic.trim()) continue;
			const line = byBrief.get(`${cell.slotId}|${addDays(data.weekStart, cell.day - 1)}`)?.split("\n").map((part) => part.trim()).find(Boolean) ?? "";
			if (line) cell.topic = line.slice(0, 200);
		}
	}
	const hourRows = classId ? await sql`
          select c.name as class_name, s.subject_label, count(*) as hours
          from schedule_slots s join school_classes c on c.id = s.class_id
          where s.class_id = ${classId}
          group by c.name, s.subject_label
          order by s.subject_label
        ` : slotTeacher ? await sql`
            select c.name as class_name, s.subject_label, count(*) as hours
            from schedule_slots s join school_classes c on c.id = s.class_id
            where s.teacher_id = ${slotTeacher}
            group by c.name, s.subject_label
            order by c.name, s.subject_label
          ` : [];
	const viewed = teachers.find((item) => item.id === browseTeacher);
	const dayItems = await dayItemsFor(sql, {
		weekStart: data.weekStart,
		end,
		classId,
		browseTeacher,
		focusTeacher: browseTeacher || viewer.teacherId || "",
		userId: context.userId,
		role: viewer.role,
		childId: child?.id ?? "",
		studentId: viewer.role === "parent" ? child?.id ?? "" : viewer.studentId ?? ""
	});
	const colors = (await sql`
      select subject_key, color from subject_colors where user_id = ${context.userId}
    `).filter((row) => subjectPalette.includes(row.color)).map((row) => ({
		subject: row.subject_key,
		color: row.color
	}));
	const itemPeriod = dayItems.reduce((max, item) => Math.max(max, item.period), 0);
	return {
		role: viewer.role,
		weekStart: data.weekStart,
		days: [
			1,
			2,
			3,
			4,
			5
		].map((day) => ({
			day,
			date: addDays(data.weekStart, day - 1),
			label: dayLabel[day]
		})),
		periods: Array.from({ length: Math.max(maxPeriod, itemPeriod, 8) }, (_, index) => index + 1),
		cells,
		dayItems,
		colors,
		canPlan: !browseTeacher && (viewer.role === "teacher" || viewer.role === "admin"),
		hours: hourRows.map((row) => ({
			className: row.class_name,
			subject: row.subject_label,
			hours: num(row.hours)
		})),
		classes,
		teachers: teachers.map((item) => ({
			id: item.id,
			name: `${item.first_name} ${item.last_name}`
		})),
		children: viewer.children.map((item) => ({
			id: item.id,
			name: item.name,
			className: item.className
		})),
		activeClassId: classId,
		activeTeacherId: browseTeacher,
		viewName: classId ? classes.find((item) => item.id === classId)?.name ?? "" : viewed ? viewed.first_name + " " + viewed.last_name : "",
		activeChildId: child?.id ?? "",
		ownsLessons: Boolean(viewer.teacherId),
		feedPath: await feedPath(sql, context.userId)
	};
});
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
async function dayItemsFor(sql, scope) {
	let ownerUserId = scope.userId;
	if (scope.browseTeacher) ownerUserId = (await sql`select user_id from teachers where id = ${scope.browseTeacher} limit 1`)[0]?.user_id ?? "";
	else if (scope.role === "parent" && scope.childId) ownerUserId = (await sql`select user_id from students where id = ${scope.childId} limit 1`)[0]?.user_id ?? "";
	const personal = ownerUserId ? await sql`
        select id, title, scale, occurs_on::text as occurs_on, period
        from planner_items
        where audience = 'personal' and owner_user_id = ${ownerUserId}
          and occurs_on between ${scope.weekStart} and ${scope.end}
      ` : [];
	const meetings = scope.focusTeacher ? await sql`
        select p.id, p.title, p.body, p.topic, p.occurs_on::text as occurs_on, p.period, p.created_by
        from planner_items p
        join planner_meeting_members m on m.item_id = p.id
        where m.teacher_id = ${scope.focusTeacher}
          and p.occurs_on between ${scope.weekStart} and ${scope.end}
      ` : !scope.browseTeacher && scope.role === "admin" ? await sql`
          select id, title, body, topic, occurs_on::text as occurs_on, period, created_by
          from planner_items
          where audience = 'meeting' and created_by = ${scope.userId}
            and occurs_on between ${scope.weekStart} and ${scope.end}
        ` : [];
	const pupilId = scope.role === "student" || scope.role === "parent" ? scope.studentId : "";
	const pupils = await sql`
    select p.id, p.title, p.body, p.topic, p.occurs_on::text as occurs_on, p.period, p.created_by,
      case when ${scope.role} in ('teacher', 'admin') then (
        select string_agg(s.first_name || ' ' || s.last_name, ', ' order by s.last_name)
        from planner_pupil_members m
        join students s on s.id = m.student_id
        where m.item_id = p.id
      ) else '' end as names
    from planner_items p
    where p.audience = 'pupils'
      and p.occurs_on between ${scope.weekStart} and ${scope.end}
      and (
        (${scope.role} in ('teacher', 'admin') and ${scope.focusTeacher} <> '' and p.teacher_id = ${scope.focusTeacher})
        or (${scope.role} in ('teacher', 'admin') and ${scope.focusTeacher} = '' and p.created_by = ${scope.userId})
        or (${pupilId} <> '' and exists (
          select 1 from planner_pupil_members m where m.item_id = p.id and m.student_id = ${pupilId}
        ))
      )
  `;
	const extras = await sql`
    select p.id, p.title, p.occurs_on::text as occurs_on, p.period, p.created_by, c.name as class_name
    from planner_items p
    left join school_classes c on c.id = p.class_id
    where p.kind = 'extra'
      and p.occurs_on between ${scope.weekStart} and ${scope.end}
      and (
        (${scope.classId} <> '' and p.class_id = ${scope.classId})
        or (${scope.classId} = '' and ${scope.focusTeacher} <> '' and p.teacher_id = ${scope.focusTeacher})
        or (${scope.classId} = '' and ${scope.focusTeacher} = '' and p.created_by = ${scope.userId})
      )
  `;
	const writable = !scope.browseTeacher && scope.role !== "parent";
	const items = [
		...personal.map((row) => ({
			id: row.id,
			date: String(row.occurs_on ?? "").slice(0, 10),
			period: asPeriod(row.period),
			title: row.title,
			detail: row.scale === "material" ? "Niet vergeten" : "To do",
			tone: row.scale === "material" ? "remind" : "personal",
			mine: writable && ownerUserId === scope.userId,
			subject: ""
		})),
		...meetings.map((row) => {
			const stored = asPeriod(row.period);
			return {
				id: row.id,
				date: String(row.occurs_on ?? "").slice(0, 10),
				period: stored || periodFromTime(row.topic),
				title: row.title,
				detail: [row.topic, row.body].filter(Boolean).join(" · "),
				tone: "meeting",
				mine: writable && row.created_by === scope.userId,
				subject: ""
			};
		}),
		...pupils.map((row) => {
			const stored = asPeriod(row.period);
			const names = scope.role === "teacher" || scope.role === "admin" ? row.names ?? "" : "";
			return {
				id: row.id,
				date: String(row.occurs_on ?? "").slice(0, 10),
				period: stored || periodFromTime(row.topic),
				title: row.title,
				detail: names || row.body || "Alleen voor jou",
				tone: "pupil",
				mine: writable && row.created_by === scope.userId,
				subject: ""
			};
		}),
		...extras.map((row) => ({
			id: row.id,
			date: String(row.occurs_on ?? "").slice(0, 10),
			period: asPeriod(row.period) || 1,
			title: row.title,
			detail: row.class_name ? `Extra les · ${row.class_name}` : "Extra les",
			tone: "extra",
			mine: writable && row.created_by === scope.userId,
			subject: ""
		}))
	];
	const seen = /* @__PURE__ */ new Set();
	return items.filter((item) => item.date && !seen.has(item.id) && seen.add(item.id));
}
var searchPlanner_createServerFn_handler = createServerRpc({
	id: "d38a09cc8b0dc1d98ba62070c703d5f0020aeb27ebdc4b786e9f37d92ccbd55f",
	name: "searchPlanner",
	filename: "src/features/planner/api.ts"
}, (opts) => searchPlanner.__executeServer(opts));
var searchPlanner = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((query) => typeof query === "string" ? query.trim().slice(0, 40) : "").handler(searchPlanner_createServerFn_handler, async ({ context, data }) => {
	const empty = {
		students: [],
		classes: [],
		teachers: []
	};
	if (data.length < 2) return empty;
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	if (viewer.role !== "admin" && viewer.role !== "teacher") return empty;
	const like = `%${data}%`;
	const students = await sql`
      select s.id, s.first_name, s.last_name, s.class_id, c.name as class_name
      from students s left join school_classes c on c.id = s.class_id
      where s.first_name || ' ' || s.last_name ilike ${like}
      order by s.last_name limit 8
    `;
	const classes = await sql`
      select id, name from school_classes where closed_on = '' and name ilike ${like} order by name limit 8
    `;
	const teachers = await sql`
      select id, first_name, last_name from teachers
      where first_name || ' ' || last_name ilike ${like} or code ilike ${like}
      order by last_name limit 8
    `;
	return {
		students: students.filter((row) => row.class_id).map((row) => ({
			id: row.id,
			name: `${row.first_name} ${row.last_name}`,
			classId: row.class_id ?? "",
			className: row.class_name ?? ""
		})),
		classes,
		teachers: teachers.map((row) => ({
			id: row.id,
			name: `${row.first_name} ${row.last_name}`
		}))
	};
});
var importUntis_createServerFn_handler = createServerRpc({
	id: "b856f3b902bc9129d72d04904e7f2cd7812d1cee5877aee19a5791b08155017f",
	name: "importUntis",
	filename: "src/features/planner/api.ts"
}, (opts) => importUntis.__executeServer(opts));
var importUntis = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((text) => {
	if (typeof text !== "string" || text.length < 2 || text.length > 5e5) throw new Error("Het roosterbestand is leeg of te groot.");
	return text;
}).handler(importUntis_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const parsed = parseUntis(data);
	const classes = await sql`select id, name from school_classes where closed_on = ''`;
	const teachers = await sql`select id, first_name, last_name, code from teachers`;
	const subjects = await sql`select id, name from subjects`;
	const classByName = new Map(classes.map((row) => [fold(row.name), row]));
	const subjectByName = new Map(subjects.map((row) => [fold(row.name), row.id]));
	const conflicts = [];
	const unmatchedClasses = /* @__PURE__ */ new Set();
	const unmatchedTeachers = /* @__PURE__ */ new Set();
	const seenClass = /* @__PURE__ */ new Set();
	const seenTeacher = /* @__PURE__ */ new Set();
	const seenRoom = /* @__PURE__ */ new Set();
	const accepted = [];
	for (const row of parsed.rows) {
		const schoolClass = classByName.get(fold(row.className));
		if (!schoolClass) {
			unmatchedClasses.add(row.className);
			continue;
		}
		const teacher = matchTeacher(teachers, row.teacherCode);
		if (row.teacherCode && !teacher) unmatchedTeachers.add(row.teacherCode);
		const classKey = `${schoolClass.id}|${row.day}|${row.period}`;
		const teacherKey = teacher ? `${teacher.id}|${row.day}|${row.period}` : "";
		const roomKey = row.room ? `${fold(row.room)}|${row.day}|${row.period}` : "";
		if (seenClass.has(classKey) || teacherKey && seenTeacher.has(teacherKey) || roomKey && seenRoom.has(roomKey)) {
			conflicts.push(`${row.className} ${dayLabel[row.day]} uur ${row.period}: ${row.subject} botst met een eerdere les.`);
			continue;
		}
		seenClass.add(classKey);
		if (teacherKey) seenTeacher.add(teacherKey);
		if (roomKey) seenRoom.add(roomKey);
		let subjectId = subjectByName.get(fold(row.subject));
		if (!subjectId) {
			subjectId = crypto.randomUUID();
			await sql`insert into subjects (id, name) values (${subjectId}, ${row.subject})`;
			subjectByName.set(fold(row.subject), subjectId);
		}
		accepted.push({
			classId: schoolClass.id,
			subjectId,
			teacherId: teacher?.id ?? null,
			subject: row.subject,
			teacher: row.teacherCode,
			room: row.room,
			day: row.day,
			period: row.period
		});
	}
	const classIds = [...new Set(accepted.map((row) => row.classId))];
	const pool = (classIds.length === 0 ? [] : await sql`
      select id, class_id, subject_label, day_of_week, period from schedule_slots where class_id = any(${classIds})
    `).map((row) => ({
		...row,
		used: false
	}));
	let kept = 0;
	for (const row of accepted) {
		const moved = pool.find((slot) => !slot.used && slot.class_id === row.classId && Number(slot.day_of_week) === row.day && Number(slot.period) === row.period) ?? pool.find((slot) => !slot.used && slot.class_id === row.classId && fold(slot.subject_label) === fold(row.subject));
		if (moved) {
			moved.used = true;
			kept += 1;
			await sql`
          update schedule_slots
          set subject_id = ${row.subjectId}, teacher_id = ${row.teacherId}, subject_label = ${row.subject},
              teacher_label = ${row.teacher}, room = ${row.room}, day_of_week = ${row.day}, period = ${row.period}
          where id = ${moved.id}
        `;
		} else await sql`
          insert into schedule_slots (id, class_id, subject_id, teacher_id, subject_label, teacher_label, room, day_of_week, period)
          values (${crypto.randomUUID()}, ${row.classId}, ${row.subjectId}, ${row.teacherId}, ${row.subject}, ${row.teacher}, ${row.room}, ${row.day}, ${row.period})
        `;
		if (row.teacherId) await linkSubject(sql, row.teacherId, row.subjectId, row.classId);
	}
	for (const slot of pool) if (!slot.used) await sql`delete from schedule_slots where id = ${slot.id}`;
	const hours = /* @__PURE__ */ new Map();
	for (const row of accepted) {
		const key = `${row.classId}|${row.subject}`;
		const current = hours.get(key);
		const className = classes.find((item) => item.id === row.classId)?.name ?? "";
		hours.set(key, {
			className,
			subject: row.subject,
			hours: (current?.hours ?? 0) + 1
		});
	}
	await rebuildMailGroups(sql);
	try {
		const { syncRosterRooms } = await import("./api-DRNOJYlR.mjs").then((n) => n.n);
		await syncRosterRooms(sql);
	} catch {}
	return {
		imported: accepted.length,
		kept,
		classes: classIds.length,
		conflicts: [...conflicts, ...parsed.issues.map((issue) => `Regel ${issue.line}: ${issue.message}`)].slice(0, 30),
		unmatchedClasses: [...unmatchedClasses],
		unmatchedTeachers: [...unmatchedTeachers],
		hours: [...hours.values()].sort((a, b) => a.className.localeCompare(b.className, "nl") || a.subject.localeCompare(b.subject, "nl"))
	};
});
async function linkSubject(sql, teacherId, subjectId, classId) {
	const existing = await sql`select id from teacher_subjects where teacher_id = ${teacherId} and subject_id = ${subjectId} limit 1`;
	const id = existing[0]?.id ?? crypto.randomUUID();
	if (!existing[0]) await sql`insert into teacher_subjects (id, teacher_id, subject_id) values (${id}, ${teacherId}, ${subjectId})`;
	await sql`
    insert into teacher_subject_classes (teacher_subject_id, class_id) values (${id}, ${classId})
    on conflict (teacher_subject_id, class_id) do nothing
  `;
}
function matchTeacher(teachers, code) {
	const needle = fold(code);
	if (!needle) return null;
	const byCode = teachers.filter((teacher) => fold(teacher.code) === needle);
	if (byCode.length === 1) return byCode[0];
	const byName = teachers.filter((teacher) => {
		const initials = `${teacher.first_name[0] ?? ""}${teacher.last_name[0] ?? ""}`;
		return fold(teacher.last_name) === needle || fold(`${teacher.first_name} ${teacher.last_name}`) === needle || fold(initials) === needle;
	});
	return byName.length === 1 ? byName[0] : null;
}
function fold(value) {
	return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
async function editableSlot(sql, userId, slotId) {
	const viewer = await readViewer(sql, userId);
	const slot = (await sql`
    select id, class_id, teacher_id, subject_label from schedule_slots where id = ${slotId} limit 1
  `)[0];
	if (!slot) throw new Error("Dit lesuur bestaat niet.");
	if (!viewer.isAdmin && slot.teacher_id !== viewer.teacherId) throw new Error("Enkel de leerkracht van dit uur kan dit invullen.");
	return {
		viewer,
		slot
	};
}
var saveLesson_createServerFn_handler = createServerRpc({
	id: "4c92d6c7483fbd0756d9fa62500c2a243274ab284da9aa0b8f03b089ddc6960e",
	name: "saveLesson",
	filename: "src/features/planner/api.ts"
}, (opts) => saveLesson.__executeServer(opts));
var saveLesson = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	slotId: input.slotId,
	occursOn: iso(input.occursOn) ?? "",
	topic: plain(input.topic, 200),
	homework: plain(input.homework, 2e3),
	linkUrl: linkOf(input.linkUrl),
	file: fileOf(input.fileName, input.fileMime, input.fileBase64)
})).handler(saveLesson_createServerFn_handler, async ({ context, data }) => {
	if (!data.occursOn || !data.slotId) throw new Error("Lesuur ontbreekt.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const { slot } = await editableSlot(sql, context.userId, data.slotId);
	const found = await sql`
      select id from planner_items where slot_id = ${data.slotId} and occurs_on = ${data.occursOn} and kind = 'lesson' limit 1
    `;
	const id = found[0]?.id ?? crypto.randomUUID();
	if (found[0]) await sql`
        update planner_items
        set title = ${data.topic || slot.subject_label}, topic = ${data.topic}, homework = ${data.homework}, link_url = ${data.linkUrl}, body = ${data.homework}
        where id = ${id}
      `;
	else await sql`
        insert into planner_items (id, class_id, title, body, due_on, created_by, kind, slot_id, occurs_on, topic, homework, link_url, teacher_id)
        values (${id}, ${slot.class_id}, ${data.topic || slot.subject_label}, ${data.homework}, ${data.occursOn}, ${context.userId}, 'lesson', ${data.slotId}, ${data.occursOn}, ${data.topic}, ${data.homework}, ${data.linkUrl}, ${slot.teacher_id})
      `;
	if (data.file) await storeFile(sql, id, data.file);
});
var saveAssessment_createServerFn_handler = createServerRpc({
	id: "326117d25e9f675919cc7153ca703736afdc927bdfe2bb9c1e1290687c164e88",
	name: "saveAssessment",
	filename: "src/features/planner/api.ts"
}, (opts) => saveAssessment.__executeServer(opts));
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
}).handler(saveAssessment_createServerFn_handler, async ({ context, data }) => {
	if (!data.occursOn || !data.slotId) throw new Error("Lesuur ontbreekt.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const { slot } = await editableSlot(sql, context.userId, data.slotId);
	const id = crypto.randomUUID();
	await sql`
      insert into planner_items (id, class_id, title, body, due_on, created_by, kind, scale, slot_id, occurs_on, topic, homework, link_url, teacher_id)
      values (${id}, ${slot.class_id}, ${data.title}, ${data.body}, ${data.occursOn}, ${context.userId}, ${data.kind}, ${data.scale}, ${data.slotId}, ${data.occursOn}, '', ${data.body}, ${data.linkUrl}, ${slot.teacher_id})
    `;
	if (data.file) await storeFile(sql, id, data.file);
	if (data.goalIds.length > 0) {
		const { contextForSlot, resolveGoalStamps } = await import("./plan-use-DmIYQA9P.mjs");
		const lesson = await contextForSlot(sql, data.slotId);
		if (lesson) {
			const stamps = await resolveGoalStamps(sql, lesson, data.goalIds, "throw");
			for (const snap of stamps) await sql`insert into item_goals (item_id, goal_id, plan_id, plan_version) values (${id}, ${snap.id}, ${snap.planId}, ${snap.version}) on conflict do nothing`;
		}
	}
	const { notifyAgenda } = await import("./notify-C56q86rR.mjs");
	await notifyAgenda(sql, {
		classId: slot.class_id,
		actorId: context.userId,
		kind: data.kind === "test" ? "test" : "task",
		title: data.title,
		subjectLabel: slot.subject_label,
		date: data.occursOn
	}).catch(() => void 0);
	return { id };
});
var updateAssessment_createServerFn_handler = createServerRpc({
	id: "a535fc2520018c66a5cb0f9b1250b8a71d2eeaeaec83e3f10800985728a847e4",
	name: "updateAssessment",
	filename: "src/features/planner/api.ts"
}, (opts) => updateAssessment.__executeServer(opts));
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
}).handler(updateAssessment_createServerFn_handler, async ({ context, data }) => {
	if (!data.occursOn || !data.slotId) throw new Error("Lesuur ontbreekt.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await editableSlot(sql, context.userId, data.slotId);
	if (!(await sql`
      select id from planner_items
      where id = ${data.id} and slot_id = ${data.slotId} and occurs_on = ${data.occursOn} and kind in ('task', 'test')
      limit 1
    `)[0]) throw new Error("Die taak staat niet op dit uur.");
	await sql`
      update planner_items
      set title = ${data.title}, body = ${data.body}, homework = ${data.body}, kind = ${data.kind}, scale = ${data.scale}, link_url = ${data.linkUrl}
      where id = ${data.id}
    `;
	return { id: data.id };
});
var deleteAssessment_createServerFn_handler = createServerRpc({
	id: "15f435befc46ac405da3e075def41072c18e4bc475b8b2f169af988f4d74c9e7",
	name: "deleteAssessment",
	filename: "src/features/planner/api.ts"
}, (opts) => deleteAssessment.__executeServer(opts));
var deleteAssessment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (typeof input.id !== "string" || input.id.length < 8) throw new Error("Die taak staat er niet.");
	return {
		id: input.id,
		slotId: plain(input.slotId, 80)
	};
}).handler(deleteAssessment_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await editableSlot(sql, context.userId, data.slotId);
	if (!(await sql`
      select id from planner_items
      where id = ${data.id} and slot_id = ${data.slotId} and kind in ('task', 'test')
      limit 1
    `)[0]) throw new Error("Die taak staat niet op dit uur.");
	await sql`delete from item_goals where item_id = ${data.id}`;
	await sql`delete from planner_files where item_id = ${data.id}`;
	await sql`delete from planner_items where id = ${data.id}`;
});
function fileOf(name, mime, content) {
	if (typeof content !== "string" || !content) return null;
	const raw = content.includes(",") ? content.slice(content.indexOf(",") + 1) : content;
	const cleanName = plain(name, 120) || "bijlage";
	const cleanMime = plain(mime, 120);
	return assertSafeUpload(cleanName, cleanMime, raw);
}
async function storeFile(sql, itemId, file) {
	await sql`delete from planner_files where item_id = ${itemId}`;
	await sql`
    insert into planner_files (id, item_id, name, mime, content)
    values (${crypto.randomUUID()}, ${itemId}, ${file.name}, ${file.mime}, ${file.content})
  `;
}
var getPlannerFile_createServerFn_handler = createServerRpc({
	id: "a9971f95f76c7fcd62882060f349e6275236cd15f96b075117dd851f6a5cd7ea",
	name: "getPlannerFile",
	filename: "src/features/planner/api.ts"
}, (opts) => getPlannerFile.__executeServer(opts));
var getPlannerFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Bijlage ontbreekt.");
	return id;
}).handler(getPlannerFile_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const file = (await sql`
      select f.name, f.mime, f.content, p.class_id, p.teacher_id
      from planner_files f
      join planner_items p on p.id = f.item_id
      where p.id = ${data}
      limit 1
    `)[0];
	if (!file) throw new Error("Bijlage niet gevonden.");
	if (!(viewer.isAdmin || file.teacher_id === viewer.teacherId || file.class_id === viewer.classId || viewer.children.some((child) => child.classId === file.class_id))) throw new Error("Je mag deze bijlage niet openen.");
	return {
		name: file.name,
		mime: file.mime,
		content: file.content
	};
});
var getPlannerTodos_createServerFn_handler = createServerRpc({
	id: "55a3fa37122c0f05ac692e9db0ecd790fa498d4204e3af4e5d0aa3be8eaa1c45",
	name: "getPlannerTodos",
	filename: "src/features/planner/api.ts"
}, (opts) => getPlannerTodos.__executeServer(opts));
var getPlannerTodos = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	childId: typeof input?.childId === "string" ? input.childId : "",
	classId: typeof input?.classId === "string" ? input.classId : ""
})).handler(getPlannerTodos_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	let classId = "";
	let ownerUserId = context.userId;
	if (viewer.role === "student") classId = viewer.classId ?? "";
	else if (viewer.role === "parent") {
		const child = viewer.children.find((item) => item.id === data.childId) ?? viewer.children[0];
		classId = child?.classId ?? "";
		if (child) ownerUserId = (await sql`select user_id from students where id = ${child.id} limit 1`)[0]?.user_id ?? "";
	} else if (!viewer.teacherId) classId = data.classId;
	const school = await sql`
      select p.id, p.title, p.kind, p.scale, coalesce(p.occurs_on, p.due_on)::text as occurs_on, c.name as class_name
      from planner_items p
      left join school_classes c on c.id = p.class_id
      where coalesce(p.audience, 'class') = 'class'
        and p.kind in ('task', 'test')
        and coalesce(p.occurs_on, p.due_on) between current_date and current_date + 70
        and (
          (${classId} <> '' and p.class_id = ${classId})
          or (${viewer.teacherId}::text is not null and p.teacher_id = ${viewer.teacherId} and ${viewer.role} <> 'parent' and ${viewer.role} <> 'student')
        )
      order by 5, p.title
    `;
	const personal = ownerUserId ? await sql`
          select id, title, scale, occurs_on::text as occurs_on
          from planner_items
          where audience = 'personal' and owner_user_id = ${ownerUserId}
            and occurs_on between current_date and current_date + 70
        ` : [];
	const meetings = viewer.teacherId ? await sql`
          select p.id, p.title, p.occurs_on::text as occurs_on, p.topic, p.body, p.created_by
          from planner_items p
          join planner_meeting_members m on m.item_id = p.id
          where m.teacher_id = ${viewer.teacherId}
            and p.occurs_on between current_date and current_date + 70
        ` : [];
	const items = [
		...school.map((row) => ({
			id: row.id,
			date: String(row.occurs_on ?? "").slice(0, 10),
			title: row.title,
			detail: row.class_name ?? "",
			tone: row.kind === "test" ? "test" : row.scale === "material" ? "remind" : "task",
			mine: false
		})),
		...personal.map((row) => ({
			id: row.id,
			date: String(row.occurs_on ?? "").slice(0, 10),
			title: row.title,
			detail: row.scale === "material" ? "Niet vergeten" : "To do",
			tone: row.scale === "material" ? "remind" : "personal",
			mine: viewer.role !== "parent"
		})),
		...meetings.map((row) => ({
			id: row.id,
			date: String(row.occurs_on ?? "").slice(0, 10),
			title: row.title,
			detail: [row.topic, row.body].filter(Boolean).join(" · "),
			tone: "meeting",
			mine: row.created_by === context.userId
		}))
	];
	const seen = /* @__PURE__ */ new Set();
	return items.filter((item) => item.date && !seen.has(item.id) && seen.add(item.id)).sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title, "nl"));
});
var saveOwnPlan_createServerFn_handler = createServerRpc({
	id: "57e67b5e9685cf8b7ad15b022392bd2e0fe30465509338b3b785b87caf171805",
	name: "saveOwnPlan",
	filename: "src/features/planner/api.ts"
}, (opts) => saveOwnPlan.__executeServer(opts));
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
}).handler(saveOwnPlan_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	if (viewer.role !== "student" && viewer.role !== "teacher" && viewer.role !== "admin") throw new Error("Enkel een leerling of leerkracht zet iets in de eigen agenda.");
	await sql`
      insert into planner_items (id, class_id, title, body, due_on, created_by, kind, occurs_on, scale, owner_user_id, audience, period)
      values (${crypto.randomUUID()}, null, ${data.title}, '', ${data.date}, ${context.userId}, 'personal', ${data.date}, ${data.remind ? "material" : ""}, ${context.userId}, 'personal', ${data.period})
    `;
});
var saveMeeting_createServerFn_handler = createServerRpc({
	id: "17b1aa0c14b81e8df3b524906a87497c2f72971c25d21b524df034a8bc502952",
	name: "saveMeeting",
	filename: "src/features/planner/api.ts"
}, (opts) => saveMeeting.__executeServer(opts));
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
}).handler(saveMeeting_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	if (!viewer.teacherId && !viewer.isAdmin) throw new Error("Enkel een leerkracht plant een vergadering.");
	const picked = (await sql`select id from teachers where id = any(${data.teacherIds}::text[])`).map((row) => row.id);
	if (picked.length === 0) throw new Error("Kies minstens één collega.");
	const id = crypto.randomUUID();
	await sql`
      insert into planner_items (id, class_id, title, body, due_on, created_by, kind, occurs_on, topic, owner_user_id, audience, teacher_id, period)
      values (${id}, null, ${data.title}, ${data.note}, ${data.date}, ${context.userId}, 'meeting', ${data.date}, ${data.time}, ${context.userId}, 'meeting', ${viewer.teacherId}, ${data.period})
    `;
	const members = viewer.teacherId ? [viewer.teacherId, ...picked] : picked;
	for (const teacherId of [...new Set(members)]) await sql`insert into planner_meeting_members (item_id, teacher_id) values (${id}, ${teacherId}) on conflict do nothing`;
});
var searchPlannerPupils_createServerFn_handler = createServerRpc({
	id: "bc4c7e3b3aa102256039097caedc4560229854a57b4274295c9f103cfb7bd394",
	name: "searchPlannerPupils",
	filename: "src/features/planner/api.ts"
}, (opts) => searchPlannerPupils.__executeServer(opts));
var searchPlannerPupils = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({ query: plain(input?.query, 80) })).handler(searchPlannerPupils_createServerFn_handler, async ({ context, data }) => {
	const needle = data.query.trim();
	if (needle.length < 2) return [];
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	if (!viewer.teacherId && !viewer.isAdmin) return [];
	return (await sql`
      select s.id, s.first_name, s.last_name, c.name as class_name
      from students s
      left join school_classes c on c.id = s.class_id
      where (c.id is null or c.closed_on = '')
        and (s.first_name || ' ' || s.last_name) ilike ${`%${needle.replace(/[%_\\]/g, "")}%`}
        and (
          ${viewer.isAdmin}
          or exists (
            select 1 from schedule_slots sl
            where sl.class_id = s.class_id and sl.teacher_id = ${viewer.teacherId}
          )
        )
      order by s.last_name, s.first_name
      limit 8
    `).map((row) => ({
		id: row.id,
		name: `${row.first_name} ${row.last_name}`,
		className: row.class_name ?? ""
	}));
});
var savePupilPlan_createServerFn_handler = createServerRpc({
	id: "db698136684d08136229b8e90956ff241aadb99b296c9daac893d304b2a76318",
	name: "savePupilPlan",
	filename: "src/features/planner/api.ts"
}, (opts) => savePupilPlan.__executeServer(opts));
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
}).handler(savePupilPlan_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	if (!viewer.teacherId && !viewer.isAdmin) throw new Error("Enkel een leerkracht zet dit in de agenda.");
	const picked = (await sql`
      select s.id
      from students s
      where s.id = any(${data.studentIds}::text[])
        and (
          ${viewer.isAdmin}
          or exists (
            select 1 from schedule_slots sl
            where sl.class_id = s.class_id and sl.teacher_id = ${viewer.teacherId}
          )
        )
    `).map((row) => row.id);
	if (picked.length !== data.studentIds.length) throw new Error("Je kan alleen leerlingen uit je eigen klassen kiezen.");
	const id = crypto.randomUUID();
	await sql`
      insert into planner_items (id, class_id, title, body, due_on, created_by, kind, occurs_on, topic, owner_user_id, audience, teacher_id, period)
      values (${id}, null, ${data.title}, ${data.note}, ${data.date}, ${context.userId}, 'pupil', ${data.date}, ${data.time}, ${context.userId}, 'pupils', ${viewer.teacherId}, ${data.period})
    `;
	for (const studentId of picked) await sql`insert into planner_pupil_members (item_id, student_id) values (${id}, ${studentId}) on conflict do nothing`;
	const { notifyPupilNote } = await import("./notify-C56q86rR.mjs");
	await notifyPupilNote(sql, {
		actorId: context.userId,
		studentIds: picked,
		title: data.title,
		note: data.note,
		date: data.date
	}).catch(() => void 0);
});
var saveExtraLesson_createServerFn_handler = createServerRpc({
	id: "928f18b26e4d01a84799035719983e91c08092f3b8bd734e59b51ccd45651cf2",
	name: "saveExtraLesson",
	filename: "src/features/planner/api.ts"
}, (opts) => saveExtraLesson.__executeServer(opts));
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
}).handler(saveExtraLesson_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	if (!viewer.teacherId && !viewer.isAdmin) throw new Error("Enkel een leerkracht plant een extra les.");
	if (!(await sql`select id from school_classes where id = ${data.classId} and closed_on = '' limit 1`)[0]) throw new Error("Die klas bestaat niet.");
	await sql`
      insert into planner_items (id, class_id, title, body, due_on, created_by, kind, occurs_on, topic, homework, period, audience, teacher_id, owner_user_id)
      values (${crypto.randomUUID()}, ${data.classId}, ${data.topic}, ${data.homework}, ${data.date}, ${context.userId}, 'extra', ${data.date}, ${data.topic}, ${data.homework}, ${data.period}, 'class', ${viewer.teacherId}, ${context.userId})
    `;
});
var saveSubjectColor_createServerFn_handler = createServerRpc({
	id: "8d3fcea0cc16ac2b49a17dc99d1bf04cf2cf80887f68a542998acc2ecb0d9e26",
	name: "saveSubjectColor",
	filename: "src/features/planner/api.ts"
}, (opts) => saveSubjectColor.__executeServer(opts));
var saveSubjectColor = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const subject = subjectKey(typeof input.subject === "string" ? input.subject : "");
	if (subject.length < 1) throw new Error("Kies een vak.");
	return {
		subject,
		color: subjectPalette.includes(input.color) ? input.color : ""
	};
}).handler(saveSubjectColor_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	if (viewer.role !== "student" && viewer.role !== "teacher" && viewer.role !== "admin") throw new Error("Enkel een leerling of leerkracht kleurt een vak.");
	if (!data.color) {
		await sql`delete from subject_colors where user_id = ${context.userId} and subject_key = ${data.subject}`;
		return;
	}
	await sql`
      insert into subject_colors (user_id, subject_key, color)
      values (${context.userId}, ${data.subject}, ${data.color})
      on conflict (user_id, subject_key) do update set color = excluded.color
    `;
});
var removeOwnPlan_createServerFn_handler = createServerRpc({
	id: "6073698c6e38cd9ce08d9f0d758934a7ae6ff4069038eaf0d413eb9fa439b9a9",
	name: "removeOwnPlan",
	filename: "src/features/planner/api.ts"
}, (opts) => removeOwnPlan.__executeServer(opts));
var removeOwnPlan = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Dat punt staat er niet.");
	return id;
}).handler(removeOwnPlan_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	await (await getSql())`
      delete from planner_items
      where id = ${data}
        and created_by = ${context.userId}
        and (audience in ('personal', 'meeting', 'pupils') or kind = 'extra')
    `;
});
var getOwnPlan_createServerFn_handler = createServerRpc({
	id: "1ce4a4c99acf9835e8852fab30a9899ada4c98c39e7f43941a6e500dc2d3423c",
	name: "getOwnPlan",
	filename: "src/features/planner/api.ts"
}, (opts) => getOwnPlan.__executeServer(opts));
var getOwnPlan = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Dat punt staat er niet.");
	return id;
}).handler(getOwnPlan_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const row = (await sql`
      select id, title, body, occurs_on::text as occurs_on, topic, period, scale, audience, kind, class_id, homework, teacher_id
      from planner_items
      where id = ${data} and created_by = ${context.userId}
        and (audience in ('personal', 'meeting', 'pupils') or kind = 'extra')
      limit 1
    `)[0];
	if (!row) throw new Error("Dit punt kan je niet wijzigen.");
	const kind = row.audience === "pupils" ? "pupils" : row.audience === "meeting" ? "meeting" : row.kind === "extra" ? "extra" : "personal";
	const students = kind === "pupils" ? await sql`
          select s.id, s.first_name, s.last_name, c.name as class_name
          from planner_pupil_members m
          join students s on s.id = m.student_id
          left join school_classes c on c.id = s.class_id
          where m.item_id = ${row.id}
          order by s.last_name, s.first_name
        ` : [];
	const teachers = kind === "meeting" ? await sql`
          select t.id, t.first_name, t.last_name
          from planner_meeting_members m
          join teachers t on t.id = m.teacher_id
          where m.item_id = ${row.id} and t.id is distinct from ${row.teacher_id}
          order by t.last_name, t.first_name
        ` : [];
	return {
		id: row.id,
		kind,
		title: row.title,
		note: kind === "extra" ? row.homework || row.body : row.body,
		date: String(row.occurs_on ?? "").slice(0, 10),
		time: kind === "meeting" || kind === "pupils" ? row.topic : "",
		period: asPeriod(row.period),
		remind: row.scale === "material",
		classId: row.class_id ?? "",
		students: students.map((pupil) => ({
			id: pupil.id,
			name: pupil.class_name ? `${pupil.first_name} ${pupil.last_name} · ${pupil.class_name}` : `${pupil.first_name} ${pupil.last_name}`
		})),
		teachers: teachers.map((teacher) => ({
			id: teacher.id,
			name: `${teacher.first_name} ${teacher.last_name}`.trim()
		}))
	};
});
var updateOwnPlan_createServerFn_handler = createServerRpc({
	id: "ace930879423776596fbf7ab3ba7e3791a5c4847d18129f1c61872b972b616e6",
	name: "updateOwnPlan",
	filename: "src/features/planner/api.ts"
}, (opts) => updateOwnPlan.__executeServer(opts));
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
}).handler(updateOwnPlan_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const row = (await sql`
      select id, audience, kind, teacher_id
      from planner_items
      where id = ${data.id} and created_by = ${context.userId}
        and (audience in ('personal', 'meeting', 'pupils') or kind = 'extra')
      limit 1
    `)[0];
	if (!row) throw new Error("Dit punt kan je niet wijzigen.");
	if (row.audience === "personal") {
		await sql`
        update planner_items
        set title = ${data.title}, occurs_on = ${data.date}, due_on = ${data.date}, period = ${data.period}, scale = ${data.remind ? "material" : ""}
        where id = ${row.id}
      `;
		return;
	}
	if (row.audience === "meeting") {
		if (!viewer.teacherId && !viewer.isAdmin) throw new Error("Enkel een leerkracht wijzigt een vergadering.");
		if (data.teacherIds.length === 0) throw new Error("Kies minstens één collega.");
		const picked = (await sql`select id from teachers where id = any(${data.teacherIds}::text[])`).map((item) => item.id);
		if (picked.length === 0) throw new Error("Kies minstens één collega.");
		await sql`
        update planner_items
        set title = ${data.title}, body = ${data.note}, topic = ${data.time}, occurs_on = ${data.date}, due_on = ${data.date}, period = ${data.period}
        where id = ${row.id}
      `;
		await sql`delete from planner_meeting_members where item_id = ${row.id}`;
		const members = row.teacher_id ? [row.teacher_id, ...picked] : picked;
		for (const teacherId of [...new Set(members)]) await sql`insert into planner_meeting_members (item_id, teacher_id) values (${row.id}, ${teacherId}) on conflict do nothing`;
		return;
	}
	if (row.audience === "pupils") {
		if (!viewer.teacherId && !viewer.isAdmin) throw new Error("Enkel een leerkracht wijzigt dit.");
		if (data.studentIds.length === 0) throw new Error("Kies minstens één leerling.");
		const picked = (await sql`
        select s.id from students s
        where s.id = any(${data.studentIds}::text[])
          and (
            ${viewer.isAdmin}
            or exists (
              select 1 from schedule_slots sl
              where sl.class_id = s.class_id and sl.teacher_id = ${viewer.teacherId}
            )
          )
      `).map((item) => item.id);
		if (picked.length !== data.studentIds.length) throw new Error("Je kan alleen leerlingen uit je eigen klassen kiezen.");
		await sql`
        update planner_items
        set title = ${data.title}, body = ${data.note}, topic = ${data.time}, occurs_on = ${data.date}, due_on = ${data.date}, period = ${data.period}
        where id = ${row.id}
      `;
		await sql`delete from planner_pupil_members where item_id = ${row.id}`;
		for (const studentId of picked) await sql`insert into planner_pupil_members (item_id, student_id) values (${row.id}, ${studentId}) on conflict do nothing`;
		return;
	}
	if (data.period < 1) throw new Error("Kies een lesuur.");
	if (!(await sql`select id from school_classes where id = ${data.classId} and closed_on = '' limit 1`)[0]) throw new Error("Kies een klas.");
	await sql`
      update planner_items
      set title = ${data.title}, topic = ${data.title}, body = ${data.note}, homework = ${data.note}, class_id = ${data.classId}, occurs_on = ${data.date}, due_on = ${data.date}, period = ${data.period}
      where id = ${row.id}
    `;
});
var getLessonNotes_createServerFn_handler = createServerRpc({
	id: "e848df7a64d0c50a1e140f4aa3b763ddf24bc1572bd9f61d8ea94ed3a74faaff",
	name: "getLessonNotes",
	filename: "src/features/planner/api.ts"
}, (opts) => getLessonNotes.__executeServer(opts));
var getLessonNotes = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input.slotId, 80),
	occursOn: iso(input.occursOn) ?? ""
})).handler(getLessonNotes_createServerFn_handler, async ({ context, data }) => {
	if (!data.occursOn) throw new Error("De datum klopt niet.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const slot = (await sql`select class_id, teacher_id from schedule_slots where id = ${data.slotId} limit 1`)[0];
	if (!slot) return {
		canWrite: false,
		students: [],
		notes: []
	};
	const canWrite = viewer.isAdmin || viewer.teacherId !== null && slot.teacher_id === viewer.teacherId;
	const notes = await sql`
      select r.id, r.student_id, s.first_name, s.last_name, r.body
      from lesson_remarks r
      join students s on s.id = r.student_id
      where r.slot_id = ${data.slotId} and r.occurs_on = ${data.occursOn}
      order by s.last_name, s.first_name
    `;
	let allowed = new Set(notes.map((row) => row.student_id));
	if (!canWrite) {
		allowed = /* @__PURE__ */ new Set();
		if (viewer.role === "student") {
			const lens = await readLens(sql, context.userId);
			const own = lens?.kind === "student" ? [{ id: lens.personId }] : await sql`select id from students where user_id = ${context.userId} limit 1`;
			if (own[0]) allowed.add(own[0].id);
		} else for (const child of viewer.children) if (child.classId === slot.class_id) allowed.add(child.id);
	}
	return {
		canWrite,
		students: (canWrite ? await sql`
          select id, first_name, last_name from students where class_id = ${slot.class_id} order by last_name, first_name
        ` : []).map((row) => ({
			id: row.id,
			name: `${row.first_name} ${row.last_name}`
		})),
		notes: notes.filter((row) => allowed.has(row.student_id)).map((row) => ({
			id: row.id,
			studentId: row.student_id,
			name: `${row.first_name} ${row.last_name}`,
			body: row.body
		}))
	};
});
var saveLessonNote_createServerFn_handler = createServerRpc({
	id: "eae03ef64a54f7a0ed3ee6b2e381224be8b1c433bc0a5a9e1098cfbc410911d2",
	name: "saveLessonNote",
	filename: "src/features/planner/api.ts"
}, (opts) => saveLessonNote.__executeServer(opts));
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
}).handler(saveLessonNote_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const { slot } = await editableSlot(sql, context.userId, data.slotId);
	if (!(await sql`select id from students where id = ${data.studentId} and class_id = ${slot.class_id} limit 1`)[0]) throw new Error("Deze leerling zit niet in de klas.");
	const existing = await sql`
      select id from lesson_remarks where slot_id = ${data.slotId} and occurs_on = ${data.occursOn} and student_id = ${data.studentId} limit 1
    `;
	await sql`
      insert into lesson_remarks (id, slot_id, occurs_on, student_id, author_id, body)
      values (${crypto.randomUUID()}, ${data.slotId}, ${data.occursOn}, ${data.studentId}, ${context.userId}, ${data.body})
      on conflict (slot_id, occurs_on, student_id) do update set body = excluded.body, author_id = excluded.author_id
    `;
	if (!existing[0]) {
		const { notifyPupilNote } = await import("./notify-C56q86rR.mjs");
		await notifyPupilNote(sql, {
			actorId: context.userId,
			studentIds: [data.studentId],
			title: "Opmerking bij de les",
			note: data.body,
			date: data.occursOn
		}).catch(() => void 0);
	}
});
var deleteLessonNote_createServerFn_handler = createServerRpc({
	id: "57ac147f8f547d7ad8cf4ad26fb735cc15009e429142a08e34c41fae9370c597",
	name: "deleteLessonNote",
	filename: "src/features/planner/api.ts"
}, (opts) => deleteLessonNote.__executeServer(opts));
var deleteLessonNote = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(deleteLessonNote_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const rows = await sql`select slot_id from lesson_remarks where id = ${data} limit 1`;
	if (!rows[0]) return;
	await editableSlot(sql, context.userId, rows[0].slot_id);
	await sql`delete from lesson_remarks where id = ${data}`;
});
var getTimetable_createServerFn_handler = createServerRpc({
	id: "8f4cbfbd6904f2c7770414030cdaffc1a1137a3bdb91a7a6ba153c59fbfa72a1",
	name: "getTimetable",
	filename: "src/features/planner/api.ts"
}, (opts) => getTimetable.__executeServer(opts));
var getTimetable = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	mode: input?.mode === "lokaal" ? "lokaal" : "klas",
	classId: typeof input?.classId === "string" ? input.classId.slice(0, 80) : "",
	room: typeof input?.room === "string" ? input.room.slice(0, 40) : ""
})).handler(getTimetable_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await readViewer(sql, context.userId);
	const classes = await sql`select id, name from school_classes where closed_on = '' order by name`;
	const rooms = (await sql`
      select distinct s.room as room
      from schedule_slots s
      join school_classes c on c.id = s.class_id
      where c.closed_on = '' and s.room <> ''
      order by s.room
    `).map((row) => row.room);
	const ownClassIds = new Set([viewer.classId, ...viewer.children.map((child) => child.classId)].filter((id) => Boolean(id)));
	const limited = viewer.role === "student" || viewer.role === "parent";
	const visible = limited ? classes.filter((item) => ownClassIds.has(item.id)) : classes;
	let classId = data.classId;
	if (limited) {
		if (!visible.some((item) => item.id === classId)) classId = visible[0]?.id ?? "";
	} else if (!classes.some((item) => item.id === classId)) classId = "";
	const room = rooms.find((item) => item.toLowerCase() === data.room.toLowerCase()) ?? rooms[0] ?? "";
	const rows = data.mode === "lokaal" ? room === "" ? [] : await sql`
            select s.day_of_week as day, s.period, s.subject_label as subject, s.teacher_label as teacher,
              trim(both ' ' from coalesce(t.first_name, '') || ' ' || coalesce(t.last_name, '')) as teacher_name,
              s.room, c.name as class_name
            from schedule_slots s
            join school_classes c on c.id = s.class_id
            left join teachers t on t.id = s.teacher_id
            where c.closed_on = '' and lower(s.room) = lower(${room})
            order by s.day_of_week, s.period
          ` : classId === "" ? [] : await sql`
            select s.day_of_week as day, s.period, s.subject_label as subject, s.teacher_label as teacher,
              trim(both ' ' from coalesce(t.first_name, '') || ' ' || coalesce(t.last_name, '')) as teacher_name,
              s.room, c.name as class_name
            from schedule_slots s
            join school_classes c on c.id = s.class_id
            left join teachers t on t.id = s.teacher_id
            where s.class_id = ${classId}
            order by s.day_of_week, s.period
          `;
	const className = visible.find((item) => item.id === classId)?.name ?? "";
	return {
		mode: data.mode,
		title: data.mode === "lokaal" ? room ? `Lokaal ${room}` : "Lokaal" : className || "Klas",
		classId,
		room,
		classes: visible,
		rooms,
		lessons: rows.map((row) => ({
			day: Number(row.day),
			period: Number(row.period),
			subject: row.subject,
			teacher: row.teacher,
			teacherName: row.teacher_name.trim(),
			room: row.room,
			className: row.class_name
		}))
	};
});
//#endregion
export { deleteAssessment_createServerFn_handler, deleteLessonNote_createServerFn_handler, getLessonNotes_createServerFn_handler, getOwnPlan_createServerFn_handler, getPlannerFile_createServerFn_handler, getPlannerTodos_createServerFn_handler, getPlannerWeek_createServerFn_handler, getTimetable_createServerFn_handler, importUntis_createServerFn_handler, refreshFeed_createServerFn_handler, removeOwnPlan_createServerFn_handler, saveAssessment_createServerFn_handler, saveExtraLesson_createServerFn_handler, saveLessonNote_createServerFn_handler, saveLesson_createServerFn_handler, saveMeeting_createServerFn_handler, saveOwnPlan_createServerFn_handler, savePupilPlan_createServerFn_handler, saveSubjectColor_createServerFn_handler, searchPlannerPupils_createServerFn_handler, searchPlanner_createServerFn_handler, updateAssessment_createServerFn_handler, updateOwnPlan_createServerFn_handler };

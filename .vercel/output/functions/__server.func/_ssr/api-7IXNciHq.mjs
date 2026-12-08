import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { requireAdmin } from "./access-jvvvPtOg.mjs";
import { r as readLens } from "./lens-C9vCe8Yd.mjs";
import { t as ensureSchoolSchema } from "./schema-DW3vYcTN.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { n as publicOrigin, r as sendSchoolMail } from "./password-server-s-_pU_Fy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-7IXNciHq.js
function brusselsToday(now = /* @__PURE__ */ new Date()) {
	return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(now);
}
function dayAfter(day) {
	const [year, month, date] = day.split("-").map(Number);
	const next = new Date(Date.UTC(year, month - 1, date));
	next.setUTCDate(next.getUTCDate() + 1);
	return next.toISOString().slice(0, 10);
}
function isPastDay(day, today) {
	return /^\d{4}-\d{2}-\d{2}$/.test(day) && day < today;
}
function parentLetters(rows) {
	const byMail = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const email = row.email.trim().toLowerCase();
		if (!email.includes("@") || email.length > 120) continue;
		let letter = byMail.get(email);
		if (!letter) {
			letter = {
				email,
				name: row.name.trim() || "daar",
				children: [],
				waiting: []
			};
			byMail.set(email, letter);
		}
		const child = row.className ? `${row.child} (${row.className})` : row.child;
		if (!letter.children.includes(child)) letter.children.push(child);
		if (!row.booked && !letter.waiting.includes(child)) letter.waiting.push(child);
	}
	return [...byMail.values()];
}
function escapeHtml(value) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;");
}
function contactMail(kind, letter, evening, link) {
	const who = letter.name || "daar";
	const when = `${evening.occursOn} van ${evening.startsAt} tot ${evening.endsAt}`;
	const kids = (kind === "remind" ? letter.waiting : letter.children).join(", ");
	const subject = kind === "open" ? `Oudercontact: kies een uur (${evening.occursOn})` : `Herinnering oudercontact ${evening.occursOn}`;
	const lead = kind === "open" ? `Je kunt een uur kiezen voor het oudercontact "${evening.title}" op ${when}.` : `Voor ${kids} staat nog geen uur op het oudercontact "${evening.title}" van ${when}.`;
	return {
		subject,
		text: `Dag ${who}\n\n${lead}\n\nKies je moment op Klopt:\n${link}\n\nInstituut Heilig Hart`,
		html: `<p>Dag ${escapeHtml(who)}</p><p>${escapeHtml(lead)}</p><p><a href="${escapeHtml(link)}">Kies je moment op Klopt</a></p><p>Instituut Heilig Hart</p>`
	};
}
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}
function day(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
function clock(value) {
	return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : "";
}
function minutesOf(value) {
	const [hour, minute] = value.split(":").map(Number);
	return hour * 60 + minute;
}
function grid(start, end, step) {
	const times = [];
	for (let cursor = minutesOf(start); cursor + step <= minutesOf(end); cursor += step) {
		const hour = Math.floor(cursor / 60);
		const minute = cursor % 60;
		times.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
	}
	return times;
}
async function roleOf(sql, userId) {
	const admin = await sql`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
	const teacher = await sql`select id from teachers where user_id = ${userId} limit 1`;
	const student = await sql`select id from students where user_id = ${userId} limit 1`;
	const kids = await sql`
    select s.id, s.first_name || ' ' || s.last_name as name, s.class_id
    from guardians g
    join students s on s.id = g.student_id
    where g.user_id = ${userId}
    order by s.last_name
  `;
	return {
		role: admin[0] ? "admin" : teacher[0] ? "teacher" : student[0] ? "student" : kids.length ? "parent" : "member",
		teacherId: teacher[0]?.id ?? "",
		studentId: student[0]?.id ?? "",
		kids
	};
}
async function viewer(sql, userId) {
	const who = await roleOf(sql, userId);
	const lens = await readLens(sql, userId);
	if (lens?.kind === "student") return {
		role: "student",
		teacherId: "",
		studentId: lens.personId,
		kids: [],
		preview: false
	};
	if (lens?.kind === "teacher") return {
		role: "teacher",
		teacherId: lens.personId,
		studentId: "",
		kids: [],
		preview: false
	};
	if (lens?.kind === "parent") {
		const rows = await sql`
      select id, first_name || ' ' || last_name as name, class_id from students where id = ${lens.studentId} limit 1
    `;
		return {
			role: "parent",
			teacherId: "",
			studentId: "",
			kids: rows[0] ? [rows[0]] : [],
			preview: true
		};
	}
	return {
		...who,
		preview: false
	};
}
function covered(blocks, eveningId, teacherId, at) {
	return blocks.some((block) => block.evening_id === eveningId && block.teacher_id === teacherId && block.starts_at <= at && block.ends_at > at);
}
function pauseStatus(value) {
	if (value === "planned" || value === "declined") return value;
	return "open";
}
async function classTeachers(sql, classId) {
	return sql`
    select distinct t.id, t.first_name, t.last_name
    from teachers t
    where t.id in (
      select s.teacher_id from schedule_slots s
      where s.class_id = ${classId} and s.teacher_id is not null
      union
      select ts.teacher_id
      from teacher_subjects ts
      join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
      where tsc.class_id = ${classId}
    )
    order by t.last_name, t.first_name
  `;
}
var getContactDesk_createServerFn_handler = createServerRpc({
	id: "e03bcc76268352ea2cd7a04c200e563e529bf9a558b978094a37a5fb6922af5a",
	name: "getContactDesk",
	filename: "src/features/contacts/api.ts"
}, (opts) => getContactDesk.__executeServer(opts));
var getContactDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getContactDesk_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const who = await viewer(sql, context.userId);
	if (who.role !== "student") try {
		await dispatchDueReminders(sql);
	} catch {}
	if (who.role === "student") return {
		role: "student",
		teachers: [],
		evenings: [],
		rows: [],
		bookings: [],
		waiting: [],
		blocks: [],
		pauses: [],
		preview: false
	};
	const teachers = await sql`select id, first_name, last_name from teachers order by last_name, first_name`;
	const evenings = await sql`
      select id, title, occurs_on, starts_at, ends_at, slot_minutes, open, remind from contact_evenings order by occurs_on, starts_at
    `;
	const links = await sql`select evening_id, teacher_id from contact_teachers`;
	const bookings = await sql`
      select b.id, b.evening_id, b.teacher_id, b.student_id, b.starts_at, b.guardian_user_id, b.parent_name,
        t.first_name || ' ' || t.last_name as teacher,
        s.first_name || ' ' || s.last_name as child,
        coalesce(c.name, '') as class_name,
        coalesce((
          select string_agg(g.name, ' · ' order by g.slot)
          from guardians g
          where g.student_id = s.id and g.name <> ''
        ), '') as parents,
        e.occurs_on
      from contact_bookings b
      join teachers t on t.id = b.teacher_id
      join students s on s.id = b.student_id
      left join school_classes c on c.id = s.class_id
      join contact_evenings e on e.id = b.evening_id
      order by e.occurs_on, c.name, b.starts_at
    `;
	const blocks = await sql`
      select b.id, b.evening_id, b.teacher_id, b.starts_at, b.ends_at,
        t.first_name || ' ' || t.last_name as teacher
      from contact_blocks b
      join teachers t on t.id = b.teacher_id
      order by b.starts_at
    `;
	const pauses = await sql`
      select r.id, r.evening_id, r.teacher_id, r.starts_at, r.ends_at, r.status,
        t.first_name || ' ' || t.last_name as teacher
      from contact_pause_requests r
      join teachers t on t.id = r.teacher_id
      order by r.starts_at
    `;
	const stamp = (value) => value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
	const visible = bookings.filter((row) => {
		if (who.role === "admin") return true;
		if (who.role === "teacher") return row.teacher_id === who.teacherId;
		if (who.role === "parent") return row.guardian_user_id === context.userId;
		return false;
	});
	const rows = [];
	if (who.role === "parent") for (const evening of evenings) {
		if (!evening.open) continue;
		const times = grid(evening.starts_at, evening.ends_at, Number(evening.slot_minutes) || 15);
		const staff = new Set(links.filter((link) => link.evening_id === evening.id).map((link) => link.teacher_id));
		for (const child of who.kids) {
			if (!child.class_id) continue;
			const classTeachersRows = await classTeachers(sql, child.class_id);
			for (const teacher of classTeachersRows) {
				if (!staff.has(teacher.id)) continue;
				rows.push({
					eveningId: evening.id,
					childId: child.id,
					childName: child.name,
					teacherId: teacher.id,
					teacherName: `${teacher.first_name} ${teacher.last_name}`,
					times: times.map((at) => {
						const hit = bookings.find((item) => item.evening_id === evening.id && item.teacher_id === teacher.id && item.starts_at === at);
						if (hit) return {
							at,
							state: hit.guardian_user_id === context.userId && hit.student_id === child.id ? "mine" : "taken"
						};
						if (covered(blocks, evening.id, teacher.id, at)) return {
							at,
							state: "closed"
						};
						return {
							at,
							state: "free"
						};
					})
				});
			}
		}
	}
	const eveningRows = who.role === "teacher" ? evenings.filter((row) => links.some((link) => link.evening_id === row.id && link.teacher_id === who.teacherId)) : evenings;
	const waiting = who.role === "admin" ? await sql`
          select ct.evening_id, c.name as class_name, count(distinct s.id)::int as waiting
          from contact_teachers ct
          join students s on s.class_id is not null
          join school_classes c on c.id = s.class_id and c.closed_on = ''
          where not exists (
            select 1 from contact_bookings b
            where b.evening_id = ct.evening_id and b.student_id = s.id
          )
          and (
            exists (
              select 1 from schedule_slots sl
              where sl.teacher_id = ct.teacher_id and sl.class_id = s.class_id
            )
            or exists (
              select 1 from teacher_subjects ts
              join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
              where ts.teacher_id = ct.teacher_id and tsc.class_id = s.class_id
            )
          )
          group by ct.evening_id, c.name
          order by c.name
        ` : [];
	return {
		role: who.role,
		teachers: teachers.map((row) => ({
			id: row.id,
			name: `${row.first_name} ${row.last_name}`
		})),
		evenings: eveningRows.map((row) => ({
			id: row.id,
			title: row.title,
			occursOn: stamp(row.occurs_on),
			startsAt: row.starts_at,
			endsAt: row.ends_at,
			minutes: Number(row.slot_minutes) || 15,
			open: row.open,
			remind: Boolean(row.remind),
			teacherIds: links.filter((link) => link.evening_id === row.id).map((link) => link.teacher_id)
		})),
		rows,
		bookings: visible.map((row) => ({
			id: row.id,
			eveningId: row.evening_id,
			when: stamp(row.occurs_on),
			time: row.starts_at,
			teacher: row.teacher,
			child: row.child,
			className: row.class_name,
			parents: row.parent_name || row.parents,
			parentName: row.parent_name,
			canCancel: who.role === "admin" || row.guardian_user_id === context.userId || who.role === "teacher" && row.teacher_id === who.teacherId
		})),
		waiting: waiting.map((row) => ({
			eveningId: row.evening_id,
			className: row.class_name,
			count: Number(row.waiting)
		})),
		blocks: blocks.filter((row) => who.role === "admin" || who.role === "teacher" && row.teacher_id === who.teacherId).map((row) => ({
			id: row.id,
			eveningId: row.evening_id,
			teacherId: row.teacher_id,
			teacher: row.teacher,
			startsAt: row.starts_at,
			endsAt: row.ends_at
		})),
		pauses: pauses.filter((row) => {
			if (who.role === "admin") return row.status !== "declined";
			if (who.role === "teacher") return row.teacher_id === who.teacherId;
			return false;
		}).map((row) => ({
			id: row.id,
			eveningId: row.evening_id,
			teacherId: row.teacher_id,
			teacher: row.teacher,
			startsAt: row.starts_at,
			endsAt: row.ends_at,
			status: pauseStatus(row.status)
		})),
		preview: who.preview
	};
});
var saveEvening_createServerFn_handler = createServerRpc({
	id: "430174958793bb7d7eee36995f67fe768ec7a9df0a4685917be20c4d81c20351",
	name: "saveEvening",
	filename: "src/features/contacts/api.ts"
}, (opts) => saveEvening.__executeServer(opts));
var saveEvening = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 80);
	const occursOn = day(input.occursOn);
	const startsAt = clock(input.startsAt);
	const endsAt = clock(input.endsAt);
	const minutes = input.minutes === 10 ? 10 : 15;
	if (title.length < 2 || !occursOn || !startsAt || !endsAt || minutesOf(endsAt) <= minutesOf(startsAt)) throw new Error("Datum en uren kloppen niet.");
	if (grid(startsAt, endsAt, minutes).length === 0) throw new Error("In dat uur past geen gesprek.");
	return {
		title,
		occursOn,
		startsAt,
		endsAt,
		minutes
	};
}).handler(saveEvening_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const id = crypto.randomUUID();
	await sql`
      insert into contact_evenings (id, title, occurs_on, starts_at, ends_at, slot_minutes, open)
      values (${id}, ${data.title}, ${data.occursOn}, ${data.startsAt}, ${data.endsAt}, ${data.minutes}, false)
    `;
	const roster = await sql`
      insert into contact_teachers (evening_id, teacher_id)
      select ${id}, t.id from teachers t
      where exists (select 1 from schedule_slots s where s.teacher_id = t.id)
      on conflict do nothing
      returning teacher_id
    `;
	if (roster.length > 0) return {
		teachers: roster.length,
		fromRoster: true
	};
	const everyone = await sql`
      insert into contact_teachers (evening_id, teacher_id)
      select ${id}, id from teachers
      on conflict do nothing
      returning teacher_id
    `;
	if (everyone.length === 0) throw new Error("Er zijn nog geen leerkrachten.");
	return {
		teachers: everyone.length,
		fromRoster: false
	};
});
var setEveningOpen_createServerFn_handler = createServerRpc({
	id: "bb38818c3512d74423b8f283a352c170097795f5621c02791681cc291656562c",
	name: "setEveningOpen",
	filename: "src/features/contacts/api.ts"
}, (opts) => setEveningOpen.__executeServer(opts));
var setEveningOpen = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: plain(input.id, 80),
	open: Boolean(input.open)
})).handler(setEveningOpen_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	await sql`update contact_evenings set open = ${data.open} where id = ${data.id}`;
	if (!data.open) return {
		sent: 0,
		queued: 0,
		skipped: 0,
		note: "Gesloten voor nieuwe afspraken. Bestaande uren blijven staan."
	};
	const result = await sendContactLetters(sql, data.id, "open");
	return {
		...result,
		note: mailNote(result, "open")
	};
});
var closeBlock_createServerFn_handler = createServerRpc({
	id: "888db34203ecb5af4f98975cf8222187640632ff17fbc3817e00e9fcbcc99435",
	name: "closeBlock",
	filename: "src/features/contacts/api.ts"
}, (opts) => closeBlock.__executeServer(opts));
var closeBlock = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const startsAt = clock(input.startsAt);
	const endsAt = clock(input.endsAt);
	if (!startsAt || !endsAt || minutesOf(endsAt) <= minutesOf(startsAt)) throw new Error("Dat blok klopt niet.");
	return {
		eveningId: plain(input.eveningId, 80),
		teacherId: plain(input.teacherId, 80),
		startsAt,
		endsAt
	};
}).handler(closeBlock_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const teacherId = data.teacherId;
	if (!teacherId) throw new Error("Kies een leerkracht.");
	if (!(await sql`
      select teacher_id from contact_teachers where evening_id = ${data.eveningId} and teacher_id = ${teacherId} limit 1
    `)[0]) throw new Error("Die leerkracht staat niet open op deze avond.");
	const evening = await sql`select starts_at, ends_at from contact_evenings where id = ${data.eveningId} limit 1`;
	if (!evening[0] || minutesOf(data.startsAt) < minutesOf(evening[0].starts_at) || minutesOf(data.endsAt) > minutesOf(evening[0].ends_at)) throw new Error("De pauze moet binnen de avond vallen.");
	await sql`
      insert into contact_blocks (id, evening_id, teacher_id, starts_at, ends_at)
      values (${crypto.randomUUID()}, ${data.eveningId}, ${teacherId}, ${data.startsAt}, ${data.endsAt})
    `;
});
var openBlock_createServerFn_handler = createServerRpc({
	id: "a66b5e612929a697724268628ab8916fbfd134965f51e79b8b438bedf0132b23",
	name: "openBlock",
	filename: "src/features/contacts/api.ts"
}, (opts) => openBlock.__executeServer(opts));
var openBlock = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(openBlock_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	await (await requireAdmin(context.userId))`delete from contact_blocks where id = ${data}`;
});
var bookContact_createServerFn_handler = createServerRpc({
	id: "d66259f02dabcc9767c498910e09289b9b3e5f042765ed357aa5b6fb276ee6a7",
	name: "bookContact",
	filename: "src/features/contacts/api.ts"
}, (opts) => bookContact.__executeServer(opts));
var bookContact = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const parentName = plain(input.parentName, 80);
	if (parentName.length < 2) throw new Error("Vul je naam in.");
	return {
		eveningId: plain(input.eveningId, 80),
		teacherId: plain(input.teacherId, 80),
		studentId: plain(input.studentId, 80),
		startsAt: clock(input.startsAt),
		parentName
	};
}).handler(bookContact_createServerFn_handler, async ({ context, data }) => {
	if (!data.startsAt) throw new Error("Kies een uur.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const who = await viewer(sql, context.userId);
	if (who.preview) throw new Error("Je bekijkt een voorbeeld. Een echte afspraak leg je niet vanuit dit account.");
	if (who.role !== "parent" || !who.kids.some((child) => child.id === data.studentId)) throw new Error("Je boekt alleen voor je eigen kind.");
	const evening = (await sql`
      select e.starts_at, e.ends_at, e.slot_minutes, e.open, s.class_id
      from contact_evenings e
      join students s on s.id = ${data.studentId}
      where e.id = ${data.eveningId}
      limit 1
    `)[0];
	if (!evening?.open) throw new Error("Dit oudercontact is nog niet open voor ouders.");
	if (!evening.class_id) throw new Error("Deze leerling zit niet in een klas.");
	if (!grid(evening.starts_at, evening.ends_at, Number(evening.slot_minutes) || 15).includes(data.startsAt)) throw new Error("Dat uur bestaat niet.");
	if (!(await sql`
      select ct.teacher_id
      from contact_teachers ct
      where ct.evening_id = ${data.eveningId} and ct.teacher_id = ${data.teacherId}
        and (
          exists (
            select 1 from schedule_slots sl
            where sl.teacher_id = ct.teacher_id and sl.class_id = ${evening.class_id}
          )
          or exists (
            select 1 from teacher_subjects ts
            join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
            where ts.teacher_id = ct.teacher_id and tsc.class_id = ${evening.class_id}
          )
        )
      limit 1
    `)[0]) throw new Error("Die leerkracht geeft geen les aan deze klas.");
	if ((await sql`
      select id from contact_blocks
      where evening_id = ${data.eveningId} and teacher_id = ${data.teacherId}
        and starts_at <= ${data.startsAt} and ends_at > ${data.startsAt}
      limit 1
    `)[0]) throw new Error("Dat blok is dicht.");
	if ((await sql`
      select id from contact_bookings
      where evening_id = ${data.eveningId} and guardian_user_id = ${context.userId} and starts_at = ${data.startsAt}
      limit 1
    `)[0]) throw new Error("Op dat uur heb je al een andere leerkracht.");
	try {
		await sql`
        insert into contact_bookings (id, evening_id, teacher_id, student_id, starts_at, guardian_user_id, parent_name)
        values (${crypto.randomUUID()}, ${data.eveningId}, ${data.teacherId}, ${data.studentId}, ${data.startsAt}, ${context.userId}, ${data.parentName})
      `;
	} catch {
		throw new Error("Dat uur is intussen bezet, of je hebt deze leerkracht al geboekt.");
	}
});
var cancelContact_createServerFn_handler = createServerRpc({
	id: "99c5639dbdf3868eeba4e16ee3bd6988c117eafc4c043bd7590cb10445f8e90b",
	name: "cancelContact",
	filename: "src/features/contacts/api.ts"
}, (opts) => cancelContact.__executeServer(opts));
var cancelContact = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(cancelContact_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const who = await viewer(sql, context.userId);
	const row = (await sql`select guardian_user_id, teacher_id from contact_bookings where id = ${data} limit 1`)[0];
	if (!row) return;
	if (!(who.role === "admin" || row.guardian_user_id === context.userId || who.role === "teacher" && row.teacher_id === who.teacherId)) throw new Error("Je mag deze afspraak niet schrappen.");
	await sql`delete from contact_bookings where id = ${data}`;
});
var askPause_createServerFn_handler = createServerRpc({
	id: "1b27cf7ad340ead079575b1c6877b5f002cb8c82fb74a50c360e8396675ba0d4",
	name: "askPause",
	filename: "src/features/contacts/api.ts"
}, (opts) => askPause.__executeServer(opts));
var askPause = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const startsAt = clock(input.startsAt);
	const endsAt = clock(input.endsAt);
	if (!startsAt || !endsAt || minutesOf(endsAt) <= minutesOf(startsAt)) throw new Error("Dat blok klopt niet.");
	return {
		eveningId: plain(input.eveningId, 80),
		startsAt,
		endsAt
	};
}).handler(askPause_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const who = await viewer(sql, context.userId);
	if (who.role !== "teacher" || !who.teacherId) throw new Error("Alleen een leerkracht vraagt een pauze.");
	if (!(await sql`
      select teacher_id from contact_teachers where evening_id = ${data.eveningId} and teacher_id = ${who.teacherId} limit 1
    `)[0]) throw new Error("Je staat niet op deze avond.");
	const evening = await sql`select starts_at, ends_at from contact_evenings where id = ${data.eveningId} limit 1`;
	if (!evening[0] || minutesOf(data.startsAt) < minutesOf(evening[0].starts_at) || minutesOf(data.endsAt) > minutesOf(evening[0].ends_at)) throw new Error("De pauze moet binnen de avond vallen.");
	if ((await sql`
      select id from contact_pause_requests
      where evening_id = ${data.eveningId} and teacher_id = ${who.teacherId} and status in ('open', 'planned')
        and starts_at < ${data.endsAt} and ends_at > ${data.startsAt}
      limit 1
    `)[0]) throw new Error("Voor dat uur heb je al een pauze gevraagd.");
	await sql`
      insert into contact_pause_requests (id, evening_id, teacher_id, starts_at, ends_at, status)
      values (${crypto.randomUUID()}, ${data.eveningId}, ${who.teacherId}, ${data.startsAt}, ${data.endsAt}, 'open')
    `;
});
var withdrawPause_createServerFn_handler = createServerRpc({
	id: "9fc34dae32412ae7ed5c33bdfad13892b046a3ced02eb738a236041ca370aea0",
	name: "withdrawPause",
	filename: "src/features/contacts/api.ts"
}, (opts) => withdrawPause.__executeServer(opts));
var withdrawPause = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(withdrawPause_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const who = await viewer(sql, context.userId);
	if (who.role !== "teacher") throw new Error("Alleen een leerkracht trekt een vraag in.");
	await sql`delete from contact_pause_requests where id = ${data} and teacher_id = ${who.teacherId} and status = 'open'`;
});
var planPause_createServerFn_handler = createServerRpc({
	id: "57e41738937e7fc780665230cce25126e0ebe3973a87ce4eec4ea1f5c63d89da",
	name: "planPause",
	filename: "src/features/contacts/api.ts"
}, (opts) => planPause.__executeServer(opts));
var planPause = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(planPause_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const request = (await sql`
      select evening_id, teacher_id, starts_at, ends_at from contact_pause_requests where id = ${data} and status = 'open' limit 1
    `)[0];
	if (!request) throw new Error("Die vraag is er niet meer.");
	await sql`
      insert into contact_blocks (id, evening_id, teacher_id, starts_at, ends_at)
      values (${crypto.randomUUID()}, ${request.evening_id}, ${request.teacher_id}, ${request.starts_at}, ${request.ends_at})
    `;
	await sql`update contact_pause_requests set status = 'planned' where id = ${data}`;
});
var declinePause_createServerFn_handler = createServerRpc({
	id: "8583f20728689d226ccf09e2f32508a93340d2bd9f7610b47270f3bfe5162493",
	name: "declinePause",
	filename: "src/features/contacts/api.ts"
}, (opts) => declinePause.__executeServer(opts));
var declinePause = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(declinePause_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	await (await requireAdmin(context.userId))`update contact_pause_requests set status = 'declined' where id = ${data} and status = 'open'`;
});
function mailNote(result, kind) {
	if (result.sent === 0 && result.queued === 0 && result.skipped === 0) return kind === "remind" ? "Iedereen die een mailadres heeft, heeft al een uur of kreeg al een herinnering." : "Geen ouders met een mailadres voor deze klassen.";
	return [
		result.sent ? `${result.sent} mail${result.sent === 1 ? "" : "s"} vertrokken` : "",
		result.queued ? `${result.queued} niet vertrokken, de mailserver ontbreekt of weigerde` : "",
		result.skipped ? `${result.skipped} kregen die mail al` : ""
	].filter(Boolean).join(". ") + ".";
}
async function parentSeats(sql, eveningId) {
	return (await sql`
    select
      coalesce(nullif(lower(trim(g.email)), ''), lower(trim(u.email))) as email,
      g.name,
      s.id as student_id,
      s.first_name || ' ' || s.last_name as child,
      c.name as class_name,
      exists (
        select 1 from contact_bookings b
        where b.evening_id = ${eveningId} and b.student_id = s.id
      ) as booked
    from guardians g
    join students s on s.id = g.student_id
    join school_classes c on c.id = s.class_id
    left join "user" u on u.id = g.user_id
    where c.closed_on = ''
      and exists (
        select 1 from contact_teachers ct
        where ct.evening_id = ${eveningId}
          and (
            exists (
              select 1 from schedule_slots sl
              where sl.teacher_id = ct.teacher_id and sl.class_id = s.class_id
            )
            or exists (
              select 1 from teacher_subjects ts
              join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
              where ts.teacher_id = ct.teacher_id and tsc.class_id = s.class_id
            )
          )
      )
  `).map((row) => ({
		email: row.email ?? "",
		name: row.name,
		child: row.child,
		className: row.class_name,
		studentId: row.student_id,
		booked: Boolean(row.booked)
	}));
}
async function sendContactLetters(sql, eveningId, kind) {
	const evening = (await sql`
    select title, occurs_on, starts_at, ends_at, open from contact_evenings where id = ${eveningId} limit 1
  `)[0];
	if (!evening) throw new Error("Die avond bestaat niet.");
	if (!evening.open) throw new Error("Zet de avond eerst open voor ouders.");
	const letters = parentLetters(await parentSeats(sql, eveningId));
	const wanted = kind === "remind" ? letters.filter((letter) => letter.waiting.length > 0) : letters;
	const seenRows = await sql`select email from contact_notices where evening_id = ${eveningId} and kind = ${kind}`;
	const seen = new Set(seenRows.map((row) => row.email));
	const pending = wanted.filter((letter) => !seen.has(letter.email)).slice(0, 200);
	const when = evening.occurs_on instanceof Date ? evening.occurs_on.toISOString().slice(0, 10) : String(evening.occurs_on).slice(0, 10);
	const link = `${publicOrigin()}/oudercontact`;
	let sent = 0;
	let queued = 0;
	for (const letter of pending) {
		const copy = contactMail(kind, letter, {
			title: evening.title,
			occursOn: when,
			startsAt: evening.starts_at,
			endsAt: evening.ends_at
		}, link);
		if ((await sendSchoolMail(sql, letter.email, copy)).status === "sent") {
			await sql`
        insert into contact_notices (evening_id, email, kind)
        values (${eveningId}, ${letter.email}, ${kind})
        on conflict do nothing
      `;
			sent += 1;
		} else queued += 1;
	}
	return {
		sent,
		queued,
		skipped: wanted.length - pending.length
	};
}
async function dispatchDueReminders(sql) {
	const today = brusselsToday();
	const due = await sql`
    update contact_evenings
    set reminded_on = ${today}
    where remind = true and open = true and reminded_on = '' and occurs_on = ${dayAfter(today)}::date
    returning id
  `;
	for (const row of due) for (let guard = 0; guard < 20; guard += 1) {
		const result = await sendContactLetters(sql, row.id, "remind");
		if (result.sent === 0 || result.queued > 0) break;
	}
}
var removeEvening_createServerFn_handler = createServerRpc({
	id: "e85b259b301ff542612b74f22aa0efd8da6216cc79fd4f5226e099672117edd1",
	name: "removeEvening",
	filename: "src/features/contacts/api.ts"
}, (opts) => removeEvening.__executeServer(opts));
var removeEvening = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(removeEvening_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	const row = (await sql`select occurs_on from contact_evenings where id = ${data} limit 1`)[0];
	if (!row) return;
	if (!isPastDay(row.occurs_on instanceof Date ? row.occurs_on.toISOString().slice(0, 10) : String(row.occurs_on).slice(0, 10), brusselsToday())) throw new Error("Alleen een oudercontact dat voorbij is, kun je wissen.");
	await sql`delete from contact_evenings where id = ${data}`;
});
var setEveningRemind_createServerFn_handler = createServerRpc({
	id: "eb1e6a6ff9884490b5880741906e3588cbebf0bde06effcbf951d845b0d51adf",
	name: "setEveningRemind",
	filename: "src/features/contacts/api.ts"
}, (opts) => setEveningRemind.__executeServer(opts));
var setEveningRemind = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: plain(input.id, 80),
	remind: Boolean(input.remind)
})).handler(setEveningRemind_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	await (await requireAdmin(context.userId))`update contact_evenings set remind = ${data.remind} where id = ${data.id}`;
});
var mailEvening_createServerFn_handler = createServerRpc({
	id: "2c32044e938d2abbfd603de4b98305eba2f53e1867d459a55788f02fb45dbd35",
	name: "mailEvening",
	filename: "src/features/contacts/api.ts"
}, (opts) => mailEvening.__executeServer(opts));
var mailEvening = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (input.kind !== "open" && input.kind !== "remind") throw new Error("Die mail bestaat niet.");
	return {
		id: plain(input.id, 80),
		kind: input.kind
	};
}).handler(mailEvening_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const result = await sendContactLetters(await requireAdmin(context.userId), data.id, data.kind);
	return {
		...result,
		note: mailNote(result, data.kind)
	};
});
//#endregion
export { askPause_createServerFn_handler, bookContact_createServerFn_handler, cancelContact_createServerFn_handler, closeBlock_createServerFn_handler, declinePause_createServerFn_handler, getContactDesk_createServerFn_handler, mailEvening_createServerFn_handler, openBlock_createServerFn_handler, planPause_createServerFn_handler, removeEvening_createServerFn_handler, saveEvening_createServerFn_handler, setEveningOpen_createServerFn_handler, setEveningRemind_createServerFn_handler, withdrawPause_createServerFn_handler };

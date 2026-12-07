import { n as publicOrigin, r as sendSchoolMail } from "./password-server-s-_pU_Fy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/notify-C56q86rR.js
function clockMinutes(value) {
	const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
	if (!match) return null;
	return Number(match[1]) * 60 + Number(match[2]);
}
function brusselsMinutes(date) {
	const parts = new Intl.DateTimeFormat("en-GB", {
		timeZone: "Europe/Brussels",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23"
	}).formatToParts(date);
	const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
	const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
	return hour * 60 + minute;
}
function inQuiet(now, from, until) {
	const start = clockMinutes(from);
	const end = clockMinutes(until);
	if (start === null || end === null || start === end) return false;
	if (start < end) return now >= start && now < end;
	return now >= start || now < end;
}
function quietWindow(row, school) {
	if (clockMinutes(row.quiet_from) !== null && clockMinutes(row.quiet_until) !== null && row.quiet_from !== row.quiet_until) return {
		from: row.quiet_from,
		until: row.quiet_until
	};
	return {
		from: school.quietFrom,
		until: school.quietUntil
	};
}
function nextOpen(now, from, until) {
	for (let step = 1; step <= 1440; step += 1) {
		const next = new Date(now.getTime() + step * 6e4);
		if (!inQuiet(brusselsMinutes(next), from, until)) return next;
	}
	return new Date(now.getTime() + 288e5);
}
function escapeHtml(value) {
	return value.replace(/[&<>"]/g, (char) => {
		if (char === "&") return "&amp;";
		if (char === "<") return "&lt;";
		if (char === ">") return "&gt;";
		return "&quot;";
	});
}
function button(href, label) {
	return `<p><a href="${escapeHtml(href)}" style="display:inline-block;background:#327E9E;color:#ffffff;padding:12px 18px;border-radius:12px;text-decoration:none;font-weight:600">${escapeHtml(label)}</a></p>`;
}
function optedIn(row, channel, school) {
	if (channel === "mail") return school.inbox && row.mail_on !== false;
	if (channel === "grades") return school.grades && row.grade_on !== false;
	if (row.planner_on === false) return false;
	if (channel === "task") return school.tasks && row.task_on !== false;
	if (channel === "test") return school.tests && row.test_on !== false;
	return school.pupil && row.pupil_on !== false;
}
async function schoolMail(sql) {
	const row = (await sql`
    select mail_inbox, mail_tasks, mail_tests, mail_pupil, mail_grades, quiet_from, quiet_until
    from school_flags where id = 'school' limit 1
  `)[0];
	return {
		inbox: row?.mail_inbox !== false,
		tasks: row?.mail_tasks !== false,
		tests: row?.mail_tests !== false,
		pupil: row?.mail_pupil !== false,
		grades: row?.mail_grades !== false,
		quietFrom: row ? row.quiet_from : "21:00",
		quietUntil: row ? row.quiet_until : "07:00"
	};
}
async function flushQuietMail(sql) {
	const due = await sql`
    select id, email, subject, body, html from mail_later where send_after <= now() order by send_after limit 30
  `;
	for (const row of due) {
		await sendSchoolMail(sql, row.email, {
			subject: row.subject,
			text: row.body,
			html: row.html
		});
		await sql`delete from mail_later where id = ${row.id}`;
	}
}
async function deliver(sql, actorId, channel, rows, copy) {
	await flushQuietMail(sql).catch(() => void 0);
	const school = await schoolMail(sql);
	const mine = (await sql`select email from "user" where id = ${actorId} limit 1`)[0]?.email?.trim().toLowerCase() ?? "";
	const seen = /* @__PURE__ */ new Set();
	const now = /* @__PURE__ */ new Date();
	for (const row of rows) {
		if (!optedIn(row, channel, school)) continue;
		if (row.user_id && row.user_id === actorId) continue;
		const email = row.email?.trim().toLowerCase() ?? "";
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email === mine || seen.has(email)) continue;
		seen.add(email);
		const quiet = quietWindow(row, school);
		if (inQuiet(brusselsMinutes(now), quiet.from, quiet.until)) {
			await sql`
        insert into mail_later (id, email, subject, body, html, send_after)
        values (${crypto.randomUUID()}, ${email}, ${copy.subject}, ${copy.text}, ${copy.html}, ${nextOpen(now, quiet.from, quiet.until).toISOString()})
      `;
			continue;
		}
		await sendSchoolMail(sql, email, copy);
	}
}
async function peopleByKind(sql, kind, ids) {
	if (ids.length === 0) return [];
	if (kind === "student") return sql`
      select s.email, s.user_id,
        coalesce(u.notify_mail, s.notify_mail, true) as mail_on,
        coalesce(u.notify_planner, s.notify_planner, true) as planner_on,
        coalesce(u.notify_grades, s.notify_grades, true) as grade_on,
        coalesce(u.notify_tasks, true) as task_on,
        coalesce(u.notify_tests, true) as test_on,
        coalesce(u.notify_pupil, true) as pupil_on,
        coalesce(u.quiet_from, '') as quiet_from,
        coalesce(u.quiet_until, '') as quiet_until
      from students s
      left join user_settings u on u.user_id = s.user_id
      where s.id = any(${ids}::text[])
    `;
	return sql`
    select t.email, t.user_id,
      coalesce(u.notify_mail, t.notify_mail, true) as mail_on,
      coalesce(u.notify_planner, t.notify_planner, true) as planner_on,
      coalesce(u.notify_grades, t.notify_grades, true) as grade_on,
      coalesce(u.notify_tasks, true) as task_on,
      coalesce(u.notify_tests, true) as test_on,
      coalesce(u.notify_pupil, true) as pupil_on,
      coalesce(u.quiet_from, '') as quiet_from,
      coalesce(u.quiet_until, '') as quiet_until
    from teachers t
    left join user_settings u on u.user_id = t.user_id
    where t.id = any(${ids}::text[])
  `;
}
async function parentsById(sql, ids) {
	if (ids.length === 0) return [];
	return sql`
    select g.email, g.user_id, g.student_id,
      coalesce(u.notify_mail, true) as mail_on,
      coalesce(u.notify_planner, true) as planner_on,
      coalesce(u.notify_grades, true) as grade_on,
      coalesce(u.notify_tasks, true) as task_on,
      coalesce(u.notify_tests, true) as test_on,
      coalesce(u.notify_pupil, true) as pupil_on,
      coalesce(u.quiet_from, '') as quiet_from,
      coalesce(u.quiet_until, '') as quiet_until
    from guardians g
    left join user_settings u on u.user_id = g.user_id
    where g.id = any(${ids}::text[])
  `;
}
async function notifyInbox(sql, actorId, sender, subject, people) {
	if (people.length === 0) return;
	const students = people.filter((person) => person.kind === "student").map((person) => person.id);
	const teachers = people.filter((person) => person.kind === "teacher").map((person) => person.id);
	const parents = people.filter((person) => person.kind === "parent").map((person) => person.id);
	const rows = [
		...await peopleByKind(sql, "student", students),
		...await peopleByKind(sql, "teacher", teachers),
		...await parentsById(sql, parents)
	];
	const title = subject.trim() || "(geen onderwerp)";
	const link = `${publicOrigin()}/berichten`;
	const who = sender.trim() || "de school";
	await deliver(sql, actorId, "mail", rows, {
		subject: `Nieuw bericht van ${who}`.slice(0, 180),
		text: `Nieuw bericht van ${who}.\n\n${title}\n\nOpen je postvak:\n${link}\n\nInstituut Heilig Hart`,
		html: `<p>Nieuw bericht van ${escapeHtml(who)}.</p><p><strong>${escapeHtml(title)}</strong></p>${button(link, "Open je postvak")}<p>Instituut Heilig Hart</p>`
	});
}
function shownDate(iso) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
	return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
}
async function notifyAgenda(sql, input) {
	const className = (await sql`select name from school_classes where id = ${input.classId} limit 1`)[0]?.name ?? "de klas";
	const students = await sql`
    select s.email, s.user_id,
      coalesce(u.notify_mail, s.notify_mail, true) as mail_on,
      coalesce(u.notify_planner, s.notify_planner, true) as planner_on,
      coalesce(u.notify_grades, s.notify_grades, true) as grade_on,
      coalesce(u.notify_tasks, true) as task_on,
      coalesce(u.notify_tests, true) as test_on,
      coalesce(u.notify_pupil, true) as pupil_on,
      coalesce(u.quiet_from, '') as quiet_from,
      coalesce(u.quiet_until, '') as quiet_until
    from students s
    left join user_settings u on u.user_id = s.user_id
    where s.class_id = ${input.classId}
  `;
	const guardians = await sql`
    select g.email, g.user_id,
      coalesce(u.notify_mail, true) as mail_on,
      coalesce(u.notify_planner, true) as planner_on,
      coalesce(u.notify_grades, true) as grade_on,
      coalesce(u.notify_tasks, true) as task_on,
      coalesce(u.notify_tests, true) as test_on,
      coalesce(u.notify_pupil, true) as pupil_on,
      coalesce(u.quiet_from, '') as quiet_from,
      coalesce(u.quiet_until, '') as quiet_until
    from guardians g
    join students s on s.id = g.student_id
    left join user_settings u on u.user_id = g.user_id
    where s.class_id = ${input.classId} and trim(g.email) <> ''
  `;
	const what = input.kind === "test" ? "toets" : "taak";
	const line = `${className} · ${input.subjectLabel} · ${shownDate(input.date)}`;
	const link = `${publicOrigin()}/planner`;
	await deliver(sql, input.actorId, input.kind === "test" ? "test" : "task", [...students, ...guardians], {
		subject: `Nieuwe ${what}: ${input.title}`.slice(0, 180),
		text: `Er staat een nieuwe ${what} in de agenda.\n\n${input.title}\n${line}\n\nOpen de agenda:\n${link}\n\nInstituut Heilig Hart`,
		html: `<p>Er staat een nieuwe ${what} in de agenda.</p><p><strong>${escapeHtml(input.title)}</strong><br>${escapeHtml(line)}</p>${button(link, "Open de agenda")}<p>Instituut Heilig Hart</p>`
	});
}
async function notifyGrades(sql, actorId, notes) {
	if (notes.length === 0) return;
	const ids = [...new Set(notes.map((note) => note.studentId).filter((id) => id.length > 0))];
	if (ids.length === 0) return;
	const students = await sql`
    select s.id, s.email, s.user_id,
      coalesce(u.notify_mail, s.notify_mail, true) as mail_on,
      coalesce(u.notify_planner, s.notify_planner, true) as planner_on,
      coalesce(u.notify_grades, s.notify_grades, true) as grade_on,
      coalesce(u.notify_tasks, true) as task_on,
      coalesce(u.notify_tests, true) as test_on,
      coalesce(u.notify_pupil, true) as pupil_on,
      coalesce(u.quiet_from, '') as quiet_from,
      coalesce(u.quiet_until, '') as quiet_until
    from students s
    left join user_settings u on u.user_id = s.user_id
    where s.id = any(${ids}::text[])
  `;
	const guardians = await sql`
    select g.student_id, g.email, g.user_id,
      coalesce(u.notify_mail, true) as mail_on,
      coalesce(u.notify_planner, true) as planner_on,
      coalesce(u.notify_grades, true) as grade_on,
      coalesce(u.notify_tasks, true) as task_on,
      coalesce(u.notify_tests, true) as test_on,
      coalesce(u.notify_pupil, true) as pupil_on,
      coalesce(u.quiet_from, '') as quiet_from,
      coalesce(u.quiet_until, '') as quiet_until
    from guardians g
    left join user_settings u on u.user_id = g.user_id
    where g.student_id = any(${ids}::text[]) and trim(g.email) <> ''
  `;
	const link = `${publicOrigin()}/punten`;
	const codes = /* @__PURE__ */ new Set([
		"WA",
		"OA",
		"VRIJ",
		"NA",
		"V",
		"G",
		"ONV"
	]);
	for (const note of notes) {
		const shown = note.max && !codes.has(note.label) ? `${note.label}/${note.max}` : note.label;
		await deliver(sql, actorId, "grades", [...students.filter((row) => row.id === note.studentId), ...guardians.filter((row) => row.student_id === note.studentId)], {
			subject: `Nieuw punt: ${note.subjectName}`.slice(0, 180),
			text: `${note.child} heeft een punt voor ${note.subjectName}.\n\n${note.title}: ${shown}\n\nOpen de punten:\n${link}\n\nInstituut Heilig Hart`,
			html: `<p>${escapeHtml(note.child)} heeft een punt voor ${escapeHtml(note.subjectName)}.</p><p><strong>${escapeHtml(note.title)}: ${escapeHtml(shown)}</strong></p>${button(link, "Open de punten")}<p>Instituut Heilig Hart</p>`
		});
	}
}
async function notifyPupilNote(sql, input) {
	const ids = [...new Set(input.studentIds.filter((id) => id.length > 0))];
	if (ids.length === 0) return;
	const students = await peopleByKind(sql, "student", ids);
	const guardians = await sql`
    select g.email, g.user_id,
      coalesce(u.notify_mail, true) as mail_on,
      coalesce(u.notify_planner, true) as planner_on,
      coalesce(u.notify_grades, true) as grade_on,
      coalesce(u.notify_tasks, true) as task_on,
      coalesce(u.notify_tests, true) as test_on,
      coalesce(u.notify_pupil, true) as pupil_on,
      coalesce(u.quiet_from, '') as quiet_from,
      coalesce(u.quiet_until, '') as quiet_until
    from guardians g
    join students s on s.id = g.student_id
    left join user_settings u on u.user_id = g.user_id
    where s.id = any(${ids}::text[]) and trim(g.email) <> ''
  `;
	const link = `${publicOrigin()}/planner`;
	const line = shownDate(input.date);
	await deliver(sql, input.actorId, "pupil", [...students, ...guardians], {
		subject: `Agenda: ${input.title}`.slice(0, 180),
		text: `Er staat iets in de agenda, alleen voor deze leerling.\n\n${input.title}\n${input.note}\n${line}\n\nOpen de agenda:\n${link}\n\nInstituut Heilig Hart`,
		html: `<p>Er staat iets in de agenda, alleen voor deze leerling.</p><p><strong>${escapeHtml(input.title)}</strong><br>${escapeHtml(input.note)}<br>${escapeHtml(line)}</p>${button(link, "Open de agenda")}<p>Instituut Heilig Hart</p>`
	});
}
//#endregion
export { flushQuietMail, notifyAgenda, notifyGrades, notifyInbox, notifyPupilNote };

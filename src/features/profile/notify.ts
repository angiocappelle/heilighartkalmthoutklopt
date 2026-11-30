import type { Sql } from "@/lib/db";
import { publicOrigin, sendSchoolMail } from "@/features/profile/password-server";

type Channel = "mail" | "task" | "test" | "pupil" | "grades";

type PrefRow = {
  email: string;
  user_id: string | null;
  mail_on: boolean;
  planner_on: boolean;
  grade_on: boolean;
  task_on: boolean;
  test_on: boolean;
  pupil_on: boolean;
  quiet_from: string;
  quiet_until: string;
  id?: string;
  student_id?: string;
};

type SchoolMail = {
  inbox: boolean;
  tasks: boolean;
  tests: boolean;
  pupil: boolean;
  grades: boolean;
  quietFrom: string;
  quietUntil: string;
};


function clockMinutes(value: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function brusselsMinutes(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Brussels", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
  return hour * 60 + minute;
}

function inQuiet(now: number, from: string, until: string): boolean {
  const start = clockMinutes(from);
  const end = clockMinutes(until);
  if (start === null || end === null || start === end) return false;
  if (start < end) return now >= start && now < end;
  return now >= start || now < end;
}

function quietWindow(row: PrefRow, school: SchoolMail): { from: string; until: string } {
  if (clockMinutes(row.quiet_from) !== null && clockMinutes(row.quiet_until) !== null && row.quiet_from !== row.quiet_until) {
    return { from: row.quiet_from, until: row.quiet_until };
  }
  return { from: school.quietFrom, until: school.quietUntil };
}

function nextOpen(now: Date, from: string, until: string): Date {
  for (let step = 1; step <= 24 * 60; step += 1) {
    const next = new Date(now.getTime() + step * 60000);
    if (!inQuiet(brusselsMinutes(next), from, until)) return next;
  }
  return new Date(now.getTime() + 8 * 60 * 60000);
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"]/g, (char) => {
    if (char === "&") return "&" + "amp;";
    if (char === "<") return "&" + "lt;";
    if (char === ">") return "&" + "gt;";
    return "&" + "quot;";
  });
}

function button(href: string, label: string): string {
  const safeHref = escapeHtml(href);
  return `<p><a href="${safeHref}" style="display:inline-block;background:#327E9E;color:#ffffff;padding:12px 18px;border-radius:12px;text-decoration:none;font-weight:600">${escapeHtml(label)}</a></p>`;
}

function optedIn(row: PrefRow, channel: Channel, school: SchoolMail): boolean {
  if (channel === "mail") return school.inbox && row.mail_on !== false;
  if (channel === "grades") return school.grades && row.grade_on !== false;
  if (row.planner_on === false) return false;
  if (channel === "task") return school.tasks && row.task_on !== false;
  if (channel === "test") return school.tests && row.test_on !== false;
  return school.pupil && row.pupil_on !== false;
}

async function schoolMail(sql: Sql): Promise<SchoolMail> {
  const rows = await sql<{ mail_inbox: boolean; mail_tasks: boolean; mail_tests: boolean; mail_pupil: boolean; mail_grades: boolean; quiet_from: string; quiet_until: string }>`
    select mail_inbox, mail_tasks, mail_tests, mail_pupil, mail_grades, quiet_from, quiet_until
    from school_flags where id = 'school' limit 1
  `;
  const row = rows[0];
  return {
    inbox: row?.mail_inbox !== false,
    tasks: row?.mail_tasks !== false,
    tests: row?.mail_tests !== false,
    pupil: row?.mail_pupil !== false,
    grades: row?.mail_grades !== false,
    quietFrom: row ? row.quiet_from : "21:00",
    quietUntil: row ? row.quiet_until : "07:00",
  };
}

export async function flushQuietMail(sql: Sql) {
  const due = await sql<{ id: string; email: string; subject: string; body: string; html: string }>`
    select id, email, subject, body, html from mail_later where send_after <= now() order by send_after limit 30
  `;
  for (const row of due) {
    await sendSchoolMail(sql, row.email, { subject: row.subject, text: row.body, html: row.html });
    await sql`delete from mail_later where id = ${row.id}`;
  }
}

async function deliver(sql: Sql, actorId: string, channel: Channel, rows: PrefRow[], copy: { subject: string; text: string; html: string }) {
  await flushQuietMail(sql).catch(() => undefined);
  const school = await schoolMail(sql);
  const actor = await sql<{ email: string }>`select email from "user" where id = ${actorId} limit 1`;
  const mine = actor[0]?.email?.trim().toLowerCase() ?? "";
  const seen = new Set<string>();
  const now = new Date();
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

async function peopleByKind(sql: Sql, kind: "student" | "teacher", ids: string[]): Promise<PrefRow[]> {
  if (ids.length === 0) return [];
  if (kind === "student") {
    return sql<PrefRow>`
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
  }
  return sql<PrefRow>`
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

async function parentsById(sql: Sql, ids: string[]): Promise<PrefRow[]> {
  if (ids.length === 0) return [];
  return sql<PrefRow>`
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

export async function notifyInbox(
  sql: Sql,
  actorId: string,
  sender: string,
  subject: string,
  people: { kind: "student" | "teacher" | "parent"; id: string }[],
) {
  if (people.length === 0) return;
  const students = people.filter((person) => person.kind === "student").map((person) => person.id);
  const teachers = people.filter((person) => person.kind === "teacher").map((person) => person.id);
  const parents = people.filter((person) => person.kind === "parent").map((person) => person.id);
  const rows = [
    ...(await peopleByKind(sql, "student", students)),
    ...(await peopleByKind(sql, "teacher", teachers)),
    ...(await parentsById(sql, parents)),
  ];
  const title = subject.trim() || "(geen onderwerp)";
  const link = `${publicOrigin()}/berichten`;
  const who = sender.trim() || "de school";
  await deliver(sql, actorId, "mail", rows, {
    subject: `Nieuw bericht van ${who}`.slice(0, 180),
    text: `Nieuw bericht van ${who}.\n\n${title}\n\nOpen je postvak:\n${link}\n\nInstituut Heilig Hart`,
    html: `<p>Nieuw bericht van ${escapeHtml(who)}.</p><p><strong>${escapeHtml(title)}</strong></p>${button(link, "Open je postvak")}<p>Instituut Heilig Hart</p>`,
  });
}

function shownDate(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
}

export async function notifyAgenda(
  sql: Sql,
  input: { classId: string; actorId: string; kind: "task" | "test"; title: string; subjectLabel: string; date: string },
) {
  const classes = await sql<{ name: string }>`select name from school_classes where id = ${input.classId} limit 1`;
  const className = classes[0]?.name ?? "de klas";
  const students = await sql<PrefRow>`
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
  const guardians = await sql<PrefRow>`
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
    html: `<p>Er staat een nieuwe ${what} in de agenda.</p><p><strong>${escapeHtml(input.title)}</strong><br>${escapeHtml(line)}</p>${button(link, "Open de agenda")}<p>Instituut Heilig Hart</p>`,
  });
}

export type GradeNote = {
  studentId: string;
  child: string;
  label: string;
  title: string;
  subjectName: string;
  max: string;
};

export async function notifyGrades(sql: Sql, actorId: string, notes: GradeNote[]) {
  if (notes.length === 0) return;
  const ids = [...new Set(notes.map((note) => note.studentId).filter((id) => id.length > 0))];
  if (ids.length === 0) return;
  const students = await sql<PrefRow & { id: string }>`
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
  const guardians = await sql<PrefRow & { student_id: string }>`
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
  const codes = new Set(["WA", "OA", "VRIJ", "NA", "V", "G", "ONV"]);
  for (const note of notes) {
    const shown = note.max && !codes.has(note.label) ? `${note.label}/${note.max}` : note.label;
    const rows = [
      ...students.filter((row) => row.id === note.studentId),
      ...guardians.filter((row) => row.student_id === note.studentId),
    ];
    await deliver(sql, actorId, "grades", rows, {
      subject: `Nieuw punt: ${note.subjectName}`.slice(0, 180),
      text: `${note.child} heeft een punt voor ${note.subjectName}.\n\n${note.title}: ${shown}\n\nOpen de punten:\n${link}\n\nInstituut Heilig Hart`,
      html: `<p>${escapeHtml(note.child)} heeft een punt voor ${escapeHtml(note.subjectName)}.</p><p><strong>${escapeHtml(note.title)}: ${escapeHtml(shown)}</strong></p>${button(link, "Open de punten")}<p>Instituut Heilig Hart</p>`,
    });
  }
}

export async function notifyPupilNote(
  sql: Sql,
  input: { actorId: string; studentIds: string[]; title: string; note: string; date: string },
) {
  const ids = [...new Set(input.studentIds.filter((id) => id.length > 0))];
  if (ids.length === 0) return;
  const students = await peopleByKind(sql, "student", ids);
  const guardians = await sql<PrefRow>`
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
    html: `<p>Er staat iets in de agenda, alleen voor deze leerling.</p><p><strong>${escapeHtml(input.title)}</strong><br>${escapeHtml(input.note)}<br>${escapeHtml(line)}</p>${button(link, "Open de agenda")}<p>Instituut Heilig Hart</p>`,
  });
}

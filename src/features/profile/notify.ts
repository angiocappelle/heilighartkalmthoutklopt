import type { Sql } from "@/lib/db";
import { publicOrigin, sendSchoolMail } from "@/features/profile/password-server";

type Channel = "mail" | "planner" | "grades";

type PrefRow = {
  email: string;
  user_id: string | null;
  mail_on: boolean;
  planner_on: boolean;
  grade_on: boolean;
  id?: string;
  student_id?: string;
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"]/g, (char) => {
    if (char === "&") return "&" + "amp;";
    if (char === "<") return "&" + "lt;";
    if (char === ">") return "&" + "gt;";
    return "&" + "quot;";
  });
}

function optedIn(row: PrefRow, channel: Channel): boolean {
  const value = channel === "mail" ? row.mail_on : channel === "planner" ? row.planner_on : row.grade_on;
  return value !== false;
}

function button(href: string, label: string): string {
  const safeHref = escapeHtml(href);
  return `<p><a href="${safeHref}" style="display:inline-block;background:#327E9E;color:#ffffff;padding:12px 18px;border-radius:12px;text-decoration:none;font-weight:600">${escapeHtml(label)}</a></p>`;
}

async function deliver(sql: Sql, actorId: string, channel: Channel, rows: PrefRow[], copy: { subject: string; text: string; html: string }) {
  const actor = await sql<{ email: string }>`select email from "user" where id = ${actorId} limit 1`;
  const mine = actor[0]?.email?.trim().toLowerCase() ?? "";
  const seen = new Set<string>();
  for (const row of rows) {
    if (!optedIn(row, channel)) continue;
    if (row.user_id && row.user_id === actorId) continue;
    const email = row.email?.trim().toLowerCase() ?? "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email === mine || seen.has(email)) continue;
    seen.add(email);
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
        coalesce(u.notify_grades, s.notify_grades, true) as grade_on
      from students s
      left join user_settings u on u.user_id = s.user_id
      where s.id = any(${ids}::text[])
    `;
  }
  return sql<PrefRow>`
    select t.email, t.user_id,
      coalesce(u.notify_mail, t.notify_mail, true) as mail_on,
      coalesce(u.notify_planner, t.notify_planner, true) as planner_on,
      coalesce(u.notify_grades, t.notify_grades, true) as grade_on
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
      coalesce(u.notify_grades, true) as grade_on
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
      coalesce(u.notify_grades, s.notify_grades, true) as grade_on
    from students s
    left join user_settings u on u.user_id = s.user_id
    where s.class_id = ${input.classId}
  `;
  const guardians = await sql<PrefRow>`
    select g.email, g.user_id,
      coalesce(u.notify_mail, true) as mail_on,
      coalesce(u.notify_planner, true) as planner_on,
      coalesce(u.notify_grades, true) as grade_on
    from guardians g
    join students s on s.id = g.student_id
    left join user_settings u on u.user_id = g.user_id
    where s.class_id = ${input.classId} and trim(g.email) <> ''
  `;
  const what = input.kind === "test" ? "toets" : "taak";
  const line = `${className} · ${input.subjectLabel} · ${shownDate(input.date)}`;
  const link = `${publicOrigin()}/planner`;
  await deliver(sql, input.actorId, "planner", [...students, ...guardians], {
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
      coalesce(u.notify_grades, s.notify_grades, true) as grade_on
    from students s
    left join user_settings u on u.user_id = s.user_id
    where s.id = any(${ids}::text[])
  `;
  const guardians = await sql<PrefRow & { student_id: string }>`
    select g.student_id, g.email, g.user_id,
      coalesce(u.notify_mail, true) as mail_on,
      coalesce(u.notify_planner, true) as planner_on,
      coalesce(u.notify_grades, true) as grade_on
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

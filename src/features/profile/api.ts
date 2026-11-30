import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { readLens, parentFamily, childrenOfUser } from "@/features/preview/lens";
import type { AccessPerson, AccountRole, FamilyChild, FamilySwitch, GuardianSlot, KnownParent, Language, MailLink, MailLog, MyAccount, ParentLogin, SchoolDesk, SentMail, WelcomeBatch, WelcomeDesk } from "@/features/profile/types";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

const languages = new Set<Language>(["nl", "fr", "en"]);

function text(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}

function emailOf(value: unknown): string {
  const email = text(value, 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Dat e-mailadres is ongeldig.");
  return email;
}

function languageOf(value: unknown): Language {
  return languages.has(value as Language) ? (value as Language) : "nl";
}

function flag(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function num(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function day(value: string | Date | null): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

const emptySlots = (): [GuardianSlot, GuardianSlot, GuardianSlot] => [
  { slot: 1, name: "", email: "" },
  { slot: 2, name: "", email: "" },
  { slot: 3, name: "", email: "" },
];

function splitName(name: string): { firstName: string; lastName: string } {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return { firstName: parts[0] ?? "", lastName: parts.slice(1).join(" ") };
}

function photoOf(value: string | null | undefined): string {
  return value && value.startsWith("data:image/") ? value : "";
}

type Prefs = { phone: string; language: Language; notifyMail: boolean; notifyPlanner: boolean; notifyGrades: boolean };

function prefsFrom(row: { phone?: string; language?: string; notify_mail?: boolean; notify_planner?: boolean; notify_grades?: boolean } | undefined, fallback: Prefs): Prefs {
  if (!row) return fallback;
  return {
    phone: row.phone ?? fallback.phone,
    language: languageOf(row.language ?? fallback.language),
    notifyMail: row.notify_mail ?? fallback.notifyMail,
    notifyPlanner: row.notify_planner ?? fallback.notifyPlanner,
    notifyGrades: row.notify_grades ?? fallback.notifyGrades,
  };
}

async function assignmentLines(sql: Sql, teacherId: string): Promise<string[]> {
  const rows = await sql<{ subject: string; class_name: string | null }>`
    select s.name as subject, c.name as class_name
    from teacher_subjects ts
    join subjects s on s.id = ts.subject_id
    left join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
    left join school_classes c on c.id = tsc.class_id and coalesce(c.closed_on, '') = ''
    where ts.teacher_id = ${teacherId}
    order by s.name, c.name
  `;
  const grouped = new Map<string, string[]>();
  for (const row of rows) {
    const classes = grouped.get(row.subject) ?? [];
    if (row.class_name && !classes.includes(row.class_name)) classes.push(row.class_name);
    grouped.set(row.subject, classes);
  }
  return [...grouped.entries()].map(([subject, classes]) => (classes.length > 0 ? `${subject} · ${classes.join(", ")}` : subject));
}

type Sink = { userId: string | null; studentId: string | null; teacherId: string | null };

async function sinkFor(sql: Sql, actorId: string): Promise<Sink> {
  const lens = await readLens(sql, actorId);
  if (lens?.kind === "student") {
    const rows = await sql<{ user_id: string | null }>`select user_id from students where id = ${lens.personId} limit 1`;
    return { userId: rows[0]?.user_id ?? null, studentId: lens.personId, teacherId: null };
  }
  if (lens?.kind === "teacher") {
    const rows = await sql<{ user_id: string | null }>`select user_id from teachers where id = ${lens.personId} limit 1`;
    return { userId: rows[0]?.user_id ?? null, studentId: null, teacherId: lens.personId };
  }
  if (lens?.kind === "parent") return { userId: null, studentId: null, teacherId: null };
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${actorId} and role = 'admin' limit 1`;
  if (admin[0]) return { userId: actorId, studentId: null, teacherId: null };
  const students = await sql<{ id: string }>`select id from students where user_id = ${actorId} limit 1`;
  const teachers = await sql<{ id: string }>`select id from teachers where user_id = ${actorId} limit 1`;
  return { userId: actorId, studentId: students[0]?.id ?? null, teacherId: teachers[0]?.id ?? null };
}

async function linkIdentity(sql: Sql, userId: string, email: string) {
  const address = email.toLowerCase();
  if (!address) return;
  const { ownerEmail } = await import("@/lib/owner.server");
  const owner = ownerEmail() === address;
  if (!owner) {
    await sql`
      update students set user_id = ${userId}
      where lower(email) = ${address} and (user_id is null or user_id = ${userId})
    `;
    await sql`
      update guardians set user_id = ${userId}
      where lower(email) = ${address} and (user_id is null or user_id = ${userId})
    `;
  }
  await sql`
    update teachers set user_id = ${userId}
    where lower(email) = ${address} and (user_id is null or user_id = ${userId})
  `;
}

async function readAccount(sql: Sql, userId: string): Promise<MyAccount> {
  const users = await sql<{ name: string; email: string }>`select name, email from "user" where id = ${userId} limit 1`;
  const user = users[0];
  if (!user) throw new Error("Account niet gevonden.");
  await linkIdentity(sql, userId, user.email);
  const { claimOwner } = await import("@/lib/owner.server");
  await claimOwner(sql, userId);
  await sql`
    insert into mailbox (user_id, message_id, folder, owner_kind, owner_id)
    select g.user_id, r.message_id, 'inbox', 'parent', g.id
    from guardians g
    join message_recipients r on r.person_id = g.id and r.kind = 'parent'
    where g.user_id = ${userId}
    on conflict (owner_kind, owner_id, message_id, folder) do nothing
  `;

  const settings = await sql<{ phone: string; language: string; notify_mail: boolean; notify_planner: boolean; notify_grades: boolean }>`
    select phone, language, notify_mail, notify_planner, notify_grades from user_settings where user_id = ${userId}
  `;
  const setting = settings[0];
  const passwords = await sql<{ id: string }>`
    select id from "account" where "userId" = ${userId} and "providerId" = 'credential' and password is not null limit 1
  `;
  const admin = await sql<{ role: string; duty: string }>`select role, duty from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  const teacherRows = await sql<{ id: string; first_name: string; last_name: string; code: string; photo: string; phone: string; language: string; notify_mail: boolean; notify_planner: boolean; notify_grades: boolean }>`
    select id, first_name, last_name, code, photo, phone, language, notify_mail, notify_planner, notify_grades
    from teachers where user_id = ${userId} limit 1
  `;
  const teacher = teacherRows[0] ?? null;
  const studentRows = await sql<{ id: string; first_name: string; last_name: string; class_name: string | null; photo: string; phone: string; language: string; notify_mail: boolean; notify_planner: boolean; notify_grades: boolean; student_number: string }>`
    select s.id, s.first_name, s.last_name, c.name as class_name, s.photo, s.phone, s.language, s.notify_mail, s.notify_planner, s.notify_grades, s.student_number
    from students s
    left join school_classes c on c.id = s.class_id
    where s.user_id = ${userId}
    limit 1
  `;
  const student = studentRows[0] ?? null;
  const slots = emptySlots();
  if (student) {
    const rows = await sql<{ slot: number; name: string; email: string }>`
      select slot, name, email from guardians where student_id = ${student.id} order by slot
    `;
    for (const row of rows) {
      if (row.slot === 1 || row.slot === 2 || row.slot === 3) slots[row.slot - 1] = { slot: row.slot, name: row.name, email: row.email };
    }
  }

  const role: AccountRole = admin[0] ? "admin" : teacher ? "teacher" : student ? "student" : "member";
  const children = await readChildren(sql, userId);
  const resolved: AccountRole = role === "member" && children.length > 0 ? "parent" : role;
  const fallback = prefsFrom(setting, { phone: "", language: "nl", notifyMail: true, notifyPlanner: true, notifyGrades: true });
  let prefs = fallback;
  if (!setting && resolved === "student" && student) prefs = prefsFrom(student, fallback);
  if (!setting && resolved === "teacher" && teacher) prefs = prefsFrom(teacher, fallback);
  if (!setting && (resolved === "student" || resolved === "teacher")) {
    await sql`
      insert into user_settings (user_id, phone, language, notify_mail, notify_planner, notify_grades)
      values (${userId}, ${prefs.phone}, ${prefs.language}, ${prefs.notifyMail}, ${prefs.notifyPlanner}, ${prefs.notifyGrades})
      on conflict (user_id) do nothing
    `;
  }
  const named = splitName(user.name);
  const firstName = student?.first_name ?? (resolved === "teacher" ? teacher?.first_name : named.firstName) ?? "";
  const lastName = student?.last_name ?? (resolved === "teacher" ? teacher?.last_name : named.lastName) ?? "";
  const photo = photoOf(student?.photo || (resolved === "teacher" ? teacher?.photo : ""));
  const assignments = teacher && resolved === "teacher" ? await assignmentLines(sql, teacher.id) : [];

  const account: MyAccount = {
    role: resolved,
    name: student ? `${student.first_name} ${student.last_name}` : resolved === "teacher" && teacher ? `${teacher.first_name} ${teacher.last_name}` : user.name,
    firstName,
    lastName,
    email: user.email,
    phone: prefs.phone,
    photo,
    className: student?.class_name ?? null,
    studentNumber: student?.student_number ?? "",
    code: resolved === "teacher" ? teacher?.code ?? "" : "",
    assignments,
    personId: null,
    personKind: null,
    language: prefs.language,
    notifyMail: prefs.notifyMail,
    notifyPlanner: prefs.notifyPlanner,
    notifyGrades: prefs.notifyGrades,
    hasPassword: Boolean(passwords[0]),
    student: student ? { id: student.id, name: `${student.first_name} ${student.last_name}`, className: student.class_name, photo: photoOf(student.photo) } : null,
    guardians: slots,
    children,
    viewing: null,
    duty: admin[0]?.duty === "secretariaat" || admin[0]?.duty === "directie" || admin[0]?.duty === "beheerder" ? admin[0].duty : "",
  };
  const lens = await readLens(sql, userId);
  if (lens?.kind === "student") {
    const rows = await sql<{ id: string; first_name: string; last_name: string; email: string; class_name: string | null; photo: string; phone: string; language: string; notify_mail: boolean; notify_planner: boolean; notify_grades: boolean; student_number: string; user_id: string | null }>`
      select s.id, s.first_name, s.last_name, s.email, c.name as class_name, s.photo, s.phone, s.language, s.notify_mail, s.notify_planner, s.notify_grades, s.student_number, s.user_id
      from students s left join school_classes c on c.id = s.class_id
      where s.id = ${lens.personId} limit 1
    `;
    const person = rows[0];
    if (person) {
      const guardianRows = await sql<{ slot: number; name: string; email: string }>`
        select slot, name, email from guardians where student_id = ${person.id} order by slot
      `;
      const next = emptySlots();
      for (const row of guardianRows) {
        if (row.slot === 1 || row.slot === 2) next[row.slot - 1] = { slot: row.slot, name: row.name, email: row.email };
      }
      const linked = person.user_id
        ? await sql<{ phone: string; language: string; notify_mail: boolean; notify_planner: boolean; notify_grades: boolean }>`
            select phone, language, notify_mail, notify_planner, notify_grades from user_settings where user_id = ${person.user_id}
          `
        : [];
      const viewPrefs = prefsFrom(linked[0] ?? person, prefsFrom(person, fallback));
      const viewPhoto = photoOf(person.photo);
      return {
        ...account,
        role: "student",
        name: `${person.first_name} ${person.last_name}`,
        firstName: person.first_name,
        lastName: person.last_name,
        email: person.email || "geen schoolmail",
        phone: viewPrefs.phone,
        photo: viewPhoto,
        className: person.class_name,
        studentNumber: person.student_number,
        code: "",
        assignments: [],
        personId: person.id,
        personKind: "student",
        language: viewPrefs.language,
        notifyMail: viewPrefs.notifyMail,
        notifyPlanner: viewPrefs.notifyPlanner,
        notifyGrades: viewPrefs.notifyGrades,
        student: { id: person.id, name: `${person.first_name} ${person.last_name}`, className: person.class_name, photo: viewPhoto },
        guardians: next,
        children: [],
        viewing: { kind: "student", name: `${person.first_name} ${person.last_name}` },
      };
    }
  }
  if (lens?.kind === "teacher") {
    const rows = await sql<{ id: string; first_name: string; last_name: string; email: string; code: string; photo: string; phone: string; language: string; notify_mail: boolean; notify_planner: boolean; notify_grades: boolean; user_id: string | null }>`
      select id, first_name, last_name, email, code, photo, phone, language, notify_mail, notify_planner, notify_grades, user_id
      from teachers where id = ${lens.personId} limit 1
    `;
    const person = rows[0];
    if (person) {
      const linked = person.user_id
        ? await sql<{ phone: string; language: string; notify_mail: boolean; notify_planner: boolean; notify_grades: boolean }>`
            select phone, language, notify_mail, notify_planner, notify_grades from user_settings where user_id = ${person.user_id}
          `
        : [];
      const viewPrefs = prefsFrom(linked[0] ?? person, prefsFrom(person, fallback));
      return {
        ...account,
        role: "teacher",
        name: `${person.first_name} ${person.last_name}`,
        firstName: person.first_name,
        lastName: person.last_name,
        email: person.email || "geen schoolmail",
        phone: viewPrefs.phone,
        photo: photoOf(person.photo),
        className: null,
        studentNumber: "",
        code: person.code,
        assignments: await assignmentLines(sql, person.id),
        personId: person.id,
        personKind: "teacher",
        language: viewPrefs.language,
        notifyMail: viewPrefs.notifyMail,
        notifyPlanner: viewPrefs.notifyPlanner,
        notifyGrades: viewPrefs.notifyGrades,
        student: null,
        children: [],
        viewing: { kind: "teacher", name: `${person.first_name} ${person.last_name}` },
      };
    }
  }
  if (lens?.kind === "parent") {
    const kids = await parentFamily(sql, lens);
    return {
      ...account,
      role: "parent",
      name: lens.name,
      firstName: lens.name,
      lastName: "",
      email: "ouder",
      phone: "",
      photo: "",
      className: kids[0]?.class_name ?? null,
      studentNumber: "",
      code: "",
      assignments: [],
      personId: lens.personId,
      personKind: null,
      student: null,
      children: kids.map((kid) => ({
        id: kid.id,
        name: `${kid.first_name} ${kid.last_name}`,
        className: kid.class_name,
        planner: [],
        grades: [],
      })),
      viewing: { kind: "parent", name: lens.name },
    };
  }
  return account;
}

async function readChildren(sql: Sql, userId: string): Promise<FamilyChild[]> {
  const kids = await sql<{ id: string; first_name: string; last_name: string; class_name: string | null; class_id: string | null }>`
    select distinct s.id, s.first_name, s.last_name, c.name as class_name, s.class_id
    from guardians g
    join students s on s.id = g.student_id
    left join school_classes c on c.id = s.class_id
    where g.user_id = ${userId}
    order by s.last_name, s.first_name
  `;
  if (kids.length === 0) return [];
  const planner = await sql<{ id: string; class_id: string; title: string; body: string; due_on: string | Date | null }>`
    select p.id, p.class_id, p.title, p.body, p.due_on
    from planner_items p
    join students s on s.class_id = p.class_id
    join guardians g on g.student_id = s.id
    where g.user_id = ${userId}
    order by p.due_on nulls last, p.created_at desc
  `;
  const marks = await sql<{ id: string; student_id: string; subject: string; score: number | string; max_score: number | string; note: string; graded_on: string | Date }>`
    select e.id, e.student_id, sub.name as subject, e.score, a.max_score, e.comment as note, a.assessed_on as graded_on
    from score_entries e
    join assessments a on a.id = e.assessment_id
    join subjects sub on sub.id = a.subject_id
    join guardians g on g.student_id = e.student_id
    where g.user_id = ${userId} and e.score is not null
      and (a.visible_on is null or a.visible_on <= current_date)
      and not exists (select 1 from school_flags f where f.id = 'school' and f.hide_scores)
  `;
  return kids.map((kid) => ({
    id: kid.id,
    name: `${kid.first_name} ${kid.last_name}`,
    className: kid.class_name,
    planner: planner
      .filter((item) => item.class_id === kid.class_id)
      .slice(0, 20)
      .map((item) => ({ id: item.id, title: item.title, body: item.body, dueOn: day(item.due_on) })),
    grades: marks
      .filter((item) => item.student_id === kid.id)
      .slice(0, 30)
      .map((item) => ({
        id: item.id,
        subject: item.subject,
        score: num(item.score),
        maxScore: num(item.max_score),
        note: item.note,
        gradedOn: day(item.graded_on) ?? "",
      })),
  }));
}

export const getMyAccount = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<MyAccount> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    return readAccount(await getSql(), context.userId);
  });

export const saveStudentPhoto = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((content: string) => {
    if (typeof content !== "string" || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(content) || content.length > 180_000) {
      throw new Error("Kies een kleinere foto.");
    }
    return content;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const lens = await readLens(sql, context.userId);
    if (lens?.kind === "parent") throw new Error("Je bekijkt een ouder. Vanuit dit account wijzig je die gegevens niet.");
    const { recordAudit } = await import("@/features/audit/log");
    if (lens?.kind === "student") {
      const who = await sql<{ first_name: string; last_name: string }>`select first_name, last_name from students where id = ${lens.personId} limit 1`;
      await sql`update students set photo = ${data} where id = ${lens.personId}`;
      await recordAudit(sql, { actorId: context.userId, area: "profiel", action: "foto", target: who[0] ? `${who[0].first_name} ${who[0].last_name}` : "leerling", detail: "foto gewijzigd" });
      return;
    }
    if (lens?.kind === "teacher") {
      const who = await sql<{ first_name: string; last_name: string }>`select first_name, last_name from teachers where id = ${lens.personId} limit 1`;
      await sql`update teachers set photo = ${data} where id = ${lens.personId}`;
      await recordAudit(sql, { actorId: context.userId, area: "profiel", action: "foto", target: who[0] ? `${who[0].first_name} ${who[0].last_name}` : "leerkracht", detail: "foto gewijzigd" });
      return;
    }
    const ownStudent = await sql<{ id: string }>`select id from students where user_id = ${context.userId} limit 1`;
    if (ownStudent[0]) {
      await sql`update students set photo = ${data} where id = ${ownStudent[0].id}`;
      return;
    }
    const ownTeacher = await sql<{ id: string }>`select id from teachers where user_id = ${context.userId} limit 1`;
    if (!ownTeacher[0]) throw new Error("Enkel een leerling of leerkracht zet hier een foto.");
    await sql`update teachers set photo = ${data} where id = ${ownTeacher[0].id}`;
  });

export const saveSettings = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { phone: string; language: Language; notifyMail?: boolean; notifyPlanner?: boolean; notifyGrades?: boolean; keepNotices?: boolean }) => {
    const phone = text(input.phone, 30);
    if (phone && !/^[0-9+().\s-]{6,30}$/.test(phone)) throw new Error("Telefoonnummer is ongeldig.");
    return {
      phone,
      language: languageOf(input.language),
      notifyMail: flag(input.notifyMail, true),
      notifyPlanner: flag(input.notifyPlanner, true),
      notifyGrades: flag(input.notifyGrades, true),
      keepNotices: input.keepNotices === true,
    };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const lens = await readLens(sql, context.userId);
    if (lens?.kind === "parent") throw new Error("Je bekijkt een ouder. Vanuit dit account wijzig je die gegevens niet.");
    const sink = await sinkFor(sql, context.userId);
    if (sink.userId && data.keepNotices) {
      await sql`
        insert into user_settings (user_id, phone, language)
        values (${sink.userId}, ${data.phone}, ${data.language})
        on conflict (user_id) do update set phone = excluded.phone, language = excluded.language, updated_at = now()
      `;
    } else if (sink.userId) {
      await sql`
        insert into user_settings (user_id, phone, language, notify_mail, notify_planner, notify_grades)
        values (${sink.userId}, ${data.phone}, ${data.language}, ${data.notifyMail}, ${data.notifyPlanner}, ${data.notifyGrades})
        on conflict (user_id) do update set
          phone = excluded.phone,
          language = excluded.language,
          notify_mail = excluded.notify_mail,
          notify_planner = excluded.notify_planner,
          notify_grades = excluded.notify_grades,
          updated_at = now()
      `;
    }
    if (sink.studentId) {
      if (data.keepNotices) {
        await sql`update students set phone = ${data.phone}, language = ${data.language} where id = ${sink.studentId}`;
      } else {
        await sql`
          update students set phone = ${data.phone}, language = ${data.language},
            notify_mail = ${data.notifyMail}, notify_planner = ${data.notifyPlanner}, notify_grades = ${data.notifyGrades}
          where id = ${sink.studentId}
        `;
      }
    }
    if (sink.teacherId) {
      if (data.keepNotices) {
        await sql`update teachers set phone = ${data.phone}, language = ${data.language} where id = ${sink.teacherId}`;
      } else {
        await sql`
          update teachers set phone = ${data.phone}, language = ${data.language},
            notify_mail = ${data.notifyMail}, notify_planner = ${data.notifyPlanner}, notify_grades = ${data.notifyGrades}
          where id = ${sink.teacherId}
        `;
      }
    }
  });

export const saveProfile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { firstName: string; lastName: string; phone: string }) => {
    const firstName = text(input.firstName, 80);
    const lastName = text(input.lastName, 80);
    const phone = text(input.phone, 30);
    if (firstName.length < 2) throw new Error("De naam is te kort.");
    if (phone && !/^[0-9+().\s-]{6,30}$/.test(phone)) throw new Error("Telefoonnummer is ongeldig.");
    return { firstName, lastName, phone };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const lens = await readLens(sql, context.userId);
    if (lens?.kind === "parent") throw new Error("Je bekijkt een ouder. Vanuit dit account wijzig je die gegevens niet.");
    const sink = await sinkFor(sql, context.userId);
    if ((sink.studentId || sink.teacherId) && data.lastName.length < 2) throw new Error("Vul ook de achternaam in.");
    const full = `${data.firstName} ${data.lastName}`.trim();
    if (sink.studentId) {
      await sql`update students set first_name = ${data.firstName}, last_name = ${data.lastName}, phone = ${data.phone} where id = ${sink.studentId}`;
    }
    if (sink.teacherId) {
      await sql`update teachers set first_name = ${data.firstName}, last_name = ${data.lastName}, phone = ${data.phone} where id = ${sink.teacherId}`;
    }
    if (sink.userId) {
      await sql`update "user" set name = ${full}, "updatedAt" = now() where id = ${sink.userId}`;
      await sql`
        insert into user_settings (user_id, phone)
        values (${sink.userId}, ${data.phone})
        on conflict (user_id) do update set phone = excluded.phone, updated_at = now()
      `;
    }
  });

export type SchoolCard = { name: string; address: string; phone: string; website: string };

export const getSchoolCard = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<SchoolCard> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ school_name: string; school_address: string; school_phone: string; school_website: string }>`
      select school_name, school_address, school_phone, school_website from school_flags where id = 'school'
    `;
    const row = rows[0];
    return {
      name: row?.school_name || "Instituut Heilig Hart",
      address: row?.school_address || "Kapellensteenweg 190, 2920 Kalmthout",
      phone: row?.school_phone ?? "",
      website: row?.school_website || "hhartkalmthout.be",
    };
  });

export const saveSchoolCard = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: SchoolCard) => {
    const name = text(input.name, 80);
    const phone = text(input.phone, 30);
    if (name.length < 2) throw new Error("De schoolnaam is te kort.");
    if (phone && !/^[0-9+().\s-]{6,30}$/.test(phone)) throw new Error("Telefoonnummer is ongeldig.");
    return {
      name,
      address: text(input.address, 160),
      phone,
      website: text(input.website, 120).replace(/^https?:\/\//, ""),
    };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    if (await readLens(sql, context.userId)) throw new Error("Je bekijkt een voorbeeld. Sluit dat eerst.");
    await sql`
      update school_flags set
        school_name = ${data.name},
        school_address = ${data.address},
        school_phone = ${data.phone},
        school_website = ${data.website}
      where id = 'school'
    `;
  });

async function childLabels(sql: Sql, email: string): Promise<string[]> {
  const rows = await sql<{ name: string; class_name: string | null }>`
    select distinct trim(s.first_name || ' ' || s.last_name) as name, c.name as class_name
    from guardians g
    join students s on s.id = g.student_id
    left join school_classes c on c.id = s.class_id
    where g.email <> '' and lower(g.email) = ${email}
    order by 1
  `;
  return rows.map((row) => row.class_name ? `${row.name} · ${row.class_name}` : row.name);
}

async function parentSlip(sql: Sql, email: string, name: string, reset: boolean): Promise<ParentLogin> {
  const { issueParentLogin } = await import("@/features/profile/password-server");
  const issued = await issueParentLogin(sql, email, name, reset);
  return { name, email, password: issued.password, fresh: issued.fresh, mailed: issued.mailed, children: await childLabels(sql, email) };
}

const blankSlots = (): GuardianSlot[] => [
  { slot: 1, name: "", email: "", hasLogin: false, also: [] },
  { slot: 2, name: "", email: "", hasLogin: false, also: [] },
  { slot: 3, name: "", email: "", hasLogin: false, also: [] },
];

export const getStudentGuardians = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((studentId: string) => {
    const id = typeof studentId === "string" ? studentId.trim() : "";
    if (id.length < 8) throw new Error("Kies een leerling.");
    return id;
  })
  .handler(async ({ context, data }): Promise<GuardianSlot[]> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ slot: number; name: string; email: string; has_login: boolean }>`
      select g.slot, g.name, g.email,
        exists (
          select 1 from "user" u
          join "account" a on a."userId" = u.id and a."providerId" = 'credential' and a.password is not null
          where lower(u.email) = lower(g.email)
        ) as has_login
      from guardians g
      where g.student_id = ${data}
      order by g.slot
    `;
    const others = await sql<{ email: string; name: string; class_name: string | null }>`
      select lower(o.email) as email, trim(s.first_name || ' ' || s.last_name) as name, c.name as class_name
      from guardians mine
      join guardians o on o.email <> '' and lower(o.email) = lower(mine.email) and o.student_id <> mine.student_id
      join students s on s.id = o.student_id
      left join school_classes c on c.id = s.class_id
      where mine.student_id = ${data} and mine.email <> ''
    `;
    const slots = blankSlots();
    for (const row of rows) {
      if (row.slot !== 1 && row.slot !== 2 && row.slot !== 3) continue;
      const email = row.email.toLowerCase();
      slots[row.slot - 1] = {
        slot: row.slot,
        name: row.name,
        email: row.email,
        hasLogin: Boolean(row.has_login),
        also: others
          .filter((item) => item.email === email)
          .map((item) => item.class_name ? `${item.name} · ${item.class_name}` : item.name),
      };
    }
    return slots;
  });

export const saveGuardians = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { studentId?: string; guardians: { slot: number; name: string; email: string }[] }) => {
    const studentId = typeof input.studentId === "string" ? input.studentId.trim() : "";
    if (studentId.length < 8) throw new Error("Kies een leerling.");
    const filled: { name: string; email: string }[] = [];
    for (const slot of [1, 2, 3] as const) {
      const row = input.guardians?.find((item) => item.slot === slot);
      const name = text(row?.name, 80);
      const raw = text(row?.email, 120).toLowerCase();
      if (!name && !raw) continue;
      if (name.length < 2) throw new Error(`Naam van ouder ${slot} ontbreekt.`);
      filled.push({ name, email: emailOf(raw) });
    }
    if (filled.length === 0) throw new Error("Vul minstens één ouder in.");
    const seen = new Set<string>();
    for (const row of filled) {
      if (seen.has(row.email)) throw new Error("Een leerling kan hetzelfde ouderadres maar één keer hebben.");
      seen.add(row.email);
    }
    const rows = filled.map((row, index) => ({ slot: (index + 1) as 1 | 2 | 3, name: row.name, email: row.email }));
    return { studentId, rows };
  })
  .handler(async ({ context, data }): Promise<{ logins: ParentLogin[] }> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    if (await readLens(sql, context.userId)) throw new Error("Je bekijkt een voorbeeld. Sluit dat eerst.");
    const pupil = await sql<{ id: string; email: string; first_name: string; last_name: string }>`
      select id, email, first_name, last_name from students where id = ${data.studentId} limit 1
    `;
    if (!pupil[0]) throw new Error("Die leerling staat niet in de school.");
    const { ownerEmail } = await import("@/lib/owner.server");
    const owner = ownerEmail();
    for (const row of data.rows) {
      if (row.email === owner) throw new Error("Dat adres is van de beheerder, niet van een ouder.");
      if (row.email === pupil[0].email.toLowerCase()) throw new Error("Een ouderadres mag niet het adres van de leerling zijn.");
      const other = await sql<{ id: string }>`select id from students where lower(email) = ${row.email} limit 1`;
      if (other[0]) throw new Error("Een ouderadres mag geen leerlingadres zijn.");
    }
    for (const slot of [1, 2, 3] as const) {
      const row = data.rows.find((item) => item.slot === slot);
      if (!row) {
        await sql`delete from guardians where student_id = ${data.studentId} and slot = ${slot}`;
        continue;
      }
      const id = crypto.randomUUID();
      await sql`
        insert into guardians (id, student_id, slot, name, email)
        values (${id}, ${data.studentId}, ${row.slot}, ${row.name}, ${row.email})
        on conflict (student_id, slot) do update set
          name = excluded.name,
          email = excluded.email,
          user_id = case when lower(guardians.email) = lower(excluded.email) then guardians.user_id else null end
      `;
      await sql`update guardians set name = ${row.name} where lower(email) = ${row.email}`;
    }
    const logins: ParentLogin[] = [];
    for (const row of data.rows) logins.push(await parentSlip(sql, row.email, row.name, false));
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, {
      actorId: context.userId,
      area: "ouders",
      action: "bewaard",
      target: `${pupil[0].first_name} ${pupil[0].last_name}`,
      detail: data.rows.map((row) => row.email).join(", "),
    });
    return { logins };
  });

export const listParents = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<KnownParent[]> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ email: string; name: string; student_id: string; child: string; class_name: string | null; has_login: boolean }>`
      select lower(g.email) as email, g.name, s.id as student_id,
        trim(s.first_name || ' ' || s.last_name) as child, c.name as class_name,
        exists (
          select 1 from "user" u
          join "account" a on a."userId" = u.id and a."providerId" = 'credential' and a.password is not null
          where lower(u.email) = lower(g.email)
        ) as has_login
      from guardians g
      join students s on s.id = g.student_id
      left join school_classes c on c.id = s.class_id
      where g.email <> ''
      order by g.name, s.last_name, s.first_name
    `;
    const welcomed = new Set((await sql<{ email: string }>`
      select lower(to_email) as email from outbound_mail
      where subject = 'Welkom op Klopt' and status = 'sent'
    `).map((row) => row.email));
    const grouped = new Map<string, KnownParent>();
    for (const row of rows) {
      const current = grouped.get(row.email) ?? { email: row.email, name: row.name, hasLogin: Boolean(row.has_login), welcomed: welcomed.has(row.email), children: [] };
      if (row.name.length > current.name.length) current.name = row.name;
      current.hasLogin = current.hasLogin || Boolean(row.has_login);
      current.welcomed = current.welcomed || welcomed.has(row.email);
      if (!current.children.some((child) => child.id === row.student_id)) {
        current.children.push({ id: row.student_id, name: row.child, className: row.class_name });
      }
      grouped.set(row.email, current);
    }
    return [...grouped.values()].sort((a, b) => a.name.localeCompare(b.name, "nl"));
  });

export const linkParent = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { studentId?: string; email?: string }) => {
    const studentId = typeof input.studentId === "string" ? input.studentId.trim() : "";
    if (studentId.length < 8) throw new Error("Kies een leerling.");
    return { studentId, email: emailOf(input.email) };
  })
  .handler(async ({ context, data }): Promise<ParentLogin> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    if (await readLens(sql, context.userId)) throw new Error("Je bekijkt een voorbeeld. Sluit dat eerst.");
    const pupil = await sql<{ id: string; email: string; first_name: string; last_name: string }>`
      select id, email, first_name, last_name from students where id = ${data.studentId} limit 1
    `;
    if (!pupil[0]) throw new Error("Die leerling staat niet in de school.");
    if (data.email === pupil[0].email.toLowerCase()) throw new Error("Een ouderadres mag niet het adres van de leerling zijn.");
    const known = await sql<{ name: string }>`
      select name from guardians where lower(email) = ${data.email} and name <> '' order by slot limit 1
    `;
    if (!known[0]) throw new Error("Die ouder staat nog nergens. Vul de naam in bij een leerling.");
    const taken = await sql<{ slot: number; email: string }>`select slot, email from guardians where student_id = ${data.studentId}`;
    if (taken.some((row) => row.email.toLowerCase() === data.email)) throw new Error("Die ouder staat al bij deze leerling.");
    const slot = ([1, 2, 3] as const).find((item) => !taken.some((row) => Number(row.slot) === item));
    if (!slot) throw new Error("Deze leerling heeft al drie ouders.");
    await sql`
      insert into guardians (id, student_id, slot, name, email)
      values (${crypto.randomUUID()}, ${data.studentId}, ${slot}, ${known[0].name}, ${data.email})
    `;
    const slip = await parentSlip(sql, data.email, known[0].name, false);
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, {
      actorId: context.userId,
      area: "ouders",
      action: "gekoppeld",
      target: known[0].name,
      detail: `${pupil[0].first_name} ${pupil[0].last_name}`,
    });
    return slip;
  });

export const resetParentPassword = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((email: string) => emailOf(email))
  .handler(async ({ context, data }): Promise<ParentLogin> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    if (await readLens(sql, context.userId)) throw new Error("Je bekijkt een voorbeeld. Sluit dat eerst.");
    const { ownerEmail } = await import("@/lib/owner.server");
    if (data === ownerEmail()) throw new Error("Het wachtwoord van de beheerder wijzig je in je profiel.");
    const known = await sql<{ name: string }>`
      select name from guardians where lower(email) = ${data} and name <> '' order by slot limit 1
    `;
    if (!known[0]) throw new Error("Die ouder staat niet in de administratie.");
    const slip = await parentSlip(sql, data, known[0].name, true);
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, {
      actorId: context.userId,
      area: "wachtwoord",
      action: "tijdelijk",
      target: known[0].name,
      detail: slip.mailed ? `mail naar ${data}` : "wachtwoord getoond, mail niet vertrokken",
    });
    return slip;
  });

const welcomeBatch = 20;

async function mailIsReady(sql: Sql): Promise<boolean> {
  const rows = await sql<{ host: string }>`select host from mail_link where id = 'school'`;
  return Boolean(rows[0]?.host?.trim() || process.env.SMTP_HOST?.trim());
}

async function parentsWithoutWelcome(sql: Sql): Promise<{ email: string; name: string }[]> {
  const { ownerEmail } = await import("@/lib/owner.server");
  const owner = ownerEmail();
  return sql<{ email: string; name: string }>`
    select lower(g.email) as email, max(g.name) as name
    from guardians g
    where g.email <> '' and lower(g.email) <> ${owner}
      and not exists (
        select 1 from outbound_mail m
        where lower(m.to_email) = lower(g.email) and m.subject = 'Welkom op Klopt' and m.status = 'sent'
      )
    group by lower(g.email)
    order by max(g.name)
  `;
}

export const getParentWelcome = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<WelcomeDesk> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const waiting = await parentsWithoutWelcome(sql);
    return { waiting: waiting.length, mailReady: await mailIsReady(sql) };
  });

export const sendParentWelcomes = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<WelcomeBatch> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    if (await readLens(sql, context.userId)) throw new Error("Je bekijkt een voorbeeld. Sluit dat eerst.");
    const mailReady = await mailIsReady(sql);
    if (!mailReady) throw new Error("Koppel eerst de mailserver onder Beveiliging. Anders vertrekt er niets.");
    const pending = await parentsWithoutWelcome(sql);
    const slice = pending.slice(0, welcomeBatch);
    const school = await sql<{ school_name: string }>`select school_name from school_flags where id = 'school'`;
    const schoolName = school[0]?.school_name || "Instituut Heilig Hart";
    const { issueParentLogin, sendPlatformWelcome } = await import("@/features/profile/password-server");
    const logins: ParentLogin[] = [];
    let sent = 0;
    let failed = 0;
    for (const parent of slice) {
      const name = parent.name || "Ouder";
      const accounts = await sql<{ id: string }>`
        select a.id from "user" u
        join "account" a on a."userId" = u.id and a."providerId" = 'credential' and a.password is not null
        where lower(u.email) = ${parent.email}
        limit 1
      `;
      let password = "";
      if (!accounts[0]) {
        const issued = await issueParentLogin(sql, parent.email, name, false, false);
        password = issued.password;
      }
      const children = await childLabels(sql, parent.email);
      const ok = await sendPlatformWelcome(sql, { name, email: parent.email, password, children, schoolName });
      if (ok) sent += 1;
      else {
        failed += 1;
        if (password) logins.push({ name, email: parent.email, password, fresh: true, mailed: false, children });
      }
    }
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, {
      actorId: context.userId,
      area: "ouders",
      action: "welkomstmail",
      target: `${sent} verstuurd`,
      detail: failed > 0 ? `${failed} niet vertrokken` : "alle mails van deze lichting vertrokken",
    });
    return { sent, failed, left: Math.max(0, pending.length - sent), mailReady, logins };
  });

export const getFamilySwitch = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<FamilySwitch> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const lens = await readLens(sql, context.userId);
    const rows = lens?.kind === "parent"
      ? await parentFamily(sql, lens)
      : lens
        ? []
        : await childrenOfUser(sql, context.userId);
    const children = rows.map((row) => ({
      id: row.id,
      name: `${row.first_name} ${row.last_name}`,
      className: row.class_name,
      guardianId: row.guardian_id,
    }));
    const activeId = lens?.kind === "parent" && children.some((child) => child.id === lens.studentId)
      ? lens.studentId
      : children[0]?.id ?? "";
    return { activeId, children };
  });

export const getSchoolDesk = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<SchoolDesk> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const classes = await sql<{ id: string; name: string }>`select id, name from school_classes where closed_on = '' order by name`;
    const students = await sql<{ id: string; first_name: string; last_name: string; class_name: string | null }>`
      select s.id, s.first_name, s.last_name, c.name as class_name
      from students s
      left join school_classes c on c.id = s.class_id
      where coalesce(c.closed_on, '') = ''
      order by s.last_name, s.first_name
    `;
    const planner = await sql<{ id: string; class_name: string; title: string; due_on: string | Date | null }>`
      select p.id, c.name as class_name, p.title, p.due_on
      from planner_items p
      join school_classes c on c.id = p.class_id and c.closed_on = ''
      order by p.created_at desc
      limit 20
    `;
    const marks = await sql<{ id: string; first_name: string; last_name: string; subject: string; score: number | string; max_score: number | string }>`
      select e.id, s.first_name, s.last_name, sub.name as subject, e.score, a.max_score
      from score_entries e
      join assessments a on a.id = e.assessment_id
      join students s on s.id = e.student_id
      join subjects sub on sub.id = a.subject_id
      where e.score is not null
      order by a.assessed_on desc
      limit 20
    `;
    return {
      classes,
      students: students.map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}`, className: row.class_name })),
      planner: planner.map((row) => ({ id: row.id, className: row.class_name, title: row.title, dueOn: day(row.due_on) })),
      grades: marks.map((row) => ({
        id: row.id,
        studentName: `${row.first_name} ${row.last_name}`,
        subject: row.subject,
        score: num(row.score),
        maxScore: num(row.max_score),
      })),
    };
  });

export const savePlannerItem = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { classId: string; title: string; body: string; dueOn: string }) => {
    const title = text(input.title, 120);
    if (!input.classId || title.length < 2) throw new Error("Klas en titel zijn verplicht.");
    const dueOn = /^\d{4}-\d{2}-\d{2}$/.test(input.dueOn ?? "") ? input.dueOn : "";
    return { classId: input.classId, title, body: text(input.body, 2000), dueOn };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const found = await sql<{ id: string }>`select id from school_classes where id = ${data.classId}`;
    if (!found[0]) throw new Error("Die klas bestaat niet.");
    const id = crypto.randomUUID();
    await sql`
      insert into planner_items (id, class_id, title, body, due_on, created_by)
      values (${id}, ${data.classId}, ${data.title}, ${data.body}, ${data.dueOn || null}, ${context.userId})
    `;
  });

export const saveGrade = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { studentId: string; subject: string; score: number; maxScore: number; note: string }) => {
    const subject = text(input.subject, 80);
    const score = num(input.score);
    const maxScore = num(input.maxScore);
    if (!input.studentId || subject.length < 1) throw new Error("Leerling en vak zijn verplicht.");
    if (maxScore <= 0 || maxScore > 100 || score < 0 || score > maxScore) throw new Error("Die punten kloppen niet.");
    return { studentId: input.studentId, subject, score, maxScore, note: text(input.note, 300) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const found = await sql<{ id: string; class_id: string | null; first_name: string; last_name: string }>`
      select id, class_id, first_name, last_name from students where id = ${data.studentId}
    `;
    const student = found[0];
    if (!student) throw new Error("Die leerling bestaat niet.");
    if (!student.class_id) throw new Error("Deze leerling zit nog niet in een klas.");
    const known = await sql<{ id: string }>`select id from subjects where lower(name) = lower(${data.subject}) limit 1`;
    let subjectId = known[0]?.id ?? "";
    if (!subjectId) {
      subjectId = crypto.randomUUID();
      await sql`insert into subjects (id, name) values (${subjectId}, ${data.subject})`;
    }
    const periods = await sql<{ id: string }>`
      select id from evaluation_periods
      where starts_on <= current_date and ends_on >= current_date
      order by starts_on desc limit 1
    `;
    const periodId = periods[0]?.id ?? (await sql<{ id: string }>`select id from evaluation_periods order by starts_on desc limit 1`)[0]?.id ?? "";
    if (!periodId) throw new Error("Er is nog geen evaluatieperiode. Maak die eerst onder Punten.");
    const assessmentId = crypto.randomUUID();
    await sql`
      insert into assessments (id, class_id, subject_id, period_id, title, kind, max_score, weight, assessed_on)
      values (${assessmentId}, ${student.class_id}, ${subjectId}, ${periodId}, ${data.subject}, 'task', ${data.maxScore}, 1, current_date)
    `;
    await sql`
      insert into score_entries (id, assessment_id, student_id, score, comment)
      values (${crypto.randomUUID()}, ${assessmentId}, ${student.id}, ${data.score}, ${data.note})
    `;
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, {
      actorId: context.userId,
      area: "punten",
      action: "punt",
      target: `${student.first_name} ${student.last_name}`,
      detail: `${data.subject}: leeg → ${data.score}/${data.maxScore}`,
    });
  });

function personKind(value: unknown): AccessPerson["kind"] {
  if (value === "student" || value === "teacher" || value === "parent") return value;
  throw new Error("Kies een leerling, leerkracht of ouder.");
}

function personId(value: unknown): string {
  const id = text(value, 80);
  if (!/^[\w.-]+$/.test(id)) throw new Error("Die persoon bestaat niet.");
  return id;
}

export const noteOwnPassword = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, { actorId: context.userId, area: "wachtwoord", action: "gewijzigd", target: "eigen account", detail: "zelf gekozen" });
  });

export const listAccessPeople = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<AccessPerson[]> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const { listPeople } = await import("./password-server");
    return listPeople(sql);
  });

export const listPasswordMails = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<MailLog[]> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const { listMails } = await import("./password-server");
    return listMails(sql);
  });

export const wipePassword = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { kind: AccessPerson["kind"]; id: string }) => ({ kind: personKind(input?.kind), id: personId(input?.id) }))
  .handler(async ({ context, data }): Promise<SentMail> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const { wipeAndMail } = await import("./password-server");
    return wipeAndMail(sql, context.userId, data.kind, data.id);
  });

export const getMailLink = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<MailLink> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const { readMailLink } = await import("./password-server");
    return readMailLink(sql);
  });

export const saveMailLink = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { host: string; port: number; username: string; password: string; from: string }) => {
    const host = text(input.host, 200).replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    const port = Math.round(num(input.port)) || 587;
    const username = text(input.username, 120);
    const password = typeof input.password === "string" ? input.password.slice(0, 200) : "";
    const from = text(input.from, 120);
    if (host && !/^[a-z0-9.-]+$/i.test(host)) throw new Error("Dat mailadres van de server klopt niet.");
    if (port < 1 || port > 65535) throw new Error("Die poort klopt niet.");
    if (from && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)) throw new Error("Het afzenderadres is ongeldig.");
    return { host, port, username, password, from };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const { writeMailLink } = await import("./password-server");
    await writeMailLink(sql, data);
  });

export const askPasswordMail = createServerFn({ method: "POST" })
  .validator((email: string) => {
    const address = text(email, 120).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return "";
    return address;
  })
  .handler(async ({ data }) => {
    const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
    assertSameSiteRequest();
    if (!data) return { ok: true as const };
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const { requestByEmail } = await import("./password-server");
    await requestByEmail(await getSql(), data);
    return { ok: true as const };
  });

export const setPasswordFromMail = createServerFn({ method: "POST" })
  .validator((input: { token: string; password: string }) => {
    const token = typeof input.token === "string" ? input.token.trim().slice(0, 200) : "";
    const password = typeof input.password === "string" ? input.password : "";
    if (!token) throw new Error("Deze knop is ongeldig.");
    return { token, password };
  })
  .handler(async ({ data }) => {
    const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
    assertSameSiteRequest();
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const { resetWithToken } = await import("./password-server");
    return resetWithToken(await getSql(), data.token, data.password);
  });

export const getMailConfirm = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const { mailConfirmState } = await import("./password-server");
    return mailConfirmState(await getSql(), context.userId);
  });

export const confirmMailCode = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((code: string) => {
    const clean = typeof code === "string" ? code.replace(/\D/g, "").slice(0, 6) : "";
    if (clean.length !== 6) throw new Error("Vul de 6 cijfers uit de mail in.");
    return clean;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const { confirmOwnCode } = await import("./password-server");
    await confirmOwnCode(await getSql(), context.userId, data);
  });

export const resendMailCode = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const { resendOwnCode } = await import("./password-server");
    return resendOwnCode(await getSql(), context.userId);
  });

export const applyMailedCode = createServerFn({ method: "POST" })
  .validator((input: { email?: string; code?: string; password?: string }) => {
    const email = text(input.email, 120).toLowerCase();
    const code = typeof input.code === "string" ? input.code.replace(/\D/g, "").slice(0, 6) : "";
    const password = typeof input.password === "string" ? input.password : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Vul een geldig schooladres in.");
    if (code.length !== 6) throw new Error("Vul de 6 cijfers uit de mail in.");
    return { email, code, password };
  })
  .handler(async ({ data }) => {
    const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
    assertSameSiteRequest();
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const { applyMailedCode: applyCode } = await import("./password-server");
    return applyCode(await getSql(), data.email, data.code, data.password);
  });

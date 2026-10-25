import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import type { AttendanceHome, AttendanceRoll, AttendanceStatus, LessonChip, OfficeRow, RollStudent } from "@/features/attendance/types";
import { readLens } from "@/features/preview/lens";
import { ensureSchoolSchema } from "@/features/profile/schema";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

const statuses = new Set<AttendanceStatus>(["present", "late", "absent", "excused"]);

type Access = {
  role: AttendanceHome["role"];
  userId: string;
  isAdmin: boolean;
  teacherId: string | null;
  studentId: string | null;
  children: { id: string; name: string }[];
};

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().slice(0, max);
}

function iso(value: unknown): string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}

function day(value: string | Date | null | undefined): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(new Date());
}

function weekday(isoDate: string): number {
  const [year, month, date] = isoDate.split("-").map(Number);
  const dayIndex = new Date(Date.UTC(year, month - 1, date)).getUTCDay();
  return dayIndex === 0 ? 7 : dayIndex;
}

function num(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

async function linkPeople(sql: Sql, userId: string) {
  const users = await sql<{ email: string }>`select email from "user" where id = ${userId} limit 1`;
  const email = users[0]?.email?.toLowerCase() ?? "";
  if (!email) return;
  await sql`update students set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
  await sql`update teachers set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
  await sql`update guardians set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
}

async function readAccess(sql: Sql, userId: string): Promise<Access> {
  await linkPeople(sql, userId);
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  const teachers = await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`;
  const students = await sql<{ id: string }>`select id from students where user_id = ${userId} limit 1`;
  const children = await sql<{ id: string; first_name: string; last_name: string }>`
    select distinct s.id, s.first_name, s.last_name
    from guardians g join students s on s.id = g.student_id
    where g.user_id = ${userId}
    order by s.last_name, s.first_name
  `;
  const isAdmin = Boolean(admin[0]);
  const teacherId = teachers[0]?.id ?? null;
  const studentId = students[0]?.id ?? null;
  const kids = children.map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}` }));
  const role: Access["role"] = isAdmin ? "admin" : teacherId ? "teacher" : studentId ? "student" : kids.length ? "parent" : "member";
  const lens = await readLens(sql, userId);
  if (lens?.kind === "student") return { role: "student", userId, isAdmin: false, teacherId: null, studentId: lens.personId, children: [] };
  if (lens?.kind === "teacher") return { role: "teacher", userId, isAdmin: false, teacherId: lens.personId, studentId: null, children: [] };
  if (lens?.kind === "parent") {
    const rows = await sql<{ id: string; first_name: string; last_name: string }>`
      select id, first_name, last_name from students where id = ${lens.studentId} limit 1
    `;
    const person = rows[0];
    return { role: "parent", userId, isAdmin: false, teacherId: null, studentId: null, children: person ? [{ id: person.id, name: `${person.first_name} ${person.last_name}` }] : [] };
  }
  return { role, userId, isAdmin, teacherId, studentId, children: kids };
}

async function mayMark(sql: Sql, access: Access, classId: string, teacherId: string | null): Promise<boolean> {
  if (access.isAdmin) return true;
  if (!access.teacherId) return false;
  if (teacherId && teacherId === access.teacherId) return true;
  const rows = await sql<{ id: string }>`
    select ts.id from teacher_subjects ts
    join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
    where ts.teacher_id = ${access.teacherId} and tsc.class_id = ${classId}
    limit 1
  `;
  return Boolean(rows[0]);
}

export const getAttendance = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { date?: string; slotId?: string; classId?: string; period?: number; childId?: string; from?: string; to?: string } | undefined) => ({
    date: iso(input?.date) || todayIso(),
    slotId: typeof input?.slotId === "string" ? input.slotId : "",
    classId: typeof input?.classId === "string" ? input.classId : "",
    period: typeof input?.period === "number" ? input.period : 0,
    childId: typeof input?.childId === "string" ? input.childId : "",
    from: iso(input?.from),
    to: iso(input?.to),
  }))
  .handler(async ({ context, data }): Promise<AttendanceHome> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const access = await readAccess(sql, context.userId);
    const periods = await sql<{ id: string; name: string; starts_on: string | Date; ends_on: string | Date }>`
      select id, name, starts_on, ends_on from evaluation_periods order by starts_on
    `;
    const base: AttendanceHome = {
      role: access.role,
      date: data.date,
      lessons: [],
      roll: null,
      office: [],
      openFirstHour: [],
      summary: null,
      history: [],
      notices: [],
      children: access.children,
      childId: access.role === "student"
        ? access.studentId ?? ""
        : access.children.find((child) => child.id === data.childId)?.id ?? access.children[0]?.id ?? "",
      periods: periods.map((row) => ({ id: row.id, name: row.name, startsOn: day(row.starts_on), endsOn: day(row.ends_on) })),
      classes: [],
    };
    if (access.role === "member") return base;
    if (access.role === "student" || access.role === "parent") {
      const studentId = access.role === "student" ? access.studentId : base.childId;
      if (!studentId) return base;
      return { ...base, ...(await familyView(sql, studentId, data.from, data.to)) };
    }
    const lessons = await lessonsOn(sql, access, data.date);
    let roll: AttendanceRoll | null = null;
    if (data.slotId) roll = await rollFromSlot(sql, access, data.slotId, data.date);
    else if (data.classId && data.period >= 1 && data.period <= 12 && access.isAdmin) roll = await rollFromClass(sql, access, data.classId, data.date, data.period);
    const office = access.isAdmin ? await officeRows(sql, data.date) : [];
    const openFirstHour = access.isAdmin ? await missingFirst(sql, data.date) : [];
    const notices = access.isAdmin ? await openNotices(sql, data.date) : [];
    const classes = access.isAdmin
      ? await sql<{ id: string; name: string }>`select id, name from school_classes where closed_on = '' order by name`
      : [];
    return { ...base, lessons, roll, office, openFirstHour, notices, classes };
  });

async function lessonsOn(sql: Sql, access: Access, date: string): Promise<LessonChip[]> {
  const dayIndex = weekday(date);
  if (dayIndex > 5 || !access.teacherId) return [];
  const rows = await sql<{ slot_id: string; class_id: string; class_name: string; subject_label: string; period: number; confirmed_at: string | Date | null }>`
    select s.id as slot_id, s.class_id, c.name as class_name, s.subject_label, s.period, r.confirmed_at
    from schedule_slots s
    join school_classes c on c.id = s.class_id
    left join attendance_rolls r on r.class_id = s.class_id and r.occurs_on = ${date} and r.period = s.period
    where s.teacher_id = ${access.teacherId} and s.day_of_week = ${dayIndex}
    order by s.period
  `;
  return rows.map((row) => ({
    slotId: row.slot_id,
    classId: row.class_id,
    className: row.class_name,
    subject: row.subject_label,
    period: row.period,
    confirmed: Boolean(row.confirmed_at),
  }));
}

async function rollFromSlot(sql: Sql, access: Access, slotId: string, date: string): Promise<AttendanceRoll | null> {
  const slots = await sql<{ id: string; class_id: string; class_name: string; subject_label: string; teacher_id: string | null; period: number }>`
    select s.id, s.class_id, c.name as class_name, s.subject_label, s.teacher_id, s.period
    from schedule_slots s join school_classes c on c.id = s.class_id
    where s.id = ${slotId} limit 1
  `;
  const slot = slots[0];
  if (!slot || !(await mayMark(sql, access, slot.class_id, slot.teacher_id))) return null;
  return loadRoll(sql, {
    slotId: slot.id,
    classId: slot.class_id,
    className: slot.class_name,
    subject: slot.subject_label,
    teacherId: slot.teacher_id,
    period: slot.period,
    date,
  });
}

async function rollFromClass(sql: Sql, access: Access, classId: string, date: string, period: number): Promise<AttendanceRoll | null> {
  const classes = await sql<{ id: string; name: string }>`select id, name from school_classes where id = ${classId} limit 1`;
  if (!classes[0] || !(await mayMark(sql, access, classId, null))) return null;
  const slots = await sql<{ id: string; subject_label: string; teacher_id: string | null }>`
    select id, subject_label, teacher_id from schedule_slots
    where class_id = ${classId} and day_of_week = ${weekday(date)} and period = ${period} limit 1
  `;
  return loadRoll(sql, {
    slotId: slots[0]?.id ?? null,
    classId,
    className: classes[0].name,
    subject: slots[0]?.subject_label ?? "",
    teacherId: slots[0]?.teacher_id ?? null,
    period,
    date,
  });
}

async function loadRoll(sql: Sql, input: { slotId: string | null; classId: string; className: string; subject: string; teacherId: string | null; period: number; date: string }): Promise<AttendanceRoll> {
  const existing = await sql<{ id: string; confirmed_at: string | Date | null }>`
    select id, confirmed_at from attendance_rolls
    where class_id = ${input.classId} and occurs_on = ${input.date} and period = ${input.period}
    limit 1
  `;
  let rollId = existing[0]?.id ?? "";
  if (!rollId) {
    rollId = crypto.randomUUID();
    await sql`
      insert into attendance_rolls (id, slot_id, class_id, occurs_on, period, subject_label, teacher_id)
      values (${rollId}, ${input.slotId}, ${input.classId}, ${input.date}, ${input.period}, ${input.subject}, ${input.teacherId})
      on conflict (class_id, occurs_on, period) do nothing
    `;
    const again = await sql<{ id: string; confirmed_at: string | Date | null }>`
      select id, confirmed_at from attendance_rolls
      where class_id = ${input.classId} and occurs_on = ${input.date} and period = ${input.period}
      limit 1
    `;
    rollId = again[0]?.id ?? rollId;
    existing[0] = again[0] ?? { id: rollId, confirmed_at: null };
  }
  const students = await sql<{ id: string; first_name: string; last_name: string; photo: string; status: string | null; code: string | null; minutes_late: number | null; note: string | null }>`
    select s.id, s.first_name, s.last_name, s.photo, m.status, m.code, m.minutes_late, m.note
    from students s
    left join attendance_marks m on m.student_id = s.id and m.roll_id = ${rollId}
    where s.class_id = ${input.classId}
    order by s.last_name, s.first_name
  `;
  const notices = await sql<{ student_id: string; reason: string }>`
    select student_id, reason from absence_notices
    where starts_on <= ${input.date} and ends_on >= ${input.date}
  `;
  const noticeOf = new Map(notices.map((row) => [row.student_id, row.reason]));
  const { stilAlerts } = await import("@/features/care/api");
  const alerts = await stilAlerts(sql, students.map((row) => row.id));
  const people: RollStudent[] = students.map((row) => ({
    id: row.id,
    name: `${row.first_name} ${row.last_name}`,
    photo: row.photo.startsWith("data:image/") ? row.photo : "",
    status: statuses.has(row.status as AttendanceStatus) ? (row.status as AttendanceStatus) : "present",
    code: row.code ?? "",
    minutesLate: num(row.minutes_late),
    note: row.note ?? "",
    notice: noticeOf.get(row.id) ?? "",
    alert: alerts.get(row.id) ?? "",
  }));
  return {
    id: rollId,
    className: input.className,
    subject: input.subject,
    period: input.period,
    date: input.date,
    confirmed: Boolean(existing[0]?.confirmed_at),
    students: people,
  };
}

async function officeRows(sql: Sql, date: string): Promise<OfficeRow[]> {
  const rows = await sql<{ roll_id: string; student_id: string; first_name: string; last_name: string; class_name: string; period: number; subject_label: string; status: string; minutes_late: number | null; note: string }>`
    select r.id as roll_id, s.id as student_id, s.first_name, s.last_name, c.name as class_name, r.period, r.subject_label, m.status, m.minutes_late, m.note
    from attendance_marks m
    join attendance_rolls r on r.id = m.roll_id
    join students s on s.id = m.student_id
    join school_classes c on c.id = r.class_id
    where r.occurs_on = ${date} and m.status in ('absent', 'late', 'excused')
    order by r.period, s.last_name
  `;
  const parents = await sql<{ student_id: string; name: string; email: string }>`
    select student_id, name, email from guardians
  `;
  const byStudent = new Map<string, string[]>();
  for (const parent of parents) {
    const list = byStudent.get(parent.student_id) ?? [];
    list.push(parent.email ? `${parent.name} (${parent.email})` : parent.name);
    byStudent.set(parent.student_id, list);
  }
  return rows.map((row) => ({
    rollId: row.roll_id,
    studentId: row.student_id,
    name: `${row.first_name} ${row.last_name}`,
    className: row.class_name,
    period: row.period,
    subject: row.subject_label,
    status: row.status as AttendanceStatus,
    minutesLate: num(row.minutes_late),
    note: row.note,
    parents: (byStudent.get(row.student_id) ?? []).join(" · "),
  }));
}

async function missingFirst(sql: Sql, date: string) {
  const dayIndex = weekday(date);
  if (dayIndex > 5) return [];
  const rows = await sql<{ class_name: string; subject_label: string }>`
    select c.name as class_name, s.subject_label
    from schedule_slots s
    join school_classes c on c.id = s.class_id
    left join attendance_rolls r on r.class_id = s.class_id and r.occurs_on = ${date} and r.period = 1 and r.confirmed_at is not null
    where s.day_of_week = ${dayIndex} and s.period = 1 and r.id is null
    order by c.name
  `;
  return rows.map((row) => ({ className: row.class_name, subject: row.subject_label }));
}

async function openNotices(sql: Sql, date: string) {
  const rows = await sql<{ id: string; first_name: string; last_name: string; starts_on: string | Date; ends_on: string | Date; reason: string; file_name: string }>`
    select n.id, s.first_name, s.last_name, n.starts_on, n.ends_on, n.reason, n.file_name
    from absence_notices n
    join students s on s.id = n.student_id
    where n.ends_on >= ${date}
    order by n.starts_on
    limit 40
  `;
  return rows.map((row) => ({
    id: row.id,
    studentName: `${row.first_name} ${row.last_name}`,
    startsOn: day(row.starts_on),
    endsOn: day(row.ends_on),
    reason: row.reason,
    fileName: row.file_name,
  }));
}

async function familyView(sql: Sql, studentId: string, from: string, to: string) {
  const start = from || schoolStart();
  const end = to || todayIso();
  const rows = await sql<{ occurs_on: string | Date; period: number; subject_label: string; status: string; minutes_late: number | null; note: string }>`
    select r.occurs_on, r.period, r.subject_label, m.status, m.minutes_late, m.note
    from attendance_marks m
    join attendance_rolls r on r.id = m.roll_id
    where m.student_id = ${studentId} and r.occurs_on between ${start} and ${end}
    order by r.occurs_on desc, r.period
  `;
  const summary = { present: 0, late: 0, absent: 0, excused: 0 };
  const history = rows
    .filter((row) => statuses.has(row.status as AttendanceStatus))
    .map((row) => {
      const status = row.status as AttendanceStatus;
      summary[status] += 1;
      return { date: day(row.occurs_on), period: row.period, subject: row.subject_label, status, minutesLate: num(row.minutes_late), note: row.note };
    });
  const notices = await sql<{ id: string; starts_on: string | Date; ends_on: string | Date; reason: string; file_name: string }>`
    select id, starts_on, ends_on, reason, file_name from absence_notices
    where student_id = ${studentId}
    order by starts_on desc
    limit 20
  `;
  return {
    summary,
    history: history.filter((item) => item.status !== "present").slice(0, 80),
    notices: notices.map((row) => ({ id: row.id, studentName: "", startsOn: day(row.starts_on), endsOn: day(row.ends_on), reason: row.reason, fileName: row.file_name })),
  };
}

function schoolStart(): string {
  const today = todayIso();
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  return `${month >= 9 ? year : year - 1}-09-01`;
}

async function editableRoll(sql: Sql, access: Access, rollId: string) {
  const rolls = await sql<{ id: string; class_id: string; teacher_id: string | null; period: number; occurs_on: string | Date }>`
    select id, class_id, teacher_id, period, occurs_on from attendance_rolls where id = ${rollId} limit 1
  `;
  const roll = rolls[0];
  if (!roll || !(await mayMark(sql, access, roll.class_id, roll.teacher_id))) throw new Error("Je mag deze klaslijst niet invullen.");
  return roll;
}

export const saveAttendance = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { rollId: string; studentId: string; status: string; code?: string; minutesLate?: number | null; note?: string }) => {
    if (!statuses.has(input.status as AttendanceStatus)) throw new Error("Die status bestaat niet.");
    const minutes = input.status === "late" ? Number(input.minutesLate ?? 0) : null;
    if (input.status === "late" && (!Number.isInteger(minutes) || (minutes ?? 0) < 1 || (minutes ?? 0) > 180)) {
      throw new Error("Geef het aantal minuten te laat, tussen 1 en 180.");
    }
    const allowed = new Set(["", "Z", "B", "R", "O"]);
    const raw = typeof input.code === "string" ? input.code.trim().toUpperCase() : "";
    let code = allowed.has(raw) ? raw : "";
    if (input.status === "absent" && !code) code = "O";
    if (input.status === "excused" && (code === "" || code === "O")) code = "B";
    if (input.status === "present" || input.status === "late") code = "";
    return {
      rollId: plain(input.rollId, 80),
      studentId: plain(input.studentId, 80),
      status: input.status as AttendanceStatus,
      code,
      minutesLate: minutes,
      note: plain(input.note, 240),
    };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const access = await readAccess(sql, context.userId);
    const roll = await editableRoll(sql, access, data.rollId);
    const students = await sql<{ id: string }>`select id from students where id = ${data.studentId} and class_id = ${roll.class_id} limit 1`;
    if (!students[0]) throw new Error("Deze leerling zit niet in de klas.");
    const before = await sql<{ status: string; parent_told: boolean; first_name: string; last_name: string }>`
      select coalesce(m.status, '') as status, coalesce(m.parent_told, false) as parent_told, s.first_name, s.last_name
      from students s
      left join attendance_marks m on m.student_id = s.id and m.roll_id = ${data.rollId}
      where s.id = ${data.studentId}
      limit 1
    `;
    await sql`
      insert into attendance_marks (id, roll_id, student_id, status, code, minutes_late, note, updated_by)
      values (${crypto.randomUUID()}, ${data.rollId}, ${data.studentId}, ${data.status}, ${data.code}, ${data.minutesLate}, ${data.note}, ${access.userId})
      on conflict (roll_id, student_id) do update
      set status = excluded.status, code = excluded.code, minutes_late = excluded.minutes_late, note = excluded.note, updated_by = excluded.updated_by, updated_at = now()
    `;
    if (roll.period === 1 && data.code === "O" && !before[0]?.parent_told) {
      const parents = await sql<{ email: string; name: string }>`
        select email, name from guardians where student_id = ${data.studentId} and email <> ''
      `;
      const who = before[0] ? `${before[0].first_name} ${before[0].last_name}` : "je kind";
      const { sendSchoolMail } = await import("@/features/profile/password-server");
      for (const parent of parents) {
        await sendSchoolMail(sql, parent.email, {
          subject: `${who} is afwezig in het eerste lesuur`,
          text: `Beste ${parent.name || "ouder"}, ${who} staat ongewettigd afwezig in het eerste lesuur (${day(roll.occurs_on)}).`,
          html: `<p>Beste ${parent.name || "ouder"}, ${who} staat ongewettigd afwezig in het eerste lesuur (${day(roll.occurs_on)}).</p>`,
        });
      }
      if (parents.length > 0) await sql`update attendance_marks set parent_told = true where roll_id = ${data.rollId} and student_id = ${data.studentId}`;
    }
    if (data.code === "O") await flagTruancy(sql, data.studentId);
    const labels: Record<string, string> = { present: "aanwezig", late: "te laat", absent: "afwezig", excused: "gewettigd" };
    const oldStatus = before[0]?.status || "";
    if (oldStatus !== data.status) {
      const { recordAudit } = await import("@/features/audit/log");
      const who = before[0] ? `${before[0].first_name} ${before[0].last_name}` : "leerling";
      await recordAudit(sql, {
        actorId: access.userId,
        area: "afwezig",
        action: "status",
        target: who,
        detail: `${labels[oldStatus] ?? "leeg"} → ${labels[data.status] ?? data.status}`,
      });
    }
  });

export const confirmRoll = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((rollId: string) => plain(rollId, 80))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const access = await readAccess(sql, context.userId);
    const roll = await editableRoll(sql, access, data);
    const students = await sql<{ id: string }>`select id from students where class_id = ${roll.class_id}`;
    for (const student of students) {
      await sql`
        insert into attendance_marks (id, roll_id, student_id, status, updated_by)
        values (${crypto.randomUUID()}, ${data}, ${student.id}, 'present', ${access.userId})
        on conflict (roll_id, student_id) do nothing
      `;
    }
    await sql`update attendance_rolls set confirmed_at = now(), confirmed_by = ${access.userId} where id = ${data}`;
  });

export const saveAbsenceNotice = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { studentId: string; startsOn: string; endsOn: string; reason: string; fileName?: string; fileMime?: string; fileBase64?: string }) => {
    const reason = plain(input.reason, 400);
    if (reason.length < 3) throw new Error("Schrijf kort waarom de leerling afwezig is.");
    const startsOn = iso(input.startsOn);
    const endsOn = iso(input.endsOn);
    if (!startsOn || !endsOn || endsOn < startsOn) throw new Error("De datums kloppen niet.");
    const file = fileOf(input.fileName, input.fileMime, input.fileBase64);
    return { studentId: plain(input.studentId, 80), startsOn, endsOn, reason, file };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const access = await readAccess(sql, context.userId);
    const allowed = access.studentId === data.studentId || access.children.some((child) => child.id === data.studentId);
    if (!allowed) throw new Error("Je kunt alleen voor jezelf of je kind een melding doen.");
    await sql`
      insert into absence_notices (id, student_id, starts_on, ends_on, reason, file_name, file_mime, file_content, created_by)
      values (${crypto.randomUUID()}, ${data.studentId}, ${data.startsOn}, ${data.endsOn}, ${data.reason}, ${data.file?.name ?? ""}, ${data.file?.mime ?? ""}, ${data.file?.content ?? ""}, ${access.userId})
    `;
  });

function fileOf(name: unknown, mime: unknown, content: unknown): { name: string; mime: string; content: string } | null {
  if (typeof content !== "string" || !content) return null;
  const raw = content.includes(",") ? content.slice(content.indexOf(",") + 1) : content;
  if (raw.length > 1_200_000) throw new Error("Het bestand is te groot (maximaal ongeveer 800 KB).");
  return { name: plain(name, 120) || "attest", mime: plain(mime, 80) || "application/octet-stream", content: raw };
}

export const exportAttendance = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { from: string; to: string }) => {
    const from = iso(input.from);
    const to = iso(input.to);
    if (!from || !to || to < from) throw new Error("Kies een geldige periode.");
    return { from, to };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ occurs_on: string | Date; class_name: string; period: number; subject_label: string; first_name: string; last_name: string; student_number: string; status: string; code: string | null; minutes_late: number | null; note: string }>`
      select r.occurs_on, c.name as class_name, r.period, r.subject_label, s.first_name, s.last_name, s.student_number, m.status, m.code, m.minutes_late, m.note
      from attendance_marks m
      join attendance_rolls r on r.id = m.roll_id
      join students s on s.id = m.student_id
      join school_classes c on c.id = r.class_id
      where r.occurs_on between ${data.from} and ${data.to} and m.status <> 'present' and r.confirmed_at is not null
      order by r.occurs_on, c.name, r.period, s.last_name
    `;
    const lines = ["datum;klas;lesuur;vak;leerling;stamboeknummer;status;code;minuten;nota"];
    for (const row of rows) {
      lines.push([day(row.occurs_on), row.class_name, row.period, row.subject_label, `${row.first_name} ${row.last_name}`, row.student_number, row.status, row.code ?? "", row.minutes_late ?? "", row.note].map(csv).join(";"));
    }
    return lines.join("\n");
  });

function csv(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

async function flagTruancy(sql: Sql, studentId: string) {
  const rows = await sql<{ occurs_on: string | Date; period: number }>`
    select r.occurs_on, r.period
    from attendance_marks m
    join attendance_rolls r on r.id = m.roll_id
    where m.student_id = ${studentId} and m.code = 'O' and r.occurs_on >= ${schoolStart()}
  `;
  const halves = new Set(rows.map((row) => `${day(row.occurs_on)}-${row.period < 5 ? "v" : "n"}`));
  const limitRows = await sql<{ absence_limit: number }>`select absence_limit from school_flags where id = 'school'`;
  const limit = Number(limitRows[0]?.absence_limit) || 9;
  if (halves.size < limit) return;
  const existing = await sql<{ id: string }>`
    select id from care_alerts where student_id = ${studentId} and kind = 'spijbel' and created_on >= ${schoolStart()} limit 1
  `;
  if (existing[0]) return;
  const today = todayIso();
  await sql`
    insert into care_alerts (id, student_id, kind, detail, created_on)
    values (${crypto.randomUUID()}, ${studentId}, 'spijbel', ${`${halves.size} halve dagen ongewettigd`}, ${today})
  `;
}

export const exportEnrolments = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(() => ({}))
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ first_name: string; last_name: string; student_number: string; class_name: string | null; email: string; left_on: string }>`
      select s.first_name, s.last_name, s.student_number, c.name as class_name, s.email, s.left_on
      from students s
      left join school_classes c on c.id = s.class_id
      order by c.name, s.last_name
    `;
    const lines = ["achternaam;voornaam;stamboeknummer;klas;email;uitgeschreven"];
    for (const row of rows) {
      lines.push([row.last_name, row.first_name, row.student_number, row.class_name ?? "", row.email, row.left_on].map(csv).join(";"));
    }
    return lines.join("\n");
  });

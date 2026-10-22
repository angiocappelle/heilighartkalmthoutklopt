import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Sql } from "@/lib/db";

const SUBJECTS = ["Wiskunde", "Nederlands", "Frans", "Engels", "Geschiedenis", "Aardrijkskunde", "Wetenschappen", "Techniek", "Lichamelijke opvoeding", "Godsdienst"];
const CLASS_DEFS = [
  ["1a", "1A", "1"], ["1b", "1B", "1"], ["2a", "2A", "2"], ["2b", "2B", "2"], ["3a", "3A", "3"],
  ["3b", "3B", "3"], ["4a", "4A", "4"], ["5a", "5A", "5"], ["5b", "5B", "5"], ["6a", "6A", "6"],
] as const;
const FIRSTS = "Lina,Noah,Amelie,Milan,Emma,Louis,Nora,Jef,Sara,Daan,Julie,Mats,Elena,Robbe,Fien,Kasper,Lara,Vince,Noor,Seppe,Yana,Tuur,Hanne,Bas,Lotte".split(",");
const LASTS = "Peeters,Janssens,Maes,Jacobs,Willems,Claes,Mertens,Goossens,Wouters,Dubois,Hermans,Aerts,Lemmens,Simons,De Smet,Coppens,Vermeulen,Hendrickx,Stevens,Bosch".split(",");
const TEACHER_FIRSTS = "An,Bram,Celine,Dirk,Els,Filip,Greet,Hans,Ine,Joost,Karen,Luc,Mieke,Niels,Olga,Piet,Ruth,Sven,Tine,Wim".split(",");

const pad = (value: number, width = 2) => String(value).padStart(width, "0");
const mail = (first: string, last: string) =>
  `${first}.${last}`.toLowerCase().replace(/\s+/g, "").replace(/[^a-z.]/g, "") + "@voorbeeld.klopt";

function portrait(first: string, last: string, hue: number): string {
  const letters = `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" fill="hsl(${hue % 360} 42% 36%)"/><text x="120" y="142" text-anchor="middle" font-size="88" font-family="Arial,sans-serif" fill="white">${letters}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

type DemoSchool = {
  classes: { id: string; name: string; grade: string; label: string }[];
  teachers: { id: string; first: string; last: string; email: string; code: string; subject: string }[];
  students: { id: string; first: string; last: string; number: string; classId: string; email: string; photo: string }[];
  links: { id: string; teacherId: string; subject: string; classes: string[] }[];
  slots: { id: string; classId: string; teacherId: string; subject: string; room: string; day: number; period: number; teacher: string }[];
  tests: { id: string; classId: string; subject: string; teacherId: string; title: string; kind: string; date: string; scores: { studentId: string; score: number }[] }[];
};

function buildDemo(): DemoSchool {
  const classes = CLASS_DEFS.map(([code, label, grade]) => ({
    id: `demo-class-${code}`, name: `Voorbeeld ${label}`, grade, label,
  }));
  const teachers = TEACHER_FIRSTS.map((first, index) => {
    const last = LASTS[index % LASTS.length] ?? "Peeters";
    return {
      id: `demo-teacher-${pad(index + 1)}`,
      first, last,
      email: mail(first, last),
      code: `VB${pad(index + 1)}`,
      subject: SUBJECTS[index % SUBJECTS.length] ?? "Wiskunde",
    };
  });
  const students = Array.from({ length: 50 }, (_, index) => {
    const first = FIRSTS[index % FIRSTS.length] ?? "Lina";
    const last = LASTS[(index + Math.floor(index / FIRSTS.length) * 5) % LASTS.length] ?? "Peeters";
    const classId = classes[Math.floor(index / 5)]?.id ?? classes[0].id;
    return {
      id: `demo-student-${pad(index + 1, 3)}`,
      first, last, classId,
      number: `VB-${1001 + index}`,
      email: mail(first, last),
      photo: portrait(first, last, index * 17 + 20),
    };
  });
  const links = teachers.map((teacher, index) => ({
    id: `demo-ts-${pad(index + 1)}`,
    teacherId: teacher.id,
    subject: teacher.subject,
    classes: classes.filter((_, classIndex) => Math.floor(index / 10) === Math.floor(classIndex / 5)).map((item) => item.id),
  }));
  const slots: DemoSchool["slots"] = [];
  for (let classIndex = 0; classIndex < classes.length; classIndex += 1) {
    const roomClass = classes[classIndex];
    for (let step = 0; step < 40; step += 1) {
      const subjectIndex = (classIndex + step) % SUBJECTS.length;
      const teacher = teachers[subjectIndex + (classIndex < 5 ? 0 : 10)];
      const subject = SUBJECTS[subjectIndex] ?? "Wiskunde";
      if (!teacher || !roomClass) continue;
      const day = Math.floor(step / 8) + 1;
      const period = (step % 8) + 1;
      slots.push({
        id: `demo-slot-${classIndex}-${day}-${period}`,
        classId: roomClass.id,
        teacherId: teacher.id,
        subject,
        room: subject === "Lichamelijke opvoeding" ? (classIndex < 5 ? "Sporthal" : "Turnzaal") : `Lokaal ${roomClass.label}`,
        day, period,
        teacher: `${teacher.first} ${teacher.last}`,
      });
    }
  }
  const seen = new Set<string>();
  for (const slot of slots) {
    const classKey = `c:${slot.classId}:${slot.day}:${slot.period}`;
    const teacherKey = `t:${slot.teacherId}:${slot.day}:${slot.period}`;
    if (seen.has(classKey) || seen.has(teacherKey)) throw new Error("Het voorbeeldrooster botst. Laad het niet.");
    seen.add(classKey);
    seen.add(teacherKey);
  }
  const papers = [
    { subject: "Wiskunde", title: "Toets breuken", kind: "test", date: "2026-09-18" },
    { subject: "Nederlands", title: "Dictee", kind: "task", date: "2026-09-25" },
    { subject: "Frans", title: "Toets woordenschat", kind: "test", date: "2026-10-02" },
    { subject: "Geschiedenis", title: "Toets middeleeuwen", kind: "test", date: "2026-10-09" },
    { subject: "Wetenschappen", title: "Toets stroomkring", kind: "test", date: "2026-10-16" },
  ];
  const tests = classes.flatMap((item, classIndex) => {
    const people = students.filter((student) => student.classId === item.id);
    return papers.map((paper, paperIndex) => {
      const subjectIndex = SUBJECTS.indexOf(paper.subject);
      const teacher = teachers[subjectIndex + (classIndex < 5 ? 0 : 10)];
      return {
        id: `demo-as-${classIndex}-${paperIndex}`,
        classId: item.id,
        subject: paper.subject,
        teacherId: teacher?.id ?? "",
        title: paper.title,
        kind: paper.kind,
        date: paper.date,
        scores: people.map((student, index) => ({ studentId: student.id, score: 8 + ((index * 3 + classIndex + paperIndex * 2) % 13) })),
      };
    });
  });
  return { classes, teachers, students, links, slots, tests };
}

async function rows(sql: Sql, query: string, columns: unknown[][]) {
  await sql.query(query, columns);
}

async function clearDemo(sql: Sql) {
  await sql`delete from score_entries where id like 'demo-%' or student_id like 'demo-%' or assessment_id like 'demo-%'`;
  await sql`delete from assessments where id like 'demo-%' or class_id like 'demo-%'`;
  await sql`delete from subject_comments where student_id like 'demo-%'`;
  await sql`delete from class_tutors where class_id like 'demo-%' or teacher_id like 'demo-%'`;
  await sql`delete from report_cards where student_id like 'demo-%' or period_id like 'demo-%'`;
  await sql`delete from attendance_rolls where class_id like 'demo-%'`;
  await sql`delete from schedule_slots where id like 'demo-%' or class_id like 'demo-%'`;
  await sql`delete from planner_items where id like 'demo-%' or class_id like 'demo-%'`;
  await sql`delete from teacher_subject_classes where teacher_subject_id like 'demo-%' or class_id like 'demo-%'`;
  await sql`delete from teacher_subjects where id like 'demo-%' or teacher_id like 'demo-%'`;
  await sql`delete from care_notes where student_id like 'demo-%'`;
  await sql`delete from care_measures where student_id like 'demo-%'`;
  await sql`delete from absence_notices where student_id like 'demo-%'`;
  await sql`delete from guardians where student_id like 'demo-%'`;
  await sql`delete from students where id like 'demo-%'`;
  await sql`delete from teachers where id like 'demo-%'`;
  await sql`delete from evaluation_periods where id like 'demo-%'`;
  await sql`delete from subjects where id like 'demo-%' and not exists (select 1 from teacher_subjects ts where ts.subject_id = subjects.id) and not exists (select 1 from assessments a where a.subject_id = subjects.id)`;
  await sql`delete from school_classes where id like 'demo-%'`;
  await sql`update user_settings set preview_kind = '', preview_id = '' where preview_id like 'demo-%'`;
}

async function assertFree(sql: Sql, demo: DemoSchool) {
  const classNames = demo.classes.map((item) => item.name.toLowerCase());
  const classHit = await sql<{ name: string }>`
    select name from school_classes where id not like 'demo-%' and lower(name) = any(${classNames}) limit 1
  `;
  if (classHit[0]) throw new Error(`Er is al een echte klas ${classHit[0].name}. Hernoem die eerst, of de voorbeelddata kan niet apart gewist worden.`);
  const studentHit = await sql<{ student_number: string }>`
    select student_number from students where id not like 'demo-%' and student_number like 'VB-%' limit 1
  `;
  if (studentHit[0]) throw new Error(`Leerlingnummer ${studentHit[0].student_number} is al in gebruik buiten de voorbeelddata.`);
  const codes = demo.teachers.map((item) => item.code);
  const teacherHit = await sql<{ code: string }>`
    select code from teachers where id not like 'demo-%' and upper(code) = any(${codes}) limit 1
  `;
  if (teacherHit[0]) throw new Error(`Untis-code ${teacherHit[0].code} hoort al bij een echte leerkracht.`);
  const mailHit = await sql<{ email: string }>`
    select email from teachers where id not like 'demo-%' and lower(email) like '%@voorbeeld.klopt'
    union
    select email from students where id not like 'demo-%' and lower(email) like '%@voorbeeld.klopt'
    limit 1
  `;
  if (mailHit[0]) throw new Error(`Het adres ${mailHit[0].email} is al in gebruik.`);
}

async function subjectId(sql: Sql, name: string, demoId: string): Promise<string> {
  const existing = await sql<{ id: string }>`select id from subjects where lower(name) = lower(${name}) limit 1`;
  if (existing[0]) return existing[0].id;
  await sql`insert into subjects (id, name) values (${demoId}, ${name}) on conflict (id) do nothing`;
  return demoId;
}

export const getDemoState = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const found = await sql<{ students: number; teachers: number }>`
      select
        (select count(*) from students where id like 'demo-%') as students,
        (select count(*) from teachers where id like 'demo-%') as teachers
    `;
    const students = Number(found[0]?.students ?? 0);
    const teachers = Number(found[0]?.teachers ?? 0);
    return { loaded: students + teachers > 0, students, teachers };
  });

export async function installDemoSchool(sql: Sql) {
  const demo = buildDemo();
  await assertFree(sql, demo);
  await clearDemo(sql);
    await rows(sql,
      "insert into school_classes (id, name, grade) select * from unnest($1::text[], $2::text[], $3::text[])",
      [demo.classes.map((item) => item.id), demo.classes.map((item) => item.name), demo.classes.map((item) => item.grade)],
    );
    await rows(sql,
      "insert into teachers (id, first_name, last_name, email, code) select * from unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[])",
      [demo.teachers.map((item) => item.id), demo.teachers.map((item) => item.first), demo.teachers.map((item) => item.last), demo.teachers.map((item) => item.email), demo.teachers.map((item) => item.code)],
    );
    await rows(sql,
      "insert into class_tutors (class_id, slot, teacher_id) select * from unnest($1::text[], $2::int[], $3::text[])",
      [
        demo.classes.flatMap((item) => [item.id, item.id]),
        demo.classes.flatMap(() => [1, 2]),
        demo.classes.flatMap((_, index) => [demo.teachers[index < 5 ? 0 : 10]?.id ?? "", demo.teachers[index < 5 ? 1 : 11]?.id ?? ""]),
      ],
    );
    await rows(sql,
      "insert into students (id, first_name, last_name, student_number, class_id, email, photo) select * from unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::text[], $7::text[])",
      ["id", "first", "last", "number", "classId", "email", "photo"].map((key) => demo.students.map((item) => item[key as keyof typeof item])),
    );
    const subjectIds = new Map<string, string>();
    for (let index = 0; index < SUBJECTS.length; index += 1) {
      const name = SUBJECTS[index] ?? "Wiskunde";
      subjectIds.set(name, await subjectId(sql, name, `demo-subject-${pad(index + 1)}`));
    }
    await rows(sql,
      "insert into teacher_subjects (id, teacher_id, subject_id) select * from unnest($1::text[], $2::text[], $3::text[])",
      [demo.links.map((item) => item.id), demo.links.map((item) => item.teacherId), demo.links.map((item) => subjectIds.get(item.subject) ?? "")],
    );
    const linkClasses = demo.links.flatMap((item) => item.classes.map((classId) => ({ id: item.id, classId })));
    await rows(sql,
      "insert into teacher_subject_classes (teacher_subject_id, class_id) select * from unnest($1::text[], $2::text[])",
      [linkClasses.map((item) => item.id), linkClasses.map((item) => item.classId)],
    );
    await rows(sql,
      `insert into schedule_slots (id, class_id, subject_id, teacher_id, subject_label, teacher_label, room, day_of_week, period)
       select id, class_id, subject_id, teacher_id, subject_label, teacher_label, room, day_of_week::smallint, period::smallint
       from unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::text[], $7::text[], $8::int[], $9::int[])
         as t(id, class_id, subject_id, teacher_id, subject_label, teacher_label, room, day_of_week, period)`,
      [
        demo.slots.map((item) => item.id),
        demo.slots.map((item) => item.classId),
        demo.slots.map((item) => subjectIds.get(item.subject) ?? ""),
        demo.slots.map((item) => item.teacherId),
        demo.slots.map((item) => item.subject),
        demo.slots.map((item) => item.teacher),
        demo.slots.map((item) => item.room),
        demo.slots.map((item) => item.day),
        demo.slots.map((item) => item.period),
      ],
    );
    await sql`
      insert into evaluation_periods (id, name, starts_on, ends_on, published)
      values ('demo-period-t1', 'Voorbeeld trimester', '2026-09-01', '2026-12-20', false)
    `;
    await rows(sql,
      `insert into assessments (id, class_id, subject_id, teacher_id, period_id, title, kind, max_score, weight, assessed_on)
       select id, class_id, subject_id, teacher_id, 'demo-period-t1', title, kind, 20, 1, assessed_on::date
       from unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::text[], $7::text[]) as t(id, class_id, subject_id, teacher_id, title, kind, assessed_on)`,
      [
        demo.tests.map((item) => item.id),
        demo.tests.map((item) => item.classId),
        demo.tests.map((item) => subjectIds.get(item.subject) ?? ""),
        demo.tests.map((item) => item.teacherId),
        demo.tests.map((item) => item.title),
        demo.tests.map((item) => item.kind),
        demo.tests.map((item) => item.date),
      ],
    );
    const scores = demo.tests.flatMap((test) => test.scores.map((entry, index) => ({
      id: `demo-sc-${test.id}-${index}`,
      assessmentId: test.id,
      studentId: entry.studentId,
      score: String(entry.score),
    })));
    await rows(sql,
      `insert into score_entries (id, assessment_id, student_id, score, comment)
       select id, assessment_id, student_id, score::numeric, ''
       from unnest($1::text[], $2::text[], $3::text[], $4::text[]) as t(id, assessment_id, student_id, score)`,
      [scores.map((item) => item.id), scores.map((item) => item.assessmentId), scores.map((item) => item.studentId), scores.map((item) => item.score)],
    );
    return { students: demo.students.length, teachers: demo.teachers.length, classes: demo.classes.length, slots: demo.slots.length, scores: demo.tests.length };
}

export const loadDemoSchool = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    return installDemoSchool(sql);
  });

export const wipeDemoSchool = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const before = await sql<{ total: number }>`
      select (select count(*) from students where id like 'demo-%') + (select count(*) from teachers where id like 'demo-%') as total
    `;
    await clearDemo(sql);
    return { removed: Number(before[0]?.total ?? 0) };
  });

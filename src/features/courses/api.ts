import { createServerFn } from "@tanstack/react-start";
import type { CourseCard, CourseRoom, QuizPaper, QuizQuestion } from "@/features/courses/types";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { readLens } from "@/features/preview/lens";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Sql } from "@/lib/db";

type Viewer = {
  userId: string;
  isAdmin: boolean;
  teacherId: string | null;
  studentId: string | null;
};

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().slice(0, max);
}

function nowStamp(): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Brussels",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date()).replace(" ", "T");
}

function todayIso(): string {
  return nowStamp().slice(0, 10);
}

function day(value: string | Date | null | undefined): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function num(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function fold(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

type CourseKey =
  | { kind: "class"; classId: string; subjectId: string }
  | { kind: "shared"; teacherId: string; subjectId: string; grade: string };

type Owned = {
  class_id: string | null;
  subject_id: string;
  audience: string;
  owner_teacher_id: string;
  grade: string;
};

type Place = { classId: string | null; subjectId: string; ownerId: string; audience: "class" | "shared"; grade: string };

function yearLabel(grade: string): string {
  const value = grade.trim();
  if (!value) return "Zonder jaar";
  if (value === "1") return "1ste jaar";
  if (/^\d+$/.test(value)) return `${value}de jaar`;
  return value;
}

export function splitCourse(id: string): CourseKey | null {
  if (id.startsWith("gedeeld~")) {
    const parts = id.slice("gedeeld~".length).split("~");
    if (parts.length < 2 || !parts[0] || !parts[1]) return null;
    const token = parts.slice(2).join("~");
    const grade = !token || token === "-" ? "" : decodeURIComponent(token);
    return { kind: "shared", teacherId: parts[0], subjectId: parts[1], grade };
  }
  const cut = id.indexOf("~");
  if (cut < 1 || cut === id.length - 1) return null;
  return { kind: "class", classId: id.slice(0, cut), subjectId: id.slice(cut + 1) };
}

function courseKey(id: string): CourseKey {
  const key = splitCourse(id);
  if (!key) throw new Error("Dit vak bestaat niet.");
  return key;
}

function fileOf(name: unknown, mime: unknown, content: unknown): { name: string; mime: string; content: string } | null {
  if (typeof content !== "string" || !content) return null;
  const raw = content.includes(",") ? content.slice(content.indexOf(",") + 1) : content;
  if (raw.length > 600_000) throw new Error("Het bestand is te groot (maximaal ongeveer 400 KB).");
  return { name: plain(name, 140) || "bestand", mime: plain(mime, 80) || "application/octet-stream", content: raw };
}

async function viewerOf(sql: Sql, userId: string): Promise<Viewer> {
  const lens = await readLens(sql, userId);
  if (lens?.kind === "student") return { userId, isAdmin: false, teacherId: null, studentId: lens.personId };
  if (lens?.kind === "parent") return { userId, isAdmin: false, teacherId: null, studentId: lens.studentId || null };
  if (lens?.kind === "teacher") return { userId, isAdmin: false, teacherId: lens.personId, studentId: null };
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  const teachers = await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`;
  const students = await sql<{ id: string }>`select id from students where user_id = ${userId} limit 1`;
  return { userId, isAdmin: Boolean(admin[0]), teacherId: teachers[0]?.id ?? null, studentId: students[0]?.id ?? null };
}

async function teaches(sql: Sql, teacherId: string, classId: string, subjectId: string): Promise<boolean> {
  const rows = await sql<{ id: string }>`
    select ts.id from teacher_subjects ts
    join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
    where ts.teacher_id = ${teacherId} and ts.subject_id = ${subjectId} and tsc.class_id = ${classId}
    limit 1
  `;
  return Boolean(rows[0]);
}

async function inClass(sql: Sql, viewer: Viewer, classId: string): Promise<boolean> {
  if (viewer.studentId) {
    const rows = await sql<{ id: string }>`select id from students where id = ${viewer.studentId} and class_id = ${classId} limit 1`;
    if (rows[0]) return true;
  }
  const kids = await sql<{ id: string }>`
    select s.id from students s
    join guardians g on g.student_id = s.id
    where g.user_id = ${viewer.userId} and s.class_id = ${classId}
    limit 1
  `;
  return Boolean(kids[0]);
}

async function access(sql: Sql, viewer: Viewer, classId: string, subjectId: string): Promise<"edit" | "read" | null> {
  if (viewer.isAdmin || (viewer.teacherId && await teaches(sql, viewer.teacherId, classId, subjectId))) return "edit";
  if (await inClass(sql, viewer, classId)) return "read";
  return null;
}

async function classesOf(sql: Sql, teacherId: string, subjectId: string, grade?: string): Promise<{ id: string; name: string }[]> {
  if (!teacherId) return [];
  if (grade === undefined) {
    return sql<{ id: string; name: string }>`
      select distinct c.id, c.name
      from teacher_subject_classes tsc
      join teacher_subjects ts on ts.id = tsc.teacher_subject_id
      join school_classes c on c.id = tsc.class_id and c.closed_on = ''
      where ts.teacher_id = ${teacherId} and ts.subject_id = ${subjectId}
      order by c.name
    `;
  }
  return sql<{ id: string; name: string }>`
    select distinct c.id, c.name
    from teacher_subject_classes tsc
    join teacher_subjects ts on ts.id = tsc.teacher_subject_id
    join school_classes c on c.id = tsc.class_id and c.closed_on = ''
    where ts.teacher_id = ${teacherId} and ts.subject_id = ${subjectId} and coalesce(c.grade, '') = ${grade}
    order by c.name
  `;
}

async function teachersOf(sql: Sql, classId: string, subjectId: string): Promise<string[]> {
  const rows = await sql<{ teacher_id: string }>`
    select distinct ts.teacher_id
    from teacher_subjects ts
    join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
    where ts.subject_id = ${subjectId} and tsc.class_id = ${classId}
  `;
  return rows.map((row) => row.teacher_id);
}

async function canEditRow(sql: Sql, viewer: Viewer, row: Owned): Promise<boolean> {
  if (viewer.isAdmin) return true;
  if (!viewer.teacherId) return false;
  if (row.owner_teacher_id && row.owner_teacher_id === viewer.teacherId) return true;
  if (row.audience === "shared") {
    const mine = await classesOf(sql, viewer.teacherId, row.subject_id, row.grade || "");
    const owned = await classesOf(sql, row.owner_teacher_id, row.subject_id, row.grade || "");
    return mine.some((klas) => owned.some((other) => other.id === klas.id));
  }
  if (!row.class_id) return false;
  return teaches(sql, viewer.teacherId, row.class_id, row.subject_id);
}

async function canReadRow(sql: Sql, viewer: Viewer, row: Owned): Promise<boolean> {
  if (await canEditRow(sql, viewer, row)) return true;
  if (row.audience === "shared") {
    const classes = await classesOf(sql, row.owner_teacher_id, row.subject_id, row.grade || "");
    for (const klas of classes) {
      if (await inClass(sql, viewer, klas.id)) return true;
    }
    return false;
  }
  if (!row.class_id) return false;
  return inClass(sql, viewer, row.class_id);
}

async function placeOf(sql: Sql, viewer: Viewer, key: CourseKey, share: boolean): Promise<Place> {
  if (key.kind === "shared") {
    if (!viewer.isAdmin && viewer.teacherId !== key.teacherId) throw new Error("Dit gedeelde vak is niet van jou.");
    const classes = await classesOf(sql, key.teacherId, key.subjectId, key.grade);
    if (classes.length === 0) throw new Error("Dit vak hangt nog aan geen enkele klas in dit jaar.");
    return { classId: null, subjectId: key.subjectId, ownerId: key.teacherId, audience: "shared", grade: key.grade };
  }
  if ((await access(sql, viewer, key.classId, key.subjectId)) !== "edit") throw new Error("Enkel de leerkracht van dit vak kan dit wijzigen.");
  const ownerId = viewer.teacherId ?? "";
  const grades = await sql<{ grade: string }>`select coalesce(grade, '') as grade from school_classes where id = ${key.classId} limit 1`;
  const grade = grades[0]?.grade ?? "";
  if (share && ownerId) return { classId: null, subjectId: key.subjectId, ownerId, audience: "shared", grade };
  return { classId: key.classId, subjectId: key.subjectId, ownerId, audience: "class", grade };
}

export const getMyCourses = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<CourseCard[]> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await viewerOf(sql, context.userId);
    const rows = await sql<{ subject_id: string; subject: string; class_id: string; class_name: string; grade: string; teacher_id: string }>`
      select distinct s.id as subject_id, s.name as subject, c.id as class_id, c.name as class_name, coalesce(c.grade, '') as grade, ts.teacher_id
      from teacher_subject_classes tsc
      join teacher_subjects ts on ts.id = tsc.teacher_subject_id
      join subjects s on s.id = ts.subject_id
      join school_classes c on c.id = tsc.class_id and c.closed_on = ''
      where ${viewer.isAdmin}
         or (${viewer.teacherId}::text is not null and ts.teacher_id = ${viewer.teacherId})
         or c.id in (
           select class_id from students
           where (${viewer.studentId}::text is not null and id = ${viewer.studentId})
              or id in (select student_id from guardians where user_id = ${viewer.userId})
         )
      order by s.name, c.name
    `;
    const cards: CourseCard[] = [];
    const grouped = viewer.teacherId && !viewer.studentId;
    if (grouped && viewer.teacherId) {
      const bySubject = new Map<string, typeof rows>();
      for (const row of rows) {
        if (row.teacher_id !== viewer.teacherId) continue;
        const bucket = `${row.subject_id}~${row.grade}`;
        const list = bySubject.get(bucket) ?? [];
        list.push(row);
        bySubject.set(bucket, list);
      }
      for (const [, list] of bySubject) {
        const names = [...new Set(list.map((row) => row.class_name))].sort((a, b) => a.localeCompare(b, "nl"));
        const grade = list[0].grade;
        cards.push({
          id: `gedeeld~${viewer.teacherId}~${list[0].subject_id}~${encodeURIComponent(grade || "-")}`,
          name: list[0].subject,
          groupLabel: `${yearLabel(grade)} · ${names.join(" · ")}`,
          shared: true,
        });
      }
    }
    const classCards = new Map<string, CourseCard>();
    for (const row of rows) {
      if (grouped && row.teacher_id === viewer.teacherId) continue;
      const id = `${row.class_id}~${row.subject_id}`;
      if (!classCards.has(id)) classCards.set(id, { id, name: row.subject, groupLabel: row.class_name, shared: false });
    }
    cards.push(...classCards.values());
    cards.sort((a, b) => a.name.localeCompare(b.name, "nl") || a.groupLabel.localeCompare(b.groupLabel, "nl"));
    return cards;
  });

export const getCourseRoom = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((courseId: string) => ({ courseId, key: courseKey(courseId) }))
  .handler(async ({ context, data }): Promise<CourseRoom> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await viewerOf(sql, context.userId);
    const key = data.key;
    let classIds: string[] = [];
    let teacherIds: string[] = [];
    let subjectId = "";
    let title = "";
    let coverage = "";
    let canEdit = false;
    let shared = false;
    let multi = false;
    let grade = "";
    if (key.kind === "shared") {
      if (!viewer.isAdmin && viewer.teacherId !== key.teacherId) throw new Error("Je zit niet in dit vak.");
      const classes = await classesOf(sql, key.teacherId, key.subjectId, key.grade);
      if (classes.length === 0) throw new Error("Dit vak hangt nog aan geen enkele klas in dit jaar.");
      const subject = await sql<{ name: string }>`select name from subjects where id = ${key.subjectId} limit 1`;
      if (!subject[0]) throw new Error("Dit vak bestaat niet.");
      classIds = classes.map((klas) => klas.id);
      teacherIds = [key.teacherId];
      subjectId = key.subjectId;
      grade = key.grade;
      title = `${subject[0].name} · ${yearLabel(grade)}`;
      coverage = classes.map((klas) => klas.name).join(" · ");
      canEdit = true;
      shared = true;
      multi = classes.length > 1;
    } else {
      const level = await access(sql, viewer, key.classId, key.subjectId);
      if (!level) throw new Error("Je zit niet in dit vak.");
      const names = await sql<{ subject: string; class_name: string; grade: string }>`
        select s.name as subject, c.name as class_name, coalesce(c.grade, '') as grade
        from subjects s, school_classes c
        where s.id = ${key.subjectId} and c.id = ${key.classId}
      `;
      if (!names[0]) throw new Error("Dit vak bestaat niet.");
      classIds = [key.classId];
      teacherIds = await teachersOf(sql, key.classId, key.subjectId);
      subjectId = key.subjectId;
      grade = names[0].grade;
      title = `${names[0].subject} · ${names[0].class_name}`;
      coverage = `${yearLabel(grade)} · ${names[0].class_name}`;
      canEdit = level === "edit";
      shared = false;
      multi = viewer.teacherId ? (await classesOf(sql, viewer.teacherId, subjectId, grade)).length > 1 : false;
    }
    const today = todayIso();
    const child = viewer.studentId
      ? [{ id: viewer.studentId }]
      : await sql<{ id: string }>`
          select s.id from students s
          join guardians g on g.student_id = s.id
          where g.user_id = ${viewer.userId} and s.class_id = any(${classIds}::text[])
          limit 1
        `;
    const focusId = child[0]?.id ?? "";
    const focusClassRows = focusId
      ? await sql<{ class_id: string }>`select class_id from students where id = ${focusId} limit 1`
      : [];
    const focusClass = focusClassRows[0]?.class_id ?? "";
    const posts = await sql<{ id: string; title: string; body: string; created_at: string | Date }>`
      select id, title, body, created_at from course_posts
      where subject_id = ${subjectId}
        and (
          (audience <> 'shared' and class_id = any(${classIds}::text[]))
          or (audience = 'shared' and owner_teacher_id = any(${teacherIds}::text[]) and grade = ${grade})
        )
      order by created_at desc limit 30
    `;
    const folders = await sql<{ id: string; parent_id: string | null; name: string; visible_from: string | Date | null }>`
      select id, parent_id, name, visible_from from course_folders
      where subject_id = ${subjectId}
        and (
          (audience <> 'shared' and class_id = any(${classIds}::text[]) and (owner_teacher_id = '' or owner_teacher_id = any(${teacherIds}::text[])))
          or (audience = 'shared' and owner_teacher_id = any(${teacherIds}::text[]) and grade = ${grade})
        )
      order by name
    `;
    const visible = new Set(folders.filter((folder) => canEdit || !folder.visible_from || day(folder.visible_from) <= today).map((folder) => folder.id));
    const files = await sql<{ id: string; folder_id: string; name: string; link_url: string }>`
      select f.id, f.folder_id, f.name, f.link_url
      from course_files f
      join course_folders d on d.id = f.folder_id
      where d.subject_id = ${subjectId}
        and (
          (d.audience <> 'shared' and d.class_id = any(${classIds}::text[]) and (d.owner_teacher_id = '' or d.owner_teacher_id = any(${teacherIds}::text[])))
          or (d.audience = 'shared' and d.owner_teacher_id = any(${teacherIds}::text[]) and d.grade = ${grade})
        )
      order by f.name
    `;
    const linkRows = await sql<{ id: string; title: string; url: string; note: string }>`
      select id, title, url, note from course_links
      where subject_id = ${subjectId}
        and (
          (audience <> 'shared' and class_id = any(${classIds}::text[]))
          or (audience = 'shared' and owner_teacher_id = any(${teacherIds}::text[]) and grade = ${grade})
        )
      order by created_at desc
    `;
    const tasks = await sql<{ id: string; title: string; instructions: string; due_at: string; group_work: boolean; max_score: number | string; file_name: string }>`
      select id, title, instructions, due_at, group_work, max_score, file_name from course_tasks
      where subject_id = ${subjectId}
        and (
          (audience <> 'shared' and class_id = any(${classIds}::text[]) and (owner_teacher_id = '' or owner_teacher_id = any(${teacherIds}::text[])))
          or (audience = 'shared' and owner_teacher_id = any(${teacherIds}::text[]) and grade = ${grade})
        )
      order by due_at
    `;
    const submissions = await sql<{ id: string; task_id: string; student_id: string; class_id: string; class_name: string; first_name: string; last_name: string; file_name: string; submitted_at: string; late: boolean; feedback: string; score: number | string | null; return_name: string }>`
      select u.id, u.task_id, u.student_id, s.class_id, c.name as class_name, s.first_name, s.last_name, u.file_name, u.submitted_at, u.late, u.feedback, u.score, u.return_name
      from course_submissions u
      join students s on s.id = u.student_id
      join school_classes c on c.id = s.class_id
      join course_tasks t on t.id = u.task_id
      where t.subject_id = ${subjectId}
        and (
          (t.audience <> 'shared' and t.class_id = any(${classIds}::text[]) and (t.owner_teacher_id = '' or t.owner_teacher_id = any(${teacherIds}::text[])))
          or (t.audience = 'shared' and t.owner_teacher_id = any(${teacherIds}::text[]) and t.grade = ${grade})
        )
    `;
    const quizzes = await sql<{ id: string; title: string; mode: string; minutes: number | null; questions: string }>`
      select id, title, mode, minutes, questions from course_quizzes
      where subject_id = ${subjectId}
        and (
          (audience <> 'shared' and class_id = any(${classIds}::text[]) and (owner_teacher_id = '' or owner_teacher_id = any(${teacherIds}::text[])))
          or (audience = 'shared' and owner_teacher_id = any(${teacherIds}::text[]) and grade = ${grade})
        )
      order by title
    `;
    const attempts = await sql<{ quiz_id: string; student_id: string; score: number | string; max_score: number | string }>`
      select a.quiz_id, a.student_id, a.score, a.max_score
      from course_attempts a
      join course_quizzes q on q.id = a.quiz_id
      where q.subject_id = ${subjectId}
        and a.student_id = ${focusId}
        and (
          (q.audience <> 'shared' and q.class_id = any(${classIds}::text[]) and (q.owner_teacher_id = '' or q.owner_teacher_id = any(${teacherIds}::text[])))
          or (q.audience = 'shared' and q.owner_teacher_id = any(${teacherIds}::text[]) and q.grade = ${grade})
        )
    `;
    const teachers = await sql<{ first_name: string; last_name: string }>`
      select distinct t.first_name, t.last_name
      from teachers t
      join teacher_subjects ts on ts.teacher_id = t.id
      join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
      where ts.subject_id = ${subjectId} and tsc.class_id = any(${classIds}::text[])
      order by t.last_name
    `;
    const students = await sql<{ first_name: string; last_name: string; class_name: string }>`
      select s.first_name, s.last_name, c.name as class_name
      from students s
      join school_classes c on c.id = s.class_id
      where s.class_id = any(${classIds}::text[])
      order by c.name, s.last_name, s.first_name
    `;
    const shownFiles = files.filter((file) => visible.has(file.folder_id));
    return {
      id: data.courseId,
      title,
      coverage,
      shared,
      multi,
      canEdit,
      canHandIn: Boolean(viewer.studentId),
      posts: posts.map((row) => ({ id: row.id, title: row.title, body: row.body, at: String(row.created_at).slice(0, 16).replace("T", " ") })),
      folders: folders.filter((folder) => visible.has(folder.id)).map((folder) => ({
        id: folder.id,
        parentId: folder.parent_id,
        name: folder.name,
        visibleFrom: day(folder.visible_from),
        hidden: Boolean(folder.visible_from) && day(folder.visible_from) > today,
      })),
      files: shownFiles.filter((file) => !file.link_url).map((file) => ({ id: file.id, folderId: file.folder_id, name: file.name, link: "" })),
      links: [
        ...linkRows.map((row) => ({ id: row.id, title: row.title, url: row.url, note: row.note })),
        ...shownFiles.filter((file) => file.link_url).map((file) => ({ id: file.id, title: file.name, url: file.link_url, note: "" })),
      ],
      tasks: tasks.map((task) => {
        const rows = submissions.filter((item) => item.task_id === task.id);
        const mineRow = rows.find((item) => item.student_id === focusId) ?? (task.group_work && focusClass ? rows.find((item) => item.class_id === focusClass) : undefined);
        return {
          id: task.id,
          title: task.title,
          instructions: task.instructions,
          dueAt: task.due_at,
          groupWork: task.group_work,
          maxScore: num(task.max_score) ?? 20,
          hasFile: Boolean(task.file_name),
          mine: mineRow ? hand(mineRow) : null,
          inbox: canEdit ? rows.map((item) => ({
            id: item.id,
            studentId: item.student_id,
            name: `${item.first_name} ${item.last_name}`,
            className: item.class_name,
            at: item.submitted_at,
            late: item.late,
            fileName: item.file_name,
            feedback: item.feedback,
            score: num(item.score),
          })) : [],
        };
      }),
      quizzes: quizzes.map((quiz) => {
        const attempt = attempts.find((item) => item.quiz_id === quiz.id);
        let count = 0;
        try { count = (JSON.parse(quiz.questions) as unknown[]).length; } catch { count = 0; }
        return {
          id: quiz.id,
          title: quiz.title,
          mode: quiz.mode === "exam" ? "exam" : "practice",
          minutes: quiz.minutes,
          questions: count,
          attempt: attempt ? { score: num(attempt.score) ?? 0, max: num(attempt.max_score) ?? 0 } : null,
        };
      }),
      people: [
        ...teachers.map((row) => ({ name: `${row.first_name} ${row.last_name}`, kind: "teacher" as const, detail: "Leerkracht" })),
        ...students.map((row) => ({ name: `${row.first_name} ${row.last_name}`, kind: "student" as const, detail: row.class_name })),
      ],
    };
  });

function hand(row: { id: string; submitted_at: string; late: boolean; file_name: string; feedback: string; score: number | string | null; return_name: string }) {
  return { id: row.id, at: row.submitted_at, late: row.late, fileName: row.file_name, feedback: row.feedback, score: num(row.score), hasReturn: Boolean(row.return_name) };
}

async function openDb(userId: string) {
  await ensureSchoolSchema();
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  return { sql, viewer: await viewerOf(sql, userId) };
}

export const saveCoursePost = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { courseId: string; title: string; body: string; share?: boolean }) => {
    const title = plain(input.title, 120);
    if (title.length < 2) throw new Error("Geef het nieuws een titel.");
    return { key: courseKey(input.courseId), title, body: plain(input.body, 2000), share: Boolean(input.share) };
  })
  .handler(async ({ context, data }) => {
    const { sql, viewer } = await openDb(context.userId);
    const place = await placeOf(sql, viewer, data.key, data.share);
    await sql`
      insert into course_posts (id, class_id, subject_id, title, body, owner_teacher_id, audience, grade)
      values (${crypto.randomUUID()}, ${place.classId}, ${place.subjectId}, ${data.title}, ${data.body}, ${place.ownerId}, ${place.audience}, ${place.grade})
    `;
  });

export const saveCourseFolder = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { courseId: string; parentId?: string; name: string; visibleFrom?: string; share?: boolean }) => {
    const name = plain(input.name, 80);
    if (name.length < 1) throw new Error("Geef de map een naam.");
    const visibleFrom = typeof input.visibleFrom === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.visibleFrom) ? input.visibleFrom : "";
    return { key: courseKey(input.courseId), parentId: plain(input.parentId, 80), name, visibleFrom, share: Boolean(input.share) };
  })
  .handler(async ({ context, data }) => {
    const { sql, viewer } = await openDb(context.userId);
    let place = await placeOf(sql, viewer, data.key, data.share);
    if (data.parentId) {
      const parents = await sql<Owned>`select class_id, subject_id, audience, owner_teacher_id, grade from course_folders where id = ${data.parentId} limit 1`;
      if (!parents[0] || !(await canEditRow(sql, viewer, parents[0]))) throw new Error("Die map bestaat niet.");
      place = { classId: parents[0].class_id, subjectId: parents[0].subject_id, ownerId: parents[0].owner_teacher_id, audience: parents[0].audience === "shared" ? "shared" : "class", grade: parents[0].grade || "" };
    }
    await sql`
      insert into course_folders (id, class_id, subject_id, parent_id, name, visible_from, owner_teacher_id, audience, grade)
      values (${crypto.randomUUID()}, ${place.classId}, ${place.subjectId}, ${data.parentId || null}, ${data.name}, ${data.visibleFrom || null}, ${place.ownerId}, ${place.audience}, ${place.grade})
    `;
  });

async function folderFor(sql: Sql, place: Place): Promise<string> {
  const existing = await sql<{ id: string }>`
    select id from course_folders
    where subject_id = ${place.subjectId}
      and name = 'Documenten'
      and parent_id is null
      and audience = ${place.audience}
      and owner_teacher_id = ${place.ownerId}
      and class_id is not distinct from ${place.classId}
      and grade = ${place.grade}
    limit 1
  `;
  if (existing[0]) return existing[0].id;
  const id = crypto.randomUUID();
  await sql`
    insert into course_folders (id, class_id, subject_id, parent_id, name, visible_from, owner_teacher_id, audience, grade)
    values (${id}, ${place.classId}, ${place.subjectId}, null, 'Documenten', null, ${place.ownerId}, ${place.audience}, ${place.grade})
  `;
  return id;
}

export const saveCourseFile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { courseId?: string; folderId?: string; name?: string; mime?: string; content?: string; share?: boolean }) => {
    const file = fileOf(input.name, input.mime, input.content);
    if (!file) throw new Error("Kies een document om te uploaden.");
    const folderId = plain(input.folderId, 80);
    if (!folderId && !input.courseId) throw new Error("Kies eerst een vak.");
    return { key: input.courseId ? courseKey(input.courseId) : null, folderId, file, share: Boolean(input.share) };
  })
  .handler(async ({ context, data }) => {
    const { sql, viewer } = await openDb(context.userId);
    let folderId = data.folderId;
    if (folderId) {
      const folders = await sql<Owned>`select class_id, subject_id, audience, owner_teacher_id, coalesce(grade, '') as grade from course_folders where id = ${folderId} limit 1`;
      if (!folders[0] || !(await canEditRow(sql, viewer, folders[0]))) throw new Error("Die map bestaat niet.");
    } else if (data.key) {
      folderId = await folderFor(sql, await placeOf(sql, viewer, data.key, data.share));
    }
    if (!folderId) throw new Error("Kies eerst een map.");
    await sql`
      insert into course_files (id, folder_id, name, mime, content, link_url)
      values (${crypto.randomUUID()}, ${folderId}, ${data.file.name}, ${data.file.mime}, ${data.file.content}, '')
    `;
  });

export const saveCourseLink = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { courseId: string; title: string; url: string; note?: string; share?: boolean }) => {
    const title = plain(input.title, 140);
    const url = plain(input.url, 400);
    if (title.length < 2) throw new Error("Geef de link een naam.");
    if (!/^https?:\/\//.test(url)) throw new Error("De link moet met http:// of https:// beginnen.");
    return { key: courseKey(input.courseId), title, url, note: plain(input.note, 300), share: input.share !== false };
  })
  .handler(async ({ context, data }) => {
    const { sql, viewer } = await openDb(context.userId);
    const place = await placeOf(sql, viewer, data.key, data.share);
    await sql`
      insert into course_links (id, class_id, subject_id, owner_teacher_id, audience, title, url, note, grade)
      values (${crypto.randomUUID()}, ${place.classId}, ${place.subjectId}, ${place.ownerId}, ${place.audience}, ${data.title}, ${data.url}, ${data.note}, ${place.grade})
    `;
  });

export const saveCourseTask = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { courseId: string; title: string; instructions: string; dueAt: string; groupWork?: boolean; maxScore?: number; fileName?: string; fileMime?: string; fileBase64?: string; share?: boolean }) => {
    const title = plain(input.title, 140);
    if (title.length < 2) throw new Error("Geef de opdracht een titel.");
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input.dueAt ?? "")) throw new Error("Kies een deadline met uur.");
    const maxScore = Number(input.maxScore ?? 20);
    if (!Number.isFinite(maxScore) || maxScore <= 0 || maxScore > 100) throw new Error("De maximumscore ligt tussen 1 en 100.");
    return { key: courseKey(input.courseId), title, instructions: plain(input.instructions, 2000), dueAt: input.dueAt, groupWork: Boolean(input.groupWork), maxScore, file: fileOf(input.fileName, input.fileMime, input.fileBase64), share: input.share !== false };
  })
  .handler(async ({ context, data }) => {
    const { sql, viewer } = await openDb(context.userId);
    const place = await placeOf(sql, viewer, data.key, data.share);
    const classes = place.audience === "shared"
      ? await classesOf(sql, place.ownerId, place.subjectId, place.grade)
      : [{ id: place.classId ?? "", name: "" }];
    const taskId = crypto.randomUUID();
    let planId = "";
    for (const klas of classes) {
      if (!klas.id) continue;
      const id = crypto.randomUUID();
      if (!planId) planId = id;
      await sql`
        insert into planner_items (id, class_id, title, body, due_on, created_by, kind, occurs_on, homework, link_url, teacher_id)
        values (${id}, ${klas.id}, ${data.title}, ${data.instructions}, ${data.dueAt.slice(0, 10)}, ${context.userId}, 'task', ${data.dueAt.slice(0, 10)}, ${data.instructions}, ${`/vak/${klas.id}~${place.subjectId}`}, ${place.ownerId || viewer.teacherId})
      `;
    }
    await sql`
      insert into course_tasks (id, class_id, subject_id, title, instructions, due_at, group_work, max_score, file_name, file_mime, file_content, planner_item_id, created_by, owner_teacher_id, audience, grade)
      values (${taskId}, ${place.classId}, ${place.subjectId}, ${data.title}, ${data.instructions}, ${data.dueAt}, ${data.groupWork}, ${data.maxScore}, ${data.file?.name ?? ""}, ${data.file?.mime ?? ""}, ${data.file?.content ?? ""}, ${planId || null}, ${context.userId}, ${place.ownerId}, ${place.audience}, ${place.grade})
    `;
  });

export const handInTask = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { taskId: string; fileName: string; fileMime: string; fileBase64: string }) => {
    const file = fileOf(input.fileName, input.fileMime, input.fileBase64);
    if (!file || !plain(input.taskId, 80)) throw new Error("Kies het bestand dat je inlevert.");
    return { taskId: plain(input.taskId, 80), file };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await viewerOf(sql, context.userId);
    if (!viewer.studentId) throw new Error("Enkel een leerling kan inleveren.");
    const tasks = await sql<Owned & { id: string; due_at: string; group_work: boolean }>`
      select id, class_id, subject_id, audience, owner_teacher_id, coalesce(grade, '') as grade, due_at, group_work from course_tasks where id = ${data.taskId} limit 1
    `;
    const task = tasks[0];
    if (!task || !(await canReadRow(sql, viewer, task))) throw new Error("Deze opdracht is niet van jouw klas.");
    const pupil = await sql<{ class_id: string }>`select class_id from students where id = ${viewer.studentId} limit 1`;
    if (task.group_work && pupil[0]) {
      const existing = await sql<{ student_id: string }>`
        select u.student_id from course_submissions u
        join students s on s.id = u.student_id
        where u.task_id = ${task.id} and s.class_id = ${pupil[0].class_id}
        limit 1
      `;
      if (existing[0] && existing[0].student_id !== viewer.studentId) throw new Error("Een klasgenoot heeft de groepsopdracht al ingeleverd.");
    }
    const late = nowStamp() > task.due_at;
    await sql`
      insert into course_submissions (id, task_id, student_id, file_name, file_mime, file_content, submitted_at, late)
      values (${crypto.randomUUID()}, ${task.id}, ${viewer.studentId}, ${data.file.name}, ${data.file.mime}, ${data.file.content}, ${nowStamp()}, ${late})
      on conflict (task_id, student_id) do update
      set file_name = excluded.file_name, file_mime = excluded.file_mime, file_content = excluded.file_content, submitted_at = excluded.submitted_at, late = excluded.late
    `;
  });

export const reviewTask = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { submissionId: string; feedback: string; score?: number | null; fileName?: string; fileMime?: string; fileBase64?: string }) => {
    const score = input.score === null || input.score === undefined || input.score === ("" as never) ? null : Number(input.score);
    if (score !== null && (!Number.isFinite(score) || score < 0 || score > 100)) throw new Error("Het cijfer klopt niet.");
    return { submissionId: plain(input.submissionId, 80), feedback: plain(input.feedback, 2000), score, file: fileOf(input.fileName, input.fileMime, input.fileBase64) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<Owned & { id: string; student_id: string; student_class: string; title: string; max_score: number | string; group_work: boolean; subject: string }>`
      select u.id, t.class_id, t.subject_id, t.audience, t.owner_teacher_id, coalesce(t.grade, '') as grade, u.student_id, st.class_id as student_class, t.title, t.max_score, t.group_work, s.name as subject
      from course_submissions u
      join course_tasks t on t.id = u.task_id
      join subjects s on s.id = t.subject_id
      join students st on st.id = u.student_id
      where u.id = ${data.submissionId} limit 1
    `;
    const row = rows[0];
    if (!row) throw new Error("Die inzending bestaat niet.");
    const viewer = await viewerOf(sql, context.userId);
    if (!(await canEditRow(sql, viewer, row))) throw new Error("Enkel de leerkracht van dit vak kan dit wijzigen.");
    await sql`
      update course_submissions
      set feedback = ${data.feedback}, score = ${data.score}
      where id = ${row.id}
    `;
    if (data.file) {
      await sql`
        update course_submissions
        set return_name = ${data.file.name}, return_mime = ${data.file.mime}, return_content = ${data.file.content}
        where id = ${row.id}
      `;
    }
    if (data.score === null) return;
    const classId = row.student_class || row.class_id;
    const targets = row.group_work && classId
      ? await sql<{ id: string }>`select id from students where class_id = ${classId}`
      : [{ id: row.student_id }];
    const period = await sql<{ id: string }>`
      select id from evaluation_periods
      where starts_on <= current_date and ends_on >= current_date
      order by starts_on desc limit 1
    `;
    const periodId = period[0]?.id ?? (await sql<{ id: string }>`select id from evaluation_periods order by starts_on desc limit 1`)[0]?.id ?? "";
    const assessmentId = `course-${row.id.slice(0, 24)}`;
    if (periodId) {
      await sql`
        insert into assessments (id, class_id, subject_id, teacher_id, period_id, title, kind, max_score, weight, assessed_on)
        values (${assessmentId}, ${classId}, ${row.subject_id}, ${viewer.teacherId ?? row.owner_teacher_id}, ${periodId}, ${row.title}, 'task', ${num(row.max_score) ?? 20}, 1, ${todayIso()})
        on conflict (id) do update set title = excluded.title, max_score = excluded.max_score
      `;
    }
    for (const target of targets) {
      if (periodId) {
        await sql`
          insert into score_entries (id, assessment_id, student_id, score, comment)
          values (${crypto.randomUUID()}, ${assessmentId}, ${target.id}, ${data.score}, ${data.feedback})
          on conflict (assessment_id, student_id) do update set score = excluded.score, comment = excluded.comment, status = '', letter = ''
        `;
      }
    }
    if (periodId) {
      const { recordAudit } = await import("@/features/audit/log");
      await recordAudit(sql, {
        actorId: context.userId,
        area: "punten",
        action: "taak",
        target: row.subject,
        detail: `${row.title}: ${data.score}/${num(row.max_score) ?? 20}`,
      });
    }
  });

function questionsOf(value: unknown): QuizQuestion[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 20) throw new Error("Voeg 1 tot 20 vragen toe.");
  return value.map((item, index) => {
    const row = item as Partial<QuizQuestion> & { choices?: string[]; pairs?: { left: string; right: string }[] };
    const prompt = plain(row.prompt, 400);
    if (!prompt) throw new Error(`Vraag ${index + 1} is leeg.`);
    const id = plain(row.id, 40) || `q${index + 1}`;
    if (row.kind === "choice") {
      const choices = (row.choices ?? []).map((choice) => plain(choice, 160)).filter(Boolean).slice(0, 6);
      const correct = Number(row.correct);
      if (choices.length < 2 || !Number.isInteger(correct) || correct < 0 || correct >= choices.length) throw new Error(`Meerkeuzevraag ${index + 1} is onvolledig.`);
      return { id, kind: "choice", prompt, choices, correct };
    }
    if (row.kind === "gap") {
      const answer = plain(row.answer, 120);
      if (!answer) throw new Error(`Invulvraag ${index + 1} heeft geen antwoord.`);
      return { id, kind: "gap", prompt, answer };
    }
    if (row.kind === "match") {
      const pairs = (row.pairs ?? []).map((pair) => ({ left: plain(pair.left, 80), right: plain(pair.right, 80) })).filter((pair) => pair.left && pair.right).slice(0, 6);
      if (pairs.length < 2) throw new Error(`Koppelvraag ${index + 1} heeft minstens twee paren nodig.`);
      return { id, kind: "match", prompt, pairs };
    }
    if (row.kind === "open") return { id, kind: "open", prompt };
    throw new Error(`Vraag ${index + 1} heeft een onbekend type.`);
  });
}

function publicQuestions(questions: QuizQuestion[]): QuizQuestion[] {
  return questions.map((question) => {
    if (question.kind === "choice") return { ...question, correct: -1 };
    if (question.kind === "gap") return { ...question, answer: "" };
    if (question.kind === "match") {
      const rights = question.pairs.map((pair) => pair.right).sort(() => Math.random() - 0.5);
      return { ...question, pairs: question.pairs.map((pair, index) => ({ left: pair.left, right: rights[index] ?? "" })) };
    }
    return question;
  });
}

function grade(questions: QuizQuestion[], answers: Record<string, string>): { score: number; max: number } {
  let score = 0;
  let max = 0;
  for (const question of questions) {
    if (question.kind === "open") continue;
    max += 1;
    const given = answers[question.id] ?? "";
    if (question.kind === "choice" && Number(given) === question.correct) score += 1;
    if (question.kind === "gap" && fold(given) === fold(question.answer)) score += 1;
    if (question.kind === "match") {
      const got = given.split("|");
      if (question.pairs.every((pair, index) => fold(got[index] ?? "") === fold(pair.right))) score += 1;
    }
  }
  return { score, max };
}

export const saveQuiz = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { courseId: string; title: string; mode: string; minutes?: number | null; questions: unknown; share?: boolean }) => {
    const title = plain(input.title, 140);
    if (title.length < 2) throw new Error("Geef de oefening een titel.");
    const mode = input.mode === "exam" ? "exam" : "practice";
    const minutes = input.minutes ? Number(input.minutes) : null;
    if (minutes !== null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 180)) throw new Error("De tijdslimiet ligt tussen 1 en 180 minuten.");
    return { key: courseKey(input.courseId), title, mode, minutes, questions: questionsOf(input.questions), share: input.share !== false };
  })
  .handler(async ({ context, data }) => {
    const { sql, viewer } = await openDb(context.userId);
    const place = await placeOf(sql, viewer, data.key, data.share);
    await sql`
      insert into course_quizzes (id, class_id, subject_id, title, mode, minutes, questions, created_by, owner_teacher_id, audience, grade)
      values (${crypto.randomUUID()}, ${place.classId}, ${place.subjectId}, ${data.title}, ${data.mode}, ${data.minutes}, ${JSON.stringify(data.questions)}, ${context.userId}, ${place.ownerId}, ${place.audience}, ${place.grade})
    `;
  });

export const getQuiz = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((quizId: string) => plain(quizId, 80))
  .handler(async ({ context, data }): Promise<QuizPaper> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const quizzes = await sql<Owned & { id: string; title: string; mode: string; minutes: number | null; questions: string }>`
      select id, class_id, subject_id, audience, owner_teacher_id, coalesce(grade, '') as grade, title, mode, minutes, questions from course_quizzes where id = ${data} limit 1
    `;
    const quiz = quizzes[0];
    if (!quiz) throw new Error("Deze oefening bestaat niet.");
    const viewer = await viewerOf(sql, context.userId);
    if (!(await canReadRow(sql, viewer, quiz))) throw new Error("Je zit niet in dit vak.");
    const questions = questionsOf(JSON.parse(quiz.questions));
    const attempts = viewer.studentId
      ? await sql<{ score: number | string; max_score: number | string; answers: string }>`
          select score, max_score, answers from course_attempts where quiz_id = ${quiz.id} and student_id = ${viewer.studentId} limit 1
        `
      : [];
    const attempt = attempts[0];
    const canEdit = await canEditRow(sql, viewer, quiz);
    return {
      id: quiz.id,
      title: quiz.title,
      mode: quiz.mode === "exam" ? "exam" : "practice",
      minutes: quiz.minutes,
      canEdit,
      locked: quiz.mode === "exam" && Boolean(attempt),
      questions: canEdit || attempt ? questions : publicQuestions(questions),
      attempt: attempt ? { score: num(attempt.score) ?? 0, max: num(attempt.max_score) ?? 0, answers: JSON.parse(attempt.answers) as Record<string, string> } : null,
    };
  });

export const submitQuiz = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { quizId: string; answers: Record<string, string> }) => {
    if (!plain(input.quizId, 80) || !input.answers || typeof input.answers !== "object") throw new Error("Antwoorden ontbreken.");
    const answers: Record<string, string> = {};
    for (const [key, value] of Object.entries(input.answers).slice(0, 30)) answers[plain(key, 40)] = plain(value, 500);
    return { quizId: plain(input.quizId, 80), answers };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await viewerOf(sql, context.userId);
    if (!viewer.studentId) throw new Error("Enkel een leerling maakt de oefening.");
    const quizzes = await sql<Owned & { id: string; mode: string; questions: string }>`
      select id, class_id, subject_id, audience, owner_teacher_id, coalesce(grade, '') as grade, mode, questions from course_quizzes where id = ${data.quizId} limit 1
    `;
    const quiz = quizzes[0];
    if (!quiz || !(await canReadRow(sql, viewer, quiz))) throw new Error("Deze oefening is niet van jouw klas.");
    const prior = await sql<{ id: string }>`select id from course_attempts where quiz_id = ${quiz.id} and student_id = ${viewer.studentId} limit 1`;
    if (quiz.mode === "exam" && prior[0]) throw new Error("Deze toets kan maar één keer gemaakt worden.");
    const questions = questionsOf(JSON.parse(quiz.questions));
    const result = grade(questions, data.answers);
    await sql`
      insert into course_attempts (id, quiz_id, student_id, answers, score, max_score)
      values (${crypto.randomUUID()}, ${quiz.id}, ${viewer.studentId}, ${JSON.stringify(data.answers)}, ${result.score}, ${result.max})
      on conflict (quiz_id, student_id) do update
      set answers = excluded.answers, score = excluded.score, max_score = excluded.max_score, finished_at = now()
    `;
    return result;
  });

export const downloadCourseBlob = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { kind: string; id: string }) => {
    if (input.kind !== "file" && input.kind !== "task" && input.kind !== "handin" && input.kind !== "return") throw new Error("Onbekend bestand.");
    return { kind: input.kind, id: plain(input.id, 80) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await viewerOf(sql, context.userId);
    if (data.kind === "file") {
      const rows = await sql<Owned & { name: string; mime: string; content: string; visible_from: string | Date | null }>`
        select f.name, f.mime, f.content, d.class_id, d.subject_id, d.audience, d.owner_teacher_id, coalesce(d.grade, '') as grade, d.visible_from
        from course_files f join course_folders d on d.id = f.folder_id
        where f.id = ${data.id} limit 1
      `;
      const row = rows[0];
      if (!row || !(await canReadRow(sql, viewer, row))) throw new Error("Geen toegang.");
      const hidden = Boolean(row.visible_from) && day(row.visible_from) > todayIso();
      if (hidden && !(await canEditRow(sql, viewer, row))) throw new Error("Deze map is nog verborgen.");
      return { name: row.name, mime: row.mime, content: row.content };
    }
    if (data.kind === "task") {
      const rows = await sql<Owned & { file_name: string; file_mime: string; file_content: string }>`
        select file_name, file_mime, file_content, class_id, subject_id, audience, owner_teacher_id, coalesce(grade, '') as grade from course_tasks where id = ${data.id} limit 1
      `;
      const row = rows[0];
      if (!row || !row.file_name || !(await canReadRow(sql, viewer, row))) throw new Error("Geen toegang.");
      return { name: row.file_name, mime: row.file_mime, content: row.file_content };
    }
    const rows = data.kind === "return"
      ? await sql<Owned & { name: string; mime: string; content: string; student_id: string; group_work: boolean }>`
          select u.return_name as name, u.return_mime as mime, u.return_content as content, u.student_id, t.class_id, t.subject_id, t.audience, t.owner_teacher_id, coalesce(t.grade, '') as grade, t.group_work
          from course_submissions u join course_tasks t on t.id = u.task_id
          where u.id = ${data.id} limit 1
        `
      : await sql<Owned & { name: string; mime: string; content: string; student_id: string; group_work: boolean }>`
          select u.file_name as name, u.file_mime as mime, u.file_content as content, u.student_id, t.class_id, t.subject_id, t.audience, t.owner_teacher_id, coalesce(t.grade, '') as grade, t.group_work
          from course_submissions u join course_tasks t on t.id = u.task_id
          where u.id = ${data.id} limit 1
        `;
    const row = rows[0];
    if (!row || !row.name) throw new Error("Geen bestand.");
    const allowed = await canEditRow(sql, viewer, row);
    const classmate = row.group_work && row.class_id ? await inClass(sql, viewer, row.class_id) : false;
    const sameClassGroup = row.group_work && viewer.studentId
      ? (await sql<{ id: string }>`
          select s.id from students s
          join students me on me.class_id = s.class_id
          where s.id = ${row.student_id} and me.id = ${viewer.studentId}
          limit 1
        `)[0]
      : undefined;
    if (allowed || row.student_id === viewer.studentId || classmate || sameClassGroup) return { name: row.name, mime: row.mime, content: row.content };
    throw new Error("Geen toegang.");
  });

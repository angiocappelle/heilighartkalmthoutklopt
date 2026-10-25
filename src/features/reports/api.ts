import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { readLens } from "@/features/preview/lens";
import { ensureSchoolSchema } from "@/features/profile/schema";
import type { Attest, DeliberationRow, DeliberationSheet, ReportClass, ReportHome, ReportLayout, ReportStudent, ReportSubject } from "@/features/reports/types";
import { reportFigure, ruleFrom, subjectResult, type MarkItem } from "@/features/scores/calc";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

const fallbackLayout: ReportLayout = {
  schoolYear: "2026 – 2027",
  title: "Voortgangsrapport: Dagelijks werk 1",
  footerLeft: "IHH, Kapellensteenweg 190, 2920 Kalmthout | hhartkalmthout.be",
  footerRight: "Vzw KOBA Noorderkempen | Nooittrust 4, 2390 Malle",
  failBelow: 50,
  showHours: true,
  asPercent: true,
  councilLabel: "Klassenraad commentaar:",
  tutorLabel: "Handtekening klassenleraar",
  parentLabel: "Handtekening ouders",
  preset: "classic",
  blocks: "header,vakken,totaal,noot,klassenraad,handtekeningen,voet",
  logo: "",
};

type Viewer = {
  role: ReportHome["role"];
  isAdmin: boolean;
  teacherId: string | null;
  studentId: string | null;
  classId: string | null;
  childId: string | null;
  childClassId: string | null;
};

function logoOf(value: unknown): string {
  if (typeof value !== "string" || value === "") return "";
  if (!value.startsWith("data:image/") || value.length > 500_000) throw new Error("Het logo moet een kleine afbeelding zijn.");
  return value;
}

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").replace(/\r/g, "").slice(0, max).trim();
}

const blockIds = ["header", "vakken", "totaal", "noot", "klassenraad", "handtekeningen", "voet"];

function blocksOf(value: unknown): string {
  const wanted = typeof value === "string" ? value.split(",").map((item) => item.trim()) : [];
  const kept = wanted.filter((item) => blockIds.includes(item));
  for (const id of ["vakken", "totaal"]) {
    if (!kept.includes(id)) kept.push(id);
  }
  return kept.join(",");
}

function num(value: number | string | null | undefined): number {
  const parsed = typeof value === "number" ? value : Number(value ?? NaN);
  return Number.isFinite(parsed) ? parsed : 0;
}

async function readViewer(sql: Sql, userId: string): Promise<Viewer> {
  const lens = await readLens(sql, userId);
  if (lens?.kind === "student") {
    const rows = await sql<{ class_id: string | null }>`select class_id from students where id = ${lens.personId} limit 1`;
    return { role: "student", isAdmin: false, teacherId: null, studentId: lens.personId, classId: rows[0]?.class_id ?? null, childId: null, childClassId: null };
  }
  if (lens?.kind === "teacher") {
    return { role: "teacher", isAdmin: false, teacherId: lens.personId, studentId: null, classId: null, childId: null, childClassId: null };
  }
  if (lens?.kind === "parent") {
    return { role: "parent", isAdmin: false, teacherId: null, studentId: null, classId: null, childId: lens.studentId || null, childClassId: lens.classId };
  }
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  const teachers = await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`;
  const students = await sql<{ id: string; class_id: string | null }>`select id, class_id from students where user_id = ${userId} limit 1`;
  const children = await sql<{ id: string; class_id: string | null }>`
    select s.id, s.class_id from guardians g join students s on s.id = g.student_id where g.user_id = ${userId} order by s.last_name limit 1
  `;
  const isAdmin = Boolean(admin[0]);
  const teacherId = teachers[0]?.id ?? null;
  if (isAdmin) return { role: "admin", isAdmin: true, teacherId, studentId: null, classId: null, childId: null, childClassId: null };
  if (teacherId) return { role: "teacher", isAdmin: false, teacherId, studentId: null, classId: null, childId: null, childClassId: null };
  if (students[0]) return { role: "student", isAdmin: false, teacherId: null, studentId: students[0].id, classId: students[0].class_id, childId: null, childClassId: null };
  if (children[0]) return { role: "parent", isAdmin: false, teacherId: null, studentId: null, classId: null, childId: children[0].id, childClassId: children[0].class_id };
  return { role: "member", isAdmin: false, teacherId: null, studentId: null, classId: null, childId: null, childClassId: null };
}

async function layoutOf(sql: Sql): Promise<ReportLayout> {
  const rows = await sql<{
    school_year: string; title: string; footer_left: string; footer_right: string; fail_below: number;
    show_hours: boolean; as_percent: boolean; council_label: string; tutor_label: string; parent_label: string;
    preset: string; blocks: string; logo: string;
  }>`select school_year, title, footer_left, footer_right, fail_below, show_hours, as_percent, council_label, tutor_label, parent_label, preset, blocks, logo from report_layout where id = 'school'`;
  const row = rows[0];
  if (!row) return fallbackLayout;
  return {
    schoolYear: row.school_year || fallbackLayout.schoolYear,
    title: row.title || fallbackLayout.title,
    footerLeft: row.footer_left || fallbackLayout.footerLeft,
    footerRight: row.footer_right || fallbackLayout.footerRight,
    failBelow: row.fail_below || 50,
    showHours: row.show_hours,
    asPercent: row.as_percent,
    councilLabel: row.council_label || fallbackLayout.councilLabel,
    tutorLabel: row.tutor_label || fallbackLayout.tutorLabel,
    parentLabel: row.parent_label || fallbackLayout.parentLabel,
    preset: row.preset === "compact" ? "compact" : "classic",
    blocks: row.blocks || fallbackLayout.blocks,
    logo: typeof row.logo === "string" && row.logo.startsWith("data:image/") ? row.logo : "",
  };
}

async function classRows(sql: Sql): Promise<ReportClass[]> {
  const classes = await sql<{ id: string; name: string; grade: string }>`select id, name, grade from school_classes where closed_on = '' order by name`;
  const tutors = await sql<{ class_id: string; slot: number; teacher_id: string; first_name: string; last_name: string }>`
    select t.class_id, t.slot, t.teacher_id, p.first_name, p.last_name
    from class_tutors t join teachers p on p.id = t.teacher_id
    order by t.slot
  `;
  return classes.map((item) => {
    const mine = tutors.filter((tutor) => tutor.class_id === item.id);
    const first = mine.find((tutor) => tutor.slot === 1);
    const second = mine.find((tutor) => tutor.slot === 2);
    const names = [first, second].filter(Boolean).map((tutor) => `${tutor!.last_name} ${tutor!.first_name[0] ?? ""}.`);
    return {
      id: item.id,
      name: item.name,
      grade: item.grade,
      tutorIds: [first?.teacher_id ?? "", second?.teacher_id ?? ""],
      tutorNames: names.join(" / "),
    };
  });
}

async function taughtClassIds(sql: Sql, teacherId: string): Promise<Set<string>> {
  const rows = await sql<{ class_id: string }>`
    select distinct class_id from (
      select class_id from schedule_slots where teacher_id = ${teacherId}
      union
      select c.class_id from teacher_subject_classes c
      join teacher_subjects s on s.id = c.teacher_subject_id
      where s.teacher_id = ${teacherId}
      union
      select class_id from class_tutors where teacher_id = ${teacherId}
    ) as taught
  `;
  return new Set(rows.map((row) => row.class_id));
}

async function subjectsOf(sql: Sql, classId: string, periodId: string, teacherId: string | null, isAdmin: boolean): Promise<ReportSubject[]> {
  const rows = await sql<{ id: string; name: string; hours: number | string }>`
    select sub.id, sub.name, coalesce(h.hours, 0) as hours
    from subjects sub
    left join (
      select subject_id, count(*) as hours from schedule_slots where class_id = ${classId} group by subject_id
    ) h on h.subject_id = sub.id
    where sub.id in (
      select subject_id from schedule_slots where class_id = ${classId}
      union
      select subject_id from assessments where class_id = ${classId} and period_id = ${periodId}
      union
      select s.subject_id from teacher_subject_classes c
      join teacher_subjects s on s.id = c.teacher_subject_id
      where c.class_id = ${classId}
    )
    order by sub.name
  `;
  const editable = new Set<string>();
  if (isAdmin) {
    for (const row of rows) editable.add(row.id);
  } else if (teacherId) {
    const mine = await sql<{ subject_id: string }>`
      select distinct subject_id from (
        select subject_id from schedule_slots where class_id = ${classId} and teacher_id = ${teacherId}
        union
        select s.subject_id from teacher_subject_classes c
        join teacher_subjects s on s.id = c.teacher_subject_id
        where c.class_id = ${classId} and s.teacher_id = ${teacherId}
      ) as mine
    `;
    for (const row of mine) editable.add(row.subject_id);
  }
  return rows.map((row) => ({ id: row.id, name: row.name, hours: num(row.hours), canEdit: editable.has(row.id) }));
}

function shownScore(items: MarkItem[], ruleRow: Parameters<typeof ruleFrom>[0], asPercent: boolean): number | null {
  const rule = ruleFrom(ruleRow);
  return reportFigure(subjectResult(items, rule), rule, asPercent);
}

async function studentsOf(sql: Sql, classId: string, periodId: string, subjects: ReportSubject[], asPercent: boolean, onlyStudent: string | null, revealCouncil: boolean): Promise<ReportStudent[]> {
  const people = await sql<{ id: string; first_name: string; last_name: string; class_name: string; conduct: string | null }>`
    select s.id, s.first_name, s.last_name, c.name as class_name, r.conduct
    from students s
    join school_classes c on c.id = s.class_id
    left join report_cards r on r.student_id = s.id and r.period_id = ${periodId}
    where s.class_id = ${classId} and (${onlyStudent}::text is null or s.id = ${onlyStudent})
    order by s.last_name, s.first_name
  `;
  const marks = await sql<{ subject_id: string; student_id: string | null; kind: string; score: number | string | null; max_score: number | string; weight: number | string; status: string | null; letter: string | null; dw_share: number | string | null; no_exam: unknown; report_base: number | string | null; round_mode: string | null; round_to: string | null }>`
    select a.subject_id, e.student_id, a.kind, e.score, a.max_score, a.weight, e.status, e.letter,
           r.dw_share, r.no_exam, r.report_base, r.round_mode, r.round_to
    from assessments a
    left join score_entries e on e.assessment_id = a.id
    left join score_rules r on r.subject_id = a.subject_id
    where a.class_id = ${classId} and a.period_id = ${periodId}
  `;
  const comments = await sql<{ student_id: string; subject_id: string; body: string }>`
    select m.student_id, m.subject_id, m.body
    from subject_comments m
    join students s on s.id = m.student_id
    where m.period_id = ${periodId} and s.class_id = ${classId}
  `;
  const commentOf = new Map(comments.map((row) => [`${row.student_id}|${row.subject_id}`, row.body]));
  return people.map((person) => ({
    id: person.id,
    name: `${person.first_name} ${person.last_name}`,
    classId,
    className: person.class_name,
    council: revealCouncil ? person.conduct ?? "" : "",
    scores: subjects.map((subject) => {
      const mine = marks.filter((mark) => mark.subject_id === subject.id && mark.student_id === person.id);
      const sample = marks.find((mark) => mark.subject_id === subject.id);
      const items = mine.map((mark) => ({
        kind: mark.kind,
        score: mark.score === null || mark.score === undefined ? null : num(mark.score),
        max: num(mark.max_score),
        weight: num(mark.weight),
        status: mark.status ?? "",
        letter: mark.letter ?? "",
      }));
      return {
        subjectId: subject.id,
        value: shownScore(items, sample?.dw_share === null || sample?.dw_share === undefined ? null : sample, asPercent),
        comment: commentOf.get(`${person.id}|${subject.id}`) ?? "",
      };
    }),
  }));
}

export const getReportHome = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { periodId?: string; classId?: string } | undefined) => ({
    periodId: typeof input?.periodId === "string" ? input.periodId : "",
    classId: typeof input?.classId === "string" ? input.classId : "",
  }))
  .handler(async ({ context, data }): Promise<ReportHome> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const layout = await layoutOf(sql);
    const periods = await sql<{ id: string; name: string; published: boolean }>`select id, name, published from evaluation_periods order by starts_on`;
    const period = periods.find((item) => item.id === data.periodId) ?? periods[periods.length - 1];
    const allClasses = await classRows(sql);
    const allowed = viewer.isAdmin
      ? new Set(allClasses.map((item) => item.id))
      : viewer.teacherId
        ? await taughtClassIds(sql, viewer.teacherId)
        : new Set([viewer.classId, viewer.childClassId].filter((id): id is string => Boolean(id)));
    const classes = allClasses.filter((item) => allowed.has(item.id));
    const teachers = viewer.isAdmin
      ? (await sql<{ id: string; first_name: string; last_name: string }>`select id, first_name, last_name from teachers order by last_name, first_name`)
        .map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}` }))
      : [];
    const focusId = viewer.studentId ?? viewer.childId;
    const classId = classes.some((item) => item.id === data.classId)
      ? data.classId
      : viewer.classId && classes.some((item) => item.id === viewer.classId)
        ? viewer.classId
        : viewer.childClassId && classes.some((item) => item.id === viewer.childClassId)
          ? viewer.childClassId
          : classes[0]?.id ?? "";
    const locked = (viewer.role === "student" || viewer.role === "parent") && !period?.published;
    const tutor = classes.find((item) => item.id === classId);
    const canCouncil = viewer.isAdmin || Boolean(viewer.teacherId && tutor?.tutorIds.includes(viewer.teacherId));
    const reveal = canCouncil || viewer.role === "student" || viewer.role === "parent";
    const subjects = period && classId && !locked ? await subjectsOf(sql, classId, period.id, viewer.teacherId, viewer.isAdmin) : [];
    const students = period && classId && !locked ? await studentsOf(sql, classId, period.id, subjects, layout.asPercent, focusId, reveal) : [];
    return {
      role: viewer.role,
      layout,
      periods,
      periodId: period?.id ?? "",
      published: period?.published ?? false,
      classes,
      teachers,
      classId,
      subjects,
      students,
      canCouncil,
      locked,
    };
  });

export const getReportPrint = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { periodId?: string; classIds?: string } | undefined) => ({
    periodId: typeof input?.periodId === "string" ? input.periodId : "",
    classIds: typeof input?.classIds === "string" ? input.classIds.split(",").map((id) => id.trim()).filter(Boolean).slice(0, 40) : [],
  }))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const home = await layoutOf(sql);
    const periods = await sql<{ id: string; name: string; published: boolean }>`select id, name, published from evaluation_periods order by starts_on`;
    const period = periods.find((item) => item.id === data.periodId) ?? periods[periods.length - 1];
    if (!period) return { layout: home, periodName: "", sheets: [] as { student: ReportStudent; subjects: ReportSubject[]; tutors: string }[] };
    if ((viewer.role === "student" || viewer.role === "parent") && !period.published) return { layout: home, periodName: period.name, sheets: [] };
    const allowed = viewer.isAdmin
      ? null
      : viewer.teacherId
        ? await taughtClassIds(sql, viewer.teacherId)
        : new Set([viewer.classId, viewer.childClassId].filter((id): id is string => Boolean(id)));
    const wanted = data.classIds.length > 0 ? data.classIds : [...(allowed ?? [])];
    const classIds = wanted.filter((id) => !allowed || allowed.has(id));
    const classes = await classRows(sql);
    const only = viewer.studentId ?? viewer.childId;
    const sheets = [];
    for (const classId of classIds) {
      const subjects = await subjectsOf(sql, classId, period.id, null, false);
      const group = classes.find((item) => item.id === classId);
      const reveal = viewer.isAdmin || viewer.role === "student" || viewer.role === "parent" || Boolean(viewer.teacherId && group?.tutorIds.includes(viewer.teacherId));
      const students = await studentsOf(sql, classId, period.id, subjects, home.asPercent, only, reveal);
      const tutors = classes.find((item) => item.id === classId)?.tutorNames ?? "";
      for (const student of students) sheets.push({ student, subjects, tutors });
    }
    return { layout: home, periodName: period.name, sheets };
  });

export const saveReportLayout = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: ReportLayout) => ({
    schoolYear: plain(input.schoolYear, 40) || fallbackLayout.schoolYear,
    title: plain(input.title, 120) || fallbackLayout.title,
    footerLeft: plain(input.footerLeft, 180),
    footerRight: plain(input.footerRight, 180),
    failBelow: Math.min(100, Math.max(0, Math.round(Number(input.failBelow) || 50))),
    showHours: Boolean(input.showHours),
    asPercent: Boolean(input.asPercent),
    councilLabel: plain(input.councilLabel, 80) || fallbackLayout.councilLabel,
    tutorLabel: plain(input.tutorLabel, 80) || fallbackLayout.tutorLabel,
    parentLabel: plain(input.parentLabel, 80) || fallbackLayout.parentLabel,
    preset: input.preset === "compact" ? "compact" as const : "classic" as const,
    blocks: blocksOf(input.blocks),
    logo: logoOf(input.logo),
  }))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`
      insert into report_layout (id, school_year, title, footer_left, footer_right, fail_below, show_hours, as_percent, council_label, tutor_label, parent_label, preset, blocks, logo)
      values ('school', ${data.schoolYear}, ${data.title}, ${data.footerLeft}, ${data.footerRight}, ${data.failBelow}, ${data.showHours}, ${data.asPercent}, ${data.councilLabel}, ${data.tutorLabel}, ${data.parentLabel}, ${data.preset}, ${data.blocks}, ${data.logo})
      on conflict (id) do update set
        school_year = excluded.school_year,
        title = excluded.title,
        footer_left = excluded.footer_left,
        footer_right = excluded.footer_right,
        fail_below = excluded.fail_below,
        show_hours = excluded.show_hours,
        as_percent = excluded.as_percent,
        council_label = excluded.council_label,
        tutor_label = excluded.tutor_label,
        parent_label = excluded.parent_label,
        preset = excluded.preset,
        blocks = excluded.blocks,
        logo = excluded.logo
    `;
  });

export const saveClassDesk = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { classId: string; grade: string; tutorA: string; tutorB: string }) => ({
    classId: typeof input.classId === "string" ? input.classId : "",
    grade: plain(input.grade, 20),
    tutorA: typeof input.tutorA === "string" ? input.tutorA : "",
    tutorB: typeof input.tutorB === "string" ? input.tutorB : "",
  }))
  .handler(async ({ context, data }) => {
    if (!data.classId) throw new Error("Klas ontbreekt.");
    if (data.tutorA && data.tutorA === data.tutorB) throw new Error("Kies twee verschillende titularissen.");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`update school_classes set grade = ${data.grade} where id = ${data.classId}`;
    await sql`delete from class_tutors where class_id = ${data.classId}`;
    for (const [slot, teacherId] of [[1, data.tutorA], [2, data.tutorB]] as const) {
      if (!teacherId) continue;
      const found = await sql<{ id: string }>`select id from teachers where id = ${teacherId} limit 1`;
      if (!found[0]) continue;
      await sql`insert into class_tutors (class_id, slot, teacher_id) values (${data.classId}, ${slot}, ${teacherId})`;
    }
  });

async function mayComment(sql: Sql, userId: string, classId: string, subjectId: string): Promise<Sql> {
  const viewer = await readViewer(sql, userId);
  if (viewer.isAdmin) return sql;
  if (!viewer.teacherId) throw new Error("Enkel de leerkracht van dit vak schrijft dit commentaar.");
  const rows = await sql<{ subject_id: string }>`
    select subject_id from schedule_slots where class_id = ${classId} and teacher_id = ${viewer.teacherId} and subject_id = ${subjectId}
    union
    select s.subject_id from teacher_subject_classes c
    join teacher_subjects s on s.id = c.teacher_subject_id
    where c.class_id = ${classId} and s.teacher_id = ${viewer.teacherId} and s.subject_id = ${subjectId}
    limit 1
  `;
  if (!rows[0]) throw new Error("Enkel de leerkracht van dit vak schrijft dit commentaar.");
  return sql;
}

export const saveSubjectComment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { periodId: string; classId: string; subjectId: string; studentId: string; body: string }) => ({
    periodId: typeof input.periodId === "string" ? input.periodId : "",
    classId: typeof input.classId === "string" ? input.classId : "",
    subjectId: typeof input.subjectId === "string" ? input.subjectId : "",
    studentId: typeof input.studentId === "string" ? input.studentId : "",
    body: plain(input.body, 800),
  }))
  .handler(async ({ context, data }) => {
    if (!data.periodId || !data.classId || !data.subjectId || !data.studentId) throw new Error("Commentaar is onvolledig.");
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await mayComment(sql, context.userId, data.classId, data.subjectId);
    const pupil = await sql<{ id: string }>`select id from students where id = ${data.studentId} and class_id = ${data.classId} limit 1`;
    if (!pupil[0]) throw new Error("Deze leerling zit niet in die klas.");
    await sql`
      insert into subject_comments (period_id, student_id, subject_id, body)
      values (${data.periodId}, ${data.studentId}, ${data.subjectId}, ${data.body})
      on conflict (period_id, student_id, subject_id) do update set body = excluded.body
    `;
  });

export const saveClassComment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { periodId: string; classId: string; subjectId: string; body: string }) => ({
    periodId: typeof input.periodId === "string" ? input.periodId : "",
    classId: typeof input.classId === "string" ? input.classId : "",
    subjectId: typeof input.subjectId === "string" ? input.subjectId : "",
    body: plain(input.body, 800),
  }))
  .handler(async ({ context, data }) => {
    if (!data.periodId || !data.classId || !data.subjectId) throw new Error("Vak ontbreekt.");
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await mayComment(sql, context.userId, data.classId, data.subjectId);
    const pupils = await sql<{ id: string }>`select id from students where class_id = ${data.classId}`;
    for (const pupil of pupils) {
      await sql`
        insert into subject_comments (period_id, student_id, subject_id, body)
        values (${data.periodId}, ${pupil.id}, ${data.subjectId}, ${data.body})
        on conflict (period_id, student_id, subject_id) do update set body = excluded.body
      `;
    }
  });

export const saveCouncilComment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { periodId: string; classId: string; studentId: string; body: string }) => ({
    periodId: typeof input.periodId === "string" ? input.periodId : "",
    classId: typeof input.classId === "string" ? input.classId : "",
    studentId: typeof input.studentId === "string" ? input.studentId : "",
    body: plain(input.body, 1200),
  }))
  .handler(async ({ context, data }) => {
    if (!data.periodId || !data.studentId || !data.classId) throw new Error("Commentaar is onvolledig.");
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const tutor = await sql<{ teacher_id: string }>`select teacher_id from class_tutors where class_id = ${data.classId} and teacher_id = ${viewer.teacherId ?? ""} limit 1`;
    if (!viewer.isAdmin && !tutor[0]) throw new Error("Enkel een titularis van deze klas schrijft de klassenraad.");
    const pupil = await sql<{ id: string }>`select id from students where id = ${data.studentId} and class_id = ${data.classId} limit 1`;
    if (!pupil[0]) throw new Error("Deze leerling zit niet in die klas.");
    await sql`
      insert into report_cards (period_id, student_id, conduct)
      values (${data.periodId}, ${data.studentId}, ${data.body})
      on conflict (period_id, student_id) do update set conduct = excluded.conduct
    `;
  });

export const prepareReports = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { periodId: string; classIds: string[] }) => ({
    periodId: typeof input.periodId === "string" ? input.periodId : "",
    classIds: Array.isArray(input.classIds) ? input.classIds.filter((id) => typeof id === "string").slice(0, 40) : [],
  }))
  .handler(async ({ context, data }) => {
    if (!data.periodId || data.classIds.length === 0) throw new Error("Kies een periode en minstens één klas.");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    let students = 0;
    let comments = 0;
    for (const classId of data.classIds) {
      const pupils = await sql<{ id: string }>`select id from students where class_id = ${classId}`;
      const subjects = await subjectsOf(sql, classId, data.periodId, null, true);
      for (const pupil of pupils) {
        await sql`
          insert into report_cards (period_id, student_id, conduct)
          values (${data.periodId}, ${pupil.id}, '')
          on conflict (period_id, student_id) do nothing
        `;
        students += 1;
        for (const subject of subjects) {
          await sql`
            insert into subject_comments (period_id, student_id, subject_id, body)
            values (${data.periodId}, ${pupil.id}, ${subject.id}, '')
            on conflict (period_id, student_id, subject_id) do nothing
          `;
          comments += 1;
        }
      }
    }
    return { students, comments };
  });

export const listReportPhrases = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ id: string; body: string; shared: boolean; owner_id: string }>`
      select id, body, shared, owner_id from report_phrases
      where owner_id = ${context.userId} or shared = true
      order by shared desc, body
      limit 80
    `;
    return rows.map((row) => ({ id: row.id, body: row.body, shared: row.shared, mine: row.owner_id === context.userId }));
  });

export const saveReportPhrase = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { body: string; shared?: boolean }) => {
    const body = plain(input.body, 400);
    if (body.length < 2) throw new Error("De zin is te kort.");
    return { body, shared: Boolean(input.shared) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
    const shared = data.shared && Boolean(admin[0]);
    await sql`insert into report_phrases (id, owner_id, body, shared) values (${crypto.randomUUID()}, ${context.userId}, ${data.body}, ${shared})`;
  });

export const deleteReportPhrase = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    if (typeof id !== "string" || id.length < 8) throw new Error("Zin ontbreekt.");
    return id;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
    if (admin[0]) await sql`delete from report_phrases where id = ${data}`;
    else await sql`delete from report_phrases where id = ${data} and owner_id = ${context.userId}`;
  });

function suggestAttest(fails: number, counted: number): "A" | "B" | "C" {
  if (counted === 0 || fails === 0) return "A";
  if (fails <= 2) return "B";
  return "C";
}

function attestOf(value: unknown): Attest {
  return value === "A" || value === "B" || value === "C" ? value : "";
}

export const getDeliberation = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { periodId?: string; classId?: string } | undefined) => ({
    periodId: typeof input?.periodId === "string" ? input.periodId : "",
    classId: typeof input?.classId === "string" ? input.classId : "",
  }))
  .handler(async ({ context, data }): Promise<DeliberationSheet> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const layout = await layoutOf(sql);
    const periods = await sql<{ id: string; name: string; published: boolean }>`select id, name, published from evaluation_periods order by starts_on`;
    const period = periods.find((item) => item.id === data.periodId) ?? periods[periods.length - 1];
    const empty: DeliberationSheet = { visible: false, canEdit: false, periodId: period?.id ?? "", periodName: period?.name ?? "", classId: "", className: "", failBelow: layout.failBelow, rows: [] };
    if (!period) return empty;
    const locked = (viewer.role === "student" || viewer.role === "parent") && !period.published;
    if (locked) return { ...empty, periodId: period.id, periodName: period.name };
    const classes = await classRows(sql);
    const allowed = viewer.isAdmin
      ? new Set(classes.map((item) => item.id))
      : viewer.teacherId
        ? await taughtClassIds(sql, viewer.teacherId)
        : new Set([viewer.classId, viewer.childClassId].filter((id): id is string => Boolean(id)));
    const classId = allowed.has(data.classId) ? data.classId : [...allowed][0] ?? "";
    const klass = classes.find((item) => item.id === classId);
    if (!klass) return { ...empty, periodId: period.id, periodName: period.name };
    const canEdit = viewer.isAdmin || Boolean(viewer.teacherId && klass.tutorIds.includes(viewer.teacherId));
    const focus = viewer.studentId ?? viewer.childId;
    const subjects = await subjectsOf(sql, classId, period.id, viewer.teacherId, viewer.isAdmin);
    const students = await studentsOf(sql, classId, period.id, subjects, layout.asPercent, focus, true);
    const saved = await sql<{ student_id: string; attest: string; clause: string; warning: string; holiday_task: string }>`
      select student_id, attest, clause, warning, holiday_task from deliberations where period_id = ${period.id}
    `;
    const decision = new Map(saved.map((row) => [row.student_id, row]));
    const rows: DeliberationRow[] = students.map((student) => {
      const marks = student.scores.map((score) => {
        const subject = subjects.find((item) => item.id === score.subjectId);
        const fail = score.value !== null && score.value < layout.failBelow;
        return { name: subject?.name ?? "Vak", value: score.value, fail };
      });
      const counted = marks.filter((mark) => mark.value !== null);
      const fails = counted.filter((mark) => mark.fail).length;
      const average = counted.length ? Math.round((counted.reduce((sum, mark) => sum + (mark.value ?? 0), 0) / counted.length) * 10) / 10 : null;
      const row = decision.get(student.id);
      return {
        studentId: student.id,
        name: student.name,
        average,
        fails,
        suggestion: suggestAttest(fails, counted.length),
        attest: attestOf(row?.attest),
        clause: row?.clause ?? "",
        warning: row?.warning ?? "",
        holidayTask: row?.holiday_task ?? "",
        marks,
      };
    });
    return { visible: true, canEdit, periodId: period.id, periodName: period.name, classId, className: klass.name, failBelow: layout.failBelow, rows };
  });

export const saveDeliberation = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { periodId?: string; classId?: string; rows?: { studentId?: string; attest?: string; clause?: string; warning?: string; holidayTask?: string }[] }) => {
    const rows = (Array.isArray(input.rows) ? input.rows : []).slice(0, 60).map((row) => ({
      studentId: plain(row.studentId, 80),
      attest: attestOf(row.attest),
      clause: plain(row.clause, 400),
      warning: plain(row.warning, 400),
      holidayTask: plain(row.holidayTask, 400),
    })).filter((row) => row.studentId);
    return {
      periodId: plain(input.periodId, 80),
      classId: plain(input.classId, 80),
      rows,
    };
  })
  .handler(async ({ context, data }) => {
    if (!data.periodId || !data.classId) throw new Error("Kies een klas en een periode.");
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const classes = await classRows(sql);
    const klass = classes.find((item) => item.id === data.classId);
    const canEdit = viewer.isAdmin || Boolean(viewer.teacherId && klass?.tutorIds.includes(viewer.teacherId));
    if (!canEdit) throw new Error("Enkel de titularis of het secretariaat beslist het attest.");
    const names = await sql<{ name: string }>`select name from "user" where id = ${context.userId} limit 1`;
    const author = names[0]?.name ?? "";
    for (const row of data.rows) {
      const pupil = await sql<{ id: string }>`select id from students where id = ${row.studentId} and class_id = ${data.classId} limit 1`;
      if (!pupil[0]) continue;
      await sql`
        insert into deliberations (student_id, period_id, attest, clause, warning, holiday_task, author_name, updated_at)
        values (${row.studentId}, ${data.periodId}, ${row.attest}, ${row.clause}, ${row.warning}, ${row.holidayTask}, ${author}, now())
        on conflict (student_id, period_id) do update set
          attest = excluded.attest,
          clause = excluded.clause,
          warning = excluded.warning,
          holiday_task = excluded.holiday_task,
          author_name = excluded.author_name,
          updated_at = now()
      `;
    }
  });

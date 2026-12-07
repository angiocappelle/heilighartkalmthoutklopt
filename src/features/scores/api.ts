import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { assertStaffMfa } from "@/features/mfa/api";
import { parentFamily, readLens } from "@/features/preview/lens";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { defaultRule, flag, normalizeKind, ruleFrom, subjectResult, yearReport, yearTotal, type MarkItem, type ScoreKind, type ScoreRule } from "@/features/scores/calc";
import { asKind, carriedTotals, sourcesOf } from "@/features/scores/carry";
import type { ScoreBook, ScoreCell, ScoreColumn, ScoreCourse, ScorePeriod, ScoreStudent, ScoreSubject } from "@/features/scores/types";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

export { weighted } from "@/features/scores/calc";

const kindInput = new Set(["quiz", "synthesis", "task", "practice", "exam", "permanent", "test"]);
const statuses = new Set(["", "WA", "OA", "VRIJ", "NA"]);
const letters = new Set(["", "V", "G", "ONV"]);

type Viewer = {
  role: ScoreBook["role"];
  isAdmin: boolean;
  teacherId: string | null;
  classId: string | null;
  studentId: string | null;
  children: { id: string; name: string; classId: string | null; className: string | null }[];
};

function iso(value: unknown): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Datum is ongeldig.");
  return value;
}

function optionalIso(value: unknown): string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}

function num(value: number | string | null | undefined): number {
  const parsed = typeof value === "number" ? value : Number(value ?? NaN);
  return Number.isFinite(parsed) ? parsed : 0;
}

function day(value: string | Date | null | undefined): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(new Date());
}

function scoreOf(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(String(value).replace(",", "."));
  if (!Number.isFinite(parsed)) throw new Error("Geen geldig cijfer.");
  return Math.round(parsed * 10) / 10;
}

function markLabel(score: number | null | undefined, status: string, letter: string): string {
  if (status) return status;
  if (letter) return letter;
  if (score === null || score === undefined) return "leeg";
  return String(score);
}

async function linkPeople(sql: Sql, userId: string) {
  const users = await sql<{ email: string }>`select email from "user" where id = ${userId} limit 1`;
  const email = users[0]?.email?.toLowerCase() ?? "";
  if (!email) return;
  await sql`update students set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
  await sql`update teachers set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
  await sql`update guardians set user_id = ${userId} where lower(email) = ${email} and (user_id is null or user_id = ${userId})`;
}

async function readViewer(sql: Sql, userId: string): Promise<Viewer> {
  await assertStaffMfa(sql, userId);
  await linkPeople(sql, userId);
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  const teachers = await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`;
  const students = await sql<{ id: string; class_id: string | null }>`select id, class_id from students where user_id = ${userId} limit 1`;
  const children = await sql<{ id: string; first_name: string; last_name: string; class_id: string | null; class_name: string | null }>`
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
    className: row.class_name,
  }));
  const role: Viewer["role"] = isAdmin ? "admin" : teacherId ? "teacher" : student ? "student" : kids.length ? "parent" : "member";
  const lens = await readLens(sql, userId);
  if (lens?.kind === "student") {
    const rows = await sql<{ class_id: string | null }>`select class_id from students where id = ${lens.personId} limit 1`;
    return { role: "student", isAdmin: false, teacherId: null, classId: rows[0]?.class_id ?? null, studentId: lens.personId, children: [] };
  }
  if (lens?.kind === "teacher") {
    return { role: "teacher", isAdmin: false, teacherId: lens.personId, classId: null, studentId: null, children: [] };
  }
  if (lens?.kind === "parent") {
    const rows = await parentFamily(sql, lens);
    return {
      role: "parent",
      isAdmin: false,
      teacherId: null,
      classId: null,
      studentId: null,
      children: rows.map((person) => ({
        id: person.id,
        name: `${person.first_name} ${person.last_name}`,
        classId: person.class_id,
        className: person.class_name,
      })),
    };
  }
  return { role, isAdmin, teacherId, classId: student?.class_id ?? null, studentId: student?.id ?? null, children: kids };
}

async function coursesFor(sql: Sql, viewer: Viewer): Promise<ScoreCourse[]> {
  const rows = viewer.isAdmin
    ? await sql<{ class_id: string; class_name: string; subject_id: string; subject_name: string }>`
        select class_id, class_name, subject_id, subject_name from (
          select c.id as class_id, c.name as class_name, s.id as subject_id, s.name as subject_name
          from teacher_subject_classes tsc
          join teacher_subjects ts on ts.id = tsc.teacher_subject_id
          join school_classes c on c.id = tsc.class_id
          join subjects s on s.id = ts.subject_id
          union
          select c.id, c.name, s.id, s.name
          from assessments a
          join school_classes c on c.id = a.class_id
          join subjects s on s.id = a.subject_id
          union
          select c.id, c.name, s.id, s.name
          from schedule_slots sl
          join school_classes c on c.id = sl.class_id
          join subjects s on s.id = sl.subject_id
          where sl.subject_id is not null
        ) books
        order by class_name, subject_name
      `
    : viewer.teacherId
      ? await sql<{ class_id: string; class_name: string; subject_id: string; subject_name: string }>`
          select distinct c.id as class_id, c.name as class_name, s.id as subject_id, s.name as subject_name
          from teacher_subject_classes tsc
          join teacher_subjects ts on ts.id = tsc.teacher_subject_id
          join school_classes c on c.id = tsc.class_id
          join subjects s on s.id = ts.subject_id
          where ts.teacher_id = ${viewer.teacherId}
          order by c.name, s.name
        `
      : [];
  return rows.map((row) => ({ classId: row.class_id, className: row.class_name, subjectId: row.subject_id, subjectName: row.subject_name, done: 0, total: 0 }));
}

async function mayEdit(sql: Sql, viewer: Viewer, classId: string, subjectId: string): Promise<boolean> {
  if (viewer.isAdmin) return true;
  if (!viewer.teacherId) return false;
  const rows = await sql<{ id: string }>`
    select ts.id from teacher_subjects ts
    join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
    where ts.teacher_id = ${viewer.teacherId} and ts.subject_id = ${subjectId} and tsc.class_id = ${classId}
    limit 1
  `;
  return Boolean(rows[0]);
}

async function ruleFor(sql: Sql, subjectId: string, classId = ""): Promise<{ rule: ScoreRule; subjectRule: ScoreRule; scope: "klas" | "vak" }> {
  const subjectRows = await sql<{ dw_share: number | string; no_exam: unknown; report_base: number | string; round_mode: string; round_to: string }>`
    select dw_share, no_exam, report_base, round_mode, round_to from score_rules where subject_id = ${subjectId} limit 1
  `;
  const subjectRule = ruleFrom(subjectRows[0]);
  if (classId) {
    const own = await sql<{ dw_share: number | string; no_exam: unknown; report_base: number | string; round_mode: string; round_to: string }>`
      select dw_share, no_exam, report_base, round_mode, round_to
      from score_rule_classes
      where class_id = ${classId} and subject_id = ${subjectId}
      limit 1
    `;
    if (own[0]) return { rule: ruleFrom(own[0]), subjectRule, scope: "klas" };
  }
  return { rule: subjectRule, scope: "vak", subjectRule };
}

async function assertOpen(sql: Sql, periodId: string, isAdmin: boolean) {
  if (isAdmin || !periodId) return;
  const rows = await sql<{ frozen: unknown }>`select frozen from evaluation_periods where id = ${periodId} limit 1`;
  if (flag(rows[0]?.frozen)) throw new Error("Dit puntenboek is bevroren. De directie moet het eerst openen.");
}

async function withProgress(sql: Sql, periodId: string, courses: ScoreCourse[]): Promise<ScoreCourse[]> {
  if (!periodId || courses.length === 0) return courses;
  const classIds = [...new Set(courses.map((course) => course.classId))];
  const subjectIds = [...new Set(courses.map((course) => course.subjectId))];
  const rows = await sql<{ class_id: string; subject_id: string; tests: number | string; pupils: number | string; filled: number | string }>`
    select a.class_id, a.subject_id,
      count(distinct a.id) as tests,
      count(distinct s.id) as pupils,
      count(case when e.score is not null or coalesce(e.status, '') <> '' or coalesce(e.letter, '') <> '' then 1 end) as filled
    from assessments a
    join students s on s.class_id = a.class_id
    left join score_entries e on e.assessment_id = a.id and e.student_id = s.id
    where a.period_id = ${periodId}
      and a.class_id = any(${classIds}::text[])
      and a.subject_id = any(${subjectIds}::text[])
    group by a.class_id, a.subject_id
  `;
  const found = new Map(rows.map((row) => [`${row.class_id}|${row.subject_id}`, row]));
  return courses.map((course) => {
    const row = found.get(`${course.classId}|${course.subjectId}`);
    const tests = Number(row?.tests ?? 0);
    const pupils = Number(row?.pupils ?? 0);
    return { ...course, done: Number(row?.filled ?? 0), total: tests * pupils };
  });
}

export const getScoreBook = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { periodId?: string; classId?: string; subjectId?: string; childId?: string } | undefined) => ({
    periodId: typeof input?.periodId === "string" ? input.periodId : "",
    classId: typeof input?.classId === "string" ? input.classId : "",
    subjectId: typeof input?.subjectId === "string" ? input.subjectId : "",
    childId: typeof input?.childId === "string" ? input.childId : "",
  }))
  .handler(async ({ context, data }): Promise<ScoreBook> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const periodRows = await sql<{ id: string; name: string; starts_on: string | Date; ends_on: string | Date; published: boolean; frozen: unknown; weight: number | string; report_kind: string | null }>`
      select id, name, starts_on, ends_on, published, frozen, weight, report_kind from evaluation_periods order by starts_on
    `;
    const periods: ScorePeriod[] = periodRows.map((row) => ({
      id: row.id,
      name: row.name,
      startsOn: day(row.starts_on),
      endsOn: day(row.ends_on),
      published: flag(row.published),
      frozen: flag(row.frozen),
      weight: num(row.weight) || 1,
      kind: asKind(row.report_kind),
    }));
    const today = todayIso();
    const period = periods.find((item) => item.id === data.periodId)
      ?? periods.find((item) => item.startsOn <= today && today <= item.endsOn)
      ?? periods[periods.length - 1];
    const courses = viewer.role === "student" || viewer.role === "parent" || viewer.role === "member" ? [] : await withProgress(sql, period?.id ?? "", await coursesFor(sql, viewer));
    const child = viewer.children.find((item) => item.id === data.childId) ?? viewer.children[0] ?? null;
    const course = courses.find((item) => item.classId === data.classId && item.subjectId === data.subjectId) ?? courses[0];
    const empty: ScoreBook = {
      role: viewer.role,
      periods,
      periodId: period?.id ?? "",
      periodStarts: period?.startsOn ?? "",
      periodEnds: period?.endsOn ?? "",
      courses,
      classId: course?.classId ?? "",
      subjectId: course?.subjectId ?? "",
      children: viewer.children.map((item) => ({ id: item.id, name: item.name, className: item.className })),
      childId: child?.id ?? "",
      students: [],
      columns: [],
      cells: [],
      subjects: [],
      conduct: "",
      published: period?.published ?? false,
      frozen: period?.frozen ?? false,
      periodWeight: period?.weight ?? 1,
      periodKind: period?.kind ?? "trimester",
      carry: [],
      carried: [],
      hideScores: false,
      canEdit: false,
      rule: defaultRule,
      subjectRule: defaultRule,
      ruleScope: "vak",
    };
    if (!period) return empty;

    if (viewer.role === "student" || viewer.role === "parent") {
      const studentId = viewer.role === "student" ? viewer.studentId : child?.id;
      const classId = viewer.role === "student" ? viewer.classId : child?.classId;
      if (!studentId || !classId) return empty;
      const subjects = await resultsFor(sql, studentId, classId, period.id);
      const cards = await sql<{ conduct: string }>`select conduct from report_cards where period_id = ${period.id} and student_id = ${studentId}`;
      const hidden = await scoresHidden(sql);
      return { ...empty, subjects, conduct: period.published ? cards[0]?.conduct ?? "" : "", hideScores: hidden };
    }

    if (!course) return empty;
    const canEdit = await mayEdit(sql, viewer, course.classId, course.subjectId);
    const packed = await ruleFor(sql, course.subjectId, course.classId);
    const rule = packed.rule;
    const studentRows = await sql<{ id: string; first_name: string; last_name: string; conduct: string | null }>`
      select s.id, s.first_name, s.last_name, r.conduct
      from students s
      left join report_cards r on r.student_id = s.id and r.period_id = ${period.id}
      where s.class_id = ${course.classId}
      order by s.last_name, s.first_name
    `;
    const assessmentRows = await sql<{ id: string; title: string; kind: string; max_score: number | string; weight: number | string; assessed_on: string | Date; visible_on: string | Date | null }>`
      select id, title, kind, max_score, weight, assessed_on, visible_on
      from assessments
      where class_id = ${course.classId} and subject_id = ${course.subjectId} and period_id = ${period.id}
      order by assessed_on, title
    `;
    const columns: ScoreColumn[] = assessmentRows.map((row) => ({
      id: row.id,
      title: row.title,
      kind: normalizeKind(row.kind),
      maxScore: num(row.max_score),
      weight: num(row.weight),
      date: day(row.assessed_on),
      visibleOn: day(row.visible_on),
    }));
    const entries = await sql<{ assessment_id: string; student_id: string; score: number | string | null; comment: string; status: string | null; letter: string | null }>`
      select e.assessment_id, e.student_id, e.score, e.comment, e.status, e.letter
      from score_entries e
      join assessments a on a.id = e.assessment_id
      where a.class_id = ${course.classId} and a.subject_id = ${course.subjectId} and a.period_id = ${period.id}
    `;
    const found = new Map(entries.map((row) => [`${row.assessment_id}|${row.student_id}`, row]));
    const pack = await sourcesOf(sql, period.id);
    const carriedMap = pack.kind === "jaar" ? await carriedTotals(sql, course.classId, course.subjectId, pack.sources, rule) : new Map<string, number | null>();
    const years = await yearsForClass(sql, course.classId, course.subjectId, rule);
    const { stilAlerts } = await import("@/features/care/api");
    const alerts = await stilAlerts(sql, studentRows.map((row) => row.id));
    const students: ScoreStudent[] = studentRows.map((row) => ({
      id: row.id,
      name: `${row.first_name} ${row.last_name}`,
      conduct: row.conduct ?? "",
      year: years.get(row.id) ?? null,
      alert: alerts.get(row.id) ?? "",
    }));
    const cells: ScoreCell[] = [];
    for (const student of students) {
      for (const column of columns) {
        const entry = found.get(`${column.id}|${student.id}`);
        cells.push({
          assessmentId: column.id,
          studentId: student.id,
          score: entry?.score === null || entry?.score === undefined ? null : num(entry.score),
          comment: entry?.comment ?? "",
          status: entry?.status ?? "",
          letter: entry?.letter ?? "",
        });
      }
    }
    return {
      ...empty,
      classId: course.classId,
      subjectId: course.subjectId,
      students,
      columns,
      cells,
      canEdit: canEdit && (!period.frozen || viewer.isAdmin),
      published: period.published,
      frozen: period.frozen,
      periodWeight: period.weight,
      periodKind: pack.kind,
      carry: pack.sources,
      carried: [...carriedMap.entries()].map(([studentId, total]) => ({ studentId, total })),
      hideScores: await scoresHidden(sql),
      rule,
      subjectRule: packed.subjectRule,
      ruleScope: packed.scope,
    };
  });

async function yearsForClass(sql: Sql, classId: string, subjectId: string, rule: ScoreRule): Promise<Map<string, number | null>> {
  const rows = await sql<{ period_id: string; period_weight: number | string; kind: string; max_score: number | string; weight: number | string; student_id: string; score: number | string | null; status: string | null; letter: string | null }>`
    select a.period_id, p.weight as period_weight, p.report_kind, a.kind, a.max_score, a.weight, e.student_id, e.score, e.status, e.letter
    from assessments a
    join evaluation_periods p on p.id = a.period_id
    join score_entries e on e.assessment_id = a.id
    where a.class_id = ${classId} and a.subject_id = ${subjectId} and p.report_kind <> 'jaar'
  `;
  const byStudent = new Map<string, Map<string, { weight: number; marks: MarkItem[] }>>();
  for (const row of rows) {
    const periods = byStudent.get(row.student_id) ?? new Map<string, { weight: number; marks: MarkItem[] }>();
    const bucket = periods.get(row.period_id) ?? { weight: num(row.period_weight) || 1, marks: [] };
    bucket.marks.push({
      kind: row.kind,
      score: row.score === null || row.score === undefined ? null : num(row.score),
      max: num(row.max_score),
      weight: num(row.weight),
      status: row.status ?? "",
      letter: row.letter ?? "",
    });
    periods.set(row.period_id, bucket);
    byStudent.set(row.student_id, periods);
  }
  const out = new Map<string, number | null>();
  for (const [studentId, periods] of byStudent) {
    const parts = [...periods.values()].map((bucket) => ({ value: subjectResult(bucket.marks, rule).total, weight: bucket.weight }));
    out.set(studentId, parts.filter((part) => part.value !== null).length >= 2 ? yearTotal(parts, rule) : null);
  }
  return out;
}

async function scoresHidden(sql: Sql): Promise<boolean> {
  const rows = await sql<{ hide_scores: boolean }>`select hide_scores from school_flags where id = 'school'`;
  return Boolean(rows[0]?.hide_scores);
}

function concealed(hideAll: boolean, visibleOn: string): boolean {
  if (hideAll) return true;
  if (!visibleOn) return false;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(new Date());
  return visibleOn > today;
}

async function resultsFor(sql: Sql, studentId: string, classId: string, periodId: string): Promise<ScoreSubject[]> {
  const hideAll = await scoresHidden(sql);
  const pack = await sourcesOf(sql, periodId);
  const rows = await sql<{
    period_id: string; period_weight: number | string; report_kind: string | null; subject_id: string; subject: string; id: string; title: string; kind: string;
    max_score: number | string; weight: number | string; assessed_on: string | Date; visible_on: string | Date | null;
    score: number | string | null; comment: string | null; status: string | null; letter: string | null;
    dw_share: number | string | null; no_exam: unknown; report_base: number | string | null; round_mode: string | null; round_to: string | null;
  }>`
    select p.id as period_id, p.weight as period_weight, p.report_kind, sub.id as subject_id, sub.name as subject,
           a.id, a.title, a.kind, a.max_score, a.weight, a.assessed_on, a.visible_on,
           e.score, e.comment, e.status, e.letter,
           coalesce(rc.dw_share, r.dw_share) as dw_share,
           coalesce(rc.no_exam, r.no_exam) as no_exam,
           coalesce(rc.report_base, r.report_base) as report_base,
           coalesce(rc.round_mode, r.round_mode) as round_mode,
           coalesce(rc.round_to, r.round_to) as round_to
    from assessments a
    join evaluation_periods p on p.id = a.period_id
    join subjects sub on sub.id = a.subject_id
    left join score_entries e on e.assessment_id = a.id and e.student_id = ${studentId}
    left join score_rules r on r.subject_id = a.subject_id
    left join score_rule_classes rc on rc.class_id = a.class_id and rc.subject_id = a.subject_id
    where a.class_id = ${classId}
    order by sub.name, a.assessed_on
  `;
  const grouped = new Map<string, { subject: string; rule: ScoreRule; items: ScoreSubject["items"]; periods: Map<string, { weight: number; marks: MarkItem[] }> }>();
  for (const row of rows) {
    const rule = ruleFrom(row.dw_share === null || row.dw_share === undefined ? null : row);
    let group = grouped.get(row.subject_id);
    if (!group) {
      group = { subject: row.subject, rule, items: [], periods: new Map() };
      grouped.set(row.subject_id, group);
    }
    const hidden = concealed(hideAll, day(row.visible_on));
    const mark: MarkItem = {
      kind: normalizeKind(row.kind),
      score: hidden || row.score === null || row.score === undefined ? null : num(row.score),
      max: num(row.max_score),
      weight: num(row.weight),
      status: hidden ? "" : row.status ?? "",
      letter: hidden ? "" : row.letter ?? "",
    };
    let bucket = group.periods.get(row.period_id);
    if (!bucket) {
      bucket = { weight: num(row.period_weight) || 1, marks: [] };
      group.periods.set(row.period_id, bucket);
    }
    bucket.marks.push(mark);
    if (row.period_id === periodId) {
      group.items.push({
        id: row.id,
        title: row.title,
        kind: normalizeKind(row.kind),
        score: mark.score ?? null,
        maxScore: mark.max,
        weight: mark.weight,
        date: day(row.assessed_on),
        comment: hidden ? "" : row.comment ?? "",
        hidden,
        status: mark.status ?? "",
        letter: mark.letter ?? "",
      });
    }
    grouped.set(row.subject_id, group);
  }
  const subjects: ScoreSubject[] = [];
  for (const group of grouped.values()) {
    const carried = pack.kind === "jaar" ? yearTotal(pack.sources.map((source) => ({
      value: subjectResult(group.periods.get(source.id)?.marks ?? [], group.rule).total,
      weight: source.weight,
    })), group.rule) : null;
    if (group.items.length === 0 && carried === null) continue;
    const result = pack.kind === "jaar"
      ? yearReport(group.rule, carried, group.periods.get(periodId)?.marks ?? [])
      : subjectResult(group.periods.get(periodId)?.marks ?? [], group.rule);
    const parts = [...group.periods.entries()]
      .filter(([id]) => asKind(rows.find((row) => row.period_id === id)?.report_kind) !== "jaar")
      .map(([, bucket]) => ({ value: subjectResult(bucket.marks, group.rule).total, weight: bucket.weight }));
    subjects.push({
      subject: group.subject,
      average: result.total,
      base: group.rule.reportBase,
      dw: result.dw,
      exam: result.exam,
      provisional: result.provisional,
      year: parts.filter((part) => part.value !== null).length >= 2 ? yearTotal(parts, group.rule) : null,
      dwShare: group.rule.dwShare,
      noExam: group.rule.noExam,
      items: group.items,
    });
  }
  return subjects;
}

export const savePeriod = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { name: string; startsOn: string; endsOn: string; kind?: string }) => {
    const name = plain(input.name, 80);
    if (name.length < 2) throw new Error("Geef de periode een naam.");
    const startsOn = iso(input.startsOn);
    const endsOn = iso(input.endsOn);
    if (endsOn < startsOn) throw new Error("De einddatum ligt voor de startdatum.");
    return { name, startsOn, endsOn, kind: asKind(input.kind) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const open = await sql<{ label: string }>`select label from school_years where phase = 'open' limit 1`;
    await sql`
      insert into evaluation_periods (id, name, starts_on, ends_on, year_label, report_kind)
      values (${crypto.randomUUID()}, ${data.name}, ${data.startsOn}, ${data.endsOn}, ${open[0]?.label ?? ""}, ${data.kind})
    `;
  });

export const savePeriodMeta = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { periodId: string; weight: number; frozen: boolean; kind?: string; sourceIds?: string[] }) => {
    const weight = scoreOf(input.weight);
    if (!weight || weight <= 0 || weight > 100) throw new Error("Het gewicht moet tussen 0,1 en 100 liggen.");
    const periodId = typeof input.periodId === "string" ? input.periodId : "";
    if (!periodId) throw new Error("Periode ontbreekt.");
    const sourceIds = [...new Set((Array.isArray(input.sourceIds) ? input.sourceIds : []).filter((id) => typeof id === "string" && id && id !== periodId))].slice(0, 12);
    return { periodId, weight, frozen: Boolean(input.frozen), kind: asKind(input.kind), sourceIds };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`update evaluation_periods set weight = ${data.weight}, frozen = ${data.frozen}, report_kind = ${data.kind} where id = ${data.periodId}`;
    await sql`delete from period_sources where period_id = ${data.periodId}`;
    if (data.kind === "jaar") {
      for (const sourceId of data.sourceIds) {
        const found = await sql<{ id: string }>`select id from evaluation_periods where id = ${sourceId} and report_kind <> 'jaar' limit 1`;
        if (found[0]) await sql`insert into period_sources (period_id, source_id) values (${data.periodId}, ${sourceId}) on conflict do nothing`;
      }
    }
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, {
      actorId: context.userId,
      area: "punten",
      action: "periode",
      target: "puntenboek",
      detail: data.frozen ? `bevroren, gewicht ${data.weight}` : `open, gewicht ${data.weight}`,
    });
  });

export const deletePeriod = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { periodId?: string; confirm?: string }) => {
    const periodId = typeof input.periodId === "string" ? input.periodId.trim() : "";
    const confirm = typeof input.confirm === "string" ? input.confirm.trim() : "";
    if (!periodId) throw new Error("Periode ontbreekt.");
    if (confirm !== "WISSEN") throw new Error("Typ WISSEN om deze periode te verwijderen.");
    return { periodId };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ name: string }>`select name from evaluation_periods where id = ${data.periodId} limit 1`;
    if (!rows[0]) throw new Error("Die periode bestaat niet meer.");
    await sql`delete from deliberations where period_id = ${data.periodId}`;
    await sql`delete from evaluation_periods where id = ${data.periodId}`;
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, {
      actorId: context.userId,
      area: "punten",
      action: "periode weg",
      target: rows[0].name,
      detail: "punten, commentaar en rapport van deze periode",
    });
  });

export const publishPeriod = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { periodId: string; published: boolean }) => ({
    periodId: typeof input.periodId === "string" ? input.periodId : "",
    published: Boolean(input.published),
  }))
  .handler(async ({ context, data }) => {
    if (!data.periodId) throw new Error("Periode ontbreekt.");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`
      update evaluation_periods
      set published = ${data.published}, approved_at = ${data.published ? new Date().toISOString() : null}
      where id = ${data.periodId}
    `;
  });

export const saveScoreRule = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { subjectId: string; dwShare: number; noExam: boolean; reportBase: number; roundMode: string; roundTo: string }) => {
    const subjectId = typeof input.subjectId === "string" ? input.subjectId : "";
    if (subjectId.length < 4) throw new Error("Vak ontbreekt.");
    const dwShare = Math.round(Number(input.dwShare));
    if (!Number.isFinite(dwShare) || dwShare < 0 || dwShare > 100) throw new Error("Dagelijks werk moet tussen 0 en 100 procent liggen.");
    const reportBase = Number(input.reportBase) === 100 ? 100 : 20;
    const roundMode = input.roundMode === "up" || input.roundMode === "down" ? input.roundMode : "math";
    const roundTo = input.roundTo === "whole" ? "whole" : "tenth";
    return { subjectId, dwShare, noExam: Boolean(input.noExam), reportBase, roundMode, roundTo };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`
      insert into score_rules (subject_id, dw_share, no_exam, report_base, round_mode, round_to)
      values (${data.subjectId}, ${data.dwShare}, ${data.noExam}, ${data.reportBase}, ${data.roundMode}, ${data.roundTo})
      on conflict (subject_id) do update set
        dw_share = excluded.dw_share,
        no_exam = excluded.no_exam,
        report_base = excluded.report_base,
        round_mode = excluded.round_mode,
        round_to = excluded.round_to
    `;
  });

export const saveAssessment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { periodId: string; classId: string; subjectId: string; title: string; kind: string; maxScore: number; weight: number; date: string; visibleOn?: string; goalIds?: string[] }) => {
    const title = plain(input.title, 120);
    if (title.length < 2) throw new Error("Geef de toets een titel.");
    if (!kindInput.has(input.kind)) throw new Error("Kies een soort evaluatie.");
    const maxScore = scoreOf(input.maxScore);
    const weight = scoreOf(input.weight);
    if (maxScore === null || maxScore <= 0 || maxScore > 1000) throw new Error("Maximum moet tussen 1 en 1000 liggen.");
    if (weight === null || weight <= 0 || weight > 100) throw new Error("Weging moet tussen 0,1 en 100 liggen.");
    return {
      periodId: input.periodId,
      classId: input.classId,
      subjectId: input.subjectId,
      title,
      kind: normalizeKind(input.kind) as ScoreKind,
      maxScore,
      weight,
      date: iso(input.date),
      visibleOn: optionalIso(input.visibleOn),
      goalIds: Array.isArray(input.goalIds) ? input.goalIds.filter((id) => typeof id === "string").slice(0, 24) : [],
    };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    if (!(await mayEdit(sql, viewer, data.classId, data.subjectId))) throw new Error("Je geeft dit vak niet in deze klas.");
    await assertOpen(sql, data.periodId, viewer.isAdmin);
    const rule = (await ruleFor(sql, data.subjectId, data.classId)).rule;
    const periodKind = await sql<{ report_kind: string | null }>`select report_kind from evaluation_periods where id = ${data.periodId} limit 1`;
    if (asKind(periodKind[0]?.report_kind) === "jaar" && data.kind !== "exam") throw new Error("Op een jaarrapport geef je alleen examens in. De andere punten komen uit de gekozen periodes.");
    if (rule.noExam && data.kind === "exam") throw new Error("Dit vak heeft geen examen. Kies een soort dagelijks werk.");
    const id = crypto.randomUUID();
    await sql`
      insert into assessments (id, class_id, subject_id, teacher_id, period_id, title, kind, max_score, weight, assessed_on, visible_on)
      values (${id}, ${data.classId}, ${data.subjectId}, ${viewer.teacherId}, ${data.periodId}, ${data.title}, ${data.kind}, ${data.maxScore}, ${data.weight}, ${data.date}, ${data.visibleOn || null})
    `;
    if (data.goalIds.length > 0) {
      const { contextForClass, resolveGoalStamps } = await import("@/features/lessons/plan-use");
      const lesson = await contextForClass(sql, data.classId, data.subjectId, "");
      if (lesson) {
        const stamps = await resolveGoalStamps(sql, lesson, data.goalIds, "throw");
        for (const snap of stamps) {
          await sql`insert into item_goals (item_id, goal_id, plan_id, plan_version) values (${id}, ${snap.id}, ${snap.planId}, ${snap.version}) on conflict do nothing`;
        }
      }
    }
  });

async function mailFreshMarks(sql: Sql, actorId: string, assessmentId: string, studentIds: string[]) {
  const ids = [...new Set(studentIds.filter((id) => id.length > 0))];
  if (ids.length === 0) return;
  const hidden = await scoresHidden(sql);
  const meta = await sql<{ title: string; subject: string; visible_on: string | Date | null; max_score: number | string }>`
    select a.title, sub.name as subject, a.visible_on, a.max_score
    from assessments a
    join subjects sub on sub.id = a.subject_id
    where a.id = ${assessmentId}
    limit 1
  `;
  const test = meta[0];
  if (!test || concealed(hidden, day(test.visible_on))) return;
  const rows = await sql<{ id: string; first_name: string; score: number | string | null; status: string | null; letter: string | null }>`
    select s.id, s.first_name, e.score, e.status, e.letter
    from students s
    join score_entries e on e.student_id = s.id and e.assessment_id = ${assessmentId}
    where s.id = any(${ids}::text[])
  `;
  const notes = rows.flatMap((row) => {
    const label = markLabel(row.score === null || row.score === undefined ? null : num(row.score), row.status ?? "", row.letter ?? "");
    if (label === "leeg") return [];
    return [{ studentId: row.id, child: row.first_name, label, title: test.title, subjectName: test.subject, max: String(num(test.max_score)) }];
  });
  if (notes.length === 0) return;
  const { notifyGrades } = await import("@/features/profile/notify");
  await notifyGrades(sql, actorId, notes);
}

export const setScoreRelease = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; visibleOn: string }) => ({
    id: typeof input.id === "string" ? input.id : "",
    visibleOn: optionalIso(input.visibleOn),
  }))
  .handler(async ({ context, data }) => {
    if (data.id.length < 8) throw new Error("Toets ontbreekt.");
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const rows = await sql<{ class_id: string; subject_id: string; period_id: string; visible_on: string | Date | null }>`select class_id, subject_id, period_id, visible_on from assessments where id = ${data.id} limit 1`;
    if (!rows[0] || !(await mayEdit(sql, viewer, rows[0].class_id, rows[0].subject_id))) throw new Error("Je mag deze toets niet wijzigen.");
    await assertOpen(sql, rows[0].period_id, viewer.isAdmin);
    const wasHidden = concealed(await scoresHidden(sql), day(rows[0].visible_on));
    await sql`update assessments set visible_on = ${data.visibleOn || null} where id = ${data.id}`;
    const nowHidden = concealed(await scoresHidden(sql), data.visibleOn);
    if (wasHidden && !nowHidden) {
      try {
        const marks = await sql<{ student_id: string }>`select student_id from score_entries where assessment_id = ${data.id}`;
        await mailFreshMarks(sql, context.userId, data.id, marks.map((row) => row.student_id));
      } catch {
        /* het punt blijft zichtbaar, ook als de mail niet vertrekt */
      }
    }
  });

export const setScoreBlackout = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((hide: boolean) => Boolean(hide))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`
      insert into school_flags (id, hide_scores) values ('school', ${data})
      on conflict (id) do update set hide_scores = excluded.hide_scores
    `;
  });

export const deleteAssessment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    if (typeof id !== "string" || id.length < 8) throw new Error("Toets ontbreekt.");
    return id;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const rows = await sql<{ class_id: string; subject_id: string; period_id: string }>`select class_id, subject_id, period_id from assessments where id = ${data} limit 1`;
    if (!rows[0] || !(await mayEdit(sql, viewer, rows[0].class_id, rows[0].subject_id))) throw new Error("Je mag deze toets niet schrappen.");
    await assertOpen(sql, rows[0].period_id, viewer.isAdmin);
    await sql`delete from assessments where id = ${data}`;
  });

export const saveScores = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { assessmentId: string; marks: { studentId: string; score: number | null; comment?: string; status?: string; letter?: string }[] }) => {
    if (typeof input?.assessmentId !== "string" || !Array.isArray(input.marks) || input.marks.length === 0 || input.marks.length > 80) {
      throw new Error("Cijfers ontbreken.");
    }
    return {
      assessmentId: input.assessmentId,
      marks: input.marks.map((mark) => {
        const status = typeof mark.status === "string" ? mark.status.trim().toUpperCase() : "";
        const letter = typeof mark.letter === "string" ? mark.letter.trim().toUpperCase() : "";
        if (!statuses.has(status)) throw new Error("Die code ken ik niet. Gebruik WA, OA, VRIJ of NA.");
        if (!letters.has(letter)) throw new Error("Die letter ken ik niet. Gebruik V, G of ONV.");
        const scored = status || letter ? null : scoreOf(mark.score);
        return {
          studentId: typeof mark.studentId === "string" ? mark.studentId : "",
          score: scored,
          comment: plain(mark.comment, 240),
          status,
          letter: status ? "" : letter,
        };
      }),
    };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    const tests = await sql<{ class_id: string; subject_id: string; period_id: string; max_score: number | string }>`
      select class_id, subject_id, period_id, max_score from assessments where id = ${data.assessmentId} limit 1
    `;
    const test = tests[0];
    if (!test || !(await mayEdit(sql, viewer, test.class_id, test.subject_id))) throw new Error("Je mag deze punten niet invullen.");
    await assertOpen(sql, test.period_id, viewer.isAdmin);
    const maxScore = num(test.max_score);
    const allowed = new Set((await sql<{ id: string }>`select id from students where class_id = ${test.class_id}`).map((row) => row.id));
    const names = new Map((await sql<{ id: string; first_name: string; last_name: string }>`
      select id, first_name, last_name from students where class_id = ${test.class_id}
    `).map((row) => [row.id, `${row.first_name} ${row.last_name}`]));
    const previous = new Map((await sql<{ student_id: string; score: number | string | null; status: string | null; letter: string | null }>`
      select student_id, score, status, letter from score_entries where assessment_id = ${data.assessmentId}
    `).map((row) => [row.student_id, row]));
    const titles = await sql<{ title: string }>`select title from assessments where id = ${data.assessmentId} limit 1`;
    const title = titles[0]?.title ?? "Toets";
    const { recordAudit } = await import("@/features/audit/log");
    const changed: string[] = [];
    for (const mark of data.marks) {
      if (!allowed.has(mark.studentId)) continue;
      if (mark.score !== null && (mark.score < 0 || mark.score > maxScore)) throw new Error(`Een cijfer moet tussen 0 en ${maxScore} liggen.`);
      const before = previous.get(mark.studentId);
      await sql`
        insert into score_entries (id, assessment_id, student_id, score, comment, status, letter)
        values (${crypto.randomUUID()}, ${data.assessmentId}, ${mark.studentId}, ${mark.score}, ${mark.comment}, ${mark.status}, ${mark.letter})
        on conflict (assessment_id, student_id) do update set score = excluded.score, comment = excluded.comment, status = excluded.status, letter = excluded.letter
      `;
      const from = before ? markLabel(before.score === null || before.score === undefined ? null : num(before.score), before.status ?? "", before.letter ?? "") : "leeg";
      const to = markLabel(mark.score, mark.status, mark.letter);
      if (from === to) continue;
      if (from === "leeg" && to === "leeg") continue;
      if (to !== "leeg") changed.push(mark.studentId);
      await recordAudit(sql, {
        actorId: context.userId,
        area: "punten",
        action: "cijfer",
        target: names.get(mark.studentId) ?? "leerling",
        detail: `${title}: ${from} → ${to}/${maxScore}`,
      });
    }
    try {
      await mailFreshMarks(sql, context.userId, data.assessmentId, changed);
    } catch {
      /* de punten blijven bewaard, ook als de mail niet vertrekt */
    }
  });

export const saveConduct = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { periodId: string; studentId: string; conduct: string }) => ({
    periodId: typeof input.periodId === "string" ? input.periodId : "",
    studentId: typeof input.studentId === "string" ? input.studentId : "",
    conduct: plain(input.conduct, 400),
  }))
  .handler(async ({ context, data }) => {
    if (!data.periodId || !data.studentId) throw new Error("Leerling ontbreekt.");
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const viewer = await readViewer(sql, context.userId);
    await assertOpen(sql, data.periodId, viewer.isAdmin);
    const students = await sql<{ class_id: string | null }>`select class_id from students where id = ${data.studentId} limit 1`;
    const classId = students[0]?.class_id;
    if (!classId) throw new Error("Deze leerling zit in geen klas.");
    if (!viewer.isAdmin) {
      const rows = await sql<{ id: string }>`
        select ts.id from teacher_subjects ts
        join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
        where ts.teacher_id = ${viewer.teacherId} and tsc.class_id = ${classId}
        limit 1
      `;
      if (!rows[0]) throw new Error("Je geeft geen les aan deze klas.");
    }
    await sql`
      insert into report_cards (period_id, student_id, conduct)
      values (${data.periodId}, ${data.studentId}, ${data.conduct})
      on conflict (period_id, student_id) do update set conduct = excluded.conduct
    `;
  });

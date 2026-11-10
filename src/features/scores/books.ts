import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { normalizeKind, ruleFrom, type ScoreKind, type ScoreRule } from "@/features/scores/calc";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

const kinds = new Set(["quiz", "synthesis", "task", "practice", "exam", "permanent", "test"]);

export type BookRow = {
  classId: string;
  className: string;
  closed: boolean;
  subjectId: string;
  subjectName: string;
  teachers: { id: string; name: string }[];
  columns: number;
  onReport: boolean;
  ownRule: boolean;
};

export type BookHome = {
  books: BookRow[];
  classes: { id: string; name: string; closed: boolean }[];
  teachers: { id: string; name: string }[];
  subjects: { id: string; name: string }[];
};

export type BookColumn = {
  id: string;
  periodId: string;
  title: string;
  kind: ScoreKind;
  maxScore: number;
  weight: number;
  date: string;
  visibleOn: string;
  marks: number;
  outside: number;
};

export type BookPerson = {
  studentId: string;
  name: string;
  className: string;
  count: number;
};

export type BookDetail = {
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  onReport: boolean;
  ownRule: boolean;
  rule: ScoreRule;
  subjectRule: ScoreRule;
  teachers: { id: string; name: string }[];
  periods: { id: string; name: string; columns: BookColumn[] }[];
  classes: { id: string; name: string }[];
  subjects: { id: string; name: string }[];
  allTeachers: { id: string; name: string }[];
  incoming: BookPerson[];
  departed: BookPerson[];
};

function idOf(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length < 8 || value.length > 80) throw new Error(`${label} ontbreekt.`);
  return value;
}

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}

function day(value: string | Date | null | undefined): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function num(value: number | string | null | undefined): number {
  const parsed = typeof value === "number" ? value : Number(value ?? NaN);
  return Number.isFinite(parsed) ? parsed : 0;
}

function iso(value: unknown): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Datum is ongeldig.");
  return value;
}

function optionalIso(value: unknown): string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}

function scoreOf(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(String(value).replace(",", "."));
  if (!Number.isFinite(parsed)) return null;
  return Math.round(parsed * 10) / 10;
}

function ruleInput(input: { dwShare: number; noExam: boolean; reportBase: number; roundMode: string; roundTo: string }) {
  const dwShare = Math.round(Number(input.dwShare));
  if (!Number.isFinite(dwShare) || dwShare < 0 || dwShare > 100) throw new Error("Dagelijks werk moet tussen 0 en 100 procent liggen.");
  return {
    dwShare,
    noExam: Boolean(input.noExam),
    reportBase: Number(input.reportBase) === 100 ? 100 : 20,
    roundMode: input.roundMode === "up" || input.roundMode === "down" ? input.roundMode : "math",
    roundTo: input.roundTo === "whole" ? "whole" : "tenth",
  };
}

async function adminSql(userId: string): Promise<Sql> {
  await ensureSchoolSchema();
  return requireAdmin(userId);
}

function teacherName(row: { first_name: string; last_name: string }): string {
  return `${row.last_name} ${row.first_name}`.trim();
}

async function linkTeacher(sql: Sql, classId: string, subjectId: string, teacherId: string) {
  const teacher = await sql<{ id: string }>`select id from teachers where id = ${teacherId} limit 1`;
  if (!teacher[0]) throw new Error("Die leerkracht bestaat niet.");
  const linked = await sql<{ id: string }>`select id from teacher_subjects where teacher_id = ${teacherId} and subject_id = ${subjectId} limit 1`;
  const assignmentId = linked[0]?.id ?? crypto.randomUUID();
  if (!linked[0]) {
    await sql`insert into teacher_subjects (id, teacher_id, subject_id) values (${assignmentId}, ${teacherId}, ${subjectId})`;
  }
  await sql`
    insert into teacher_subject_classes (teacher_subject_id, class_id)
    values (${assignmentId}, ${classId})
    on conflict do nothing
  `;
}

export const listScoreBooks = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<BookHome> => {
    const sql = await adminSql(context.userId);
    const pairs = await sql<{ class_id: string; class_name: string; closed_on: string; subject_id: string; subject_name: string }>`
      select class_id, class_name, closed_on, subject_id, subject_name from (
        select c.id as class_id, c.name as class_name, c.closed_on, s.id as subject_id, s.name as subject_name
        from teacher_subject_classes tsc
        join teacher_subjects ts on ts.id = tsc.teacher_subject_id
        join school_classes c on c.id = tsc.class_id
        join subjects s on s.id = ts.subject_id
        union
        select c.id, c.name, c.closed_on, s.id, s.name
        from assessments a
        join school_classes c on c.id = a.class_id
        join subjects s on s.id = a.subject_id
        union
        select c.id, c.name, c.closed_on, s.id, s.name
        from schedule_slots sl
        join school_classes c on c.id = sl.class_id
        join subjects s on s.id = sl.subject_id
        where sl.subject_id is not null
      ) books
      order by class_name, subject_name
    `;
    const staff = await sql<{ class_id: string; subject_id: string; id: string; first_name: string; last_name: string }>`
      select tsc.class_id, ts.subject_id, t.id, t.first_name, t.last_name
      from teacher_subject_classes tsc
      join teacher_subjects ts on ts.id = tsc.teacher_subject_id
      join teachers t on t.id = ts.teacher_id
      order by t.last_name, t.first_name
    `;
    const counts = await sql<{ class_id: string; subject_id: string; n: number | string }>`
      select class_id, subject_id, count(*) as n from assessments group by class_id, subject_id
    `;
    const hidden = await sql<{ class_id: string; subject_id: string }>`
      select class_id, subject_id from report_subject_flags where show = 'nee'
    `;
    const own = await sql<{ class_id: string; subject_id: string }>`select class_id, subject_id from score_rule_classes`;
    const classes = await sql<{ id: string; name: string; closed_on: string }>`select id, name, closed_on from school_classes order by name`;
    const teachers = await sql<{ id: string; first_name: string; last_name: string }>`select id, first_name, last_name from teachers order by last_name, first_name`;
    const subjects = await sql<{ id: string; name: string }>`select id, name from subjects order by name`;
    const byTeacher = new Map<string, { id: string; name: string }[]>();
    for (const row of staff) {
      const key = `${row.class_id}|${row.subject_id}`;
      const list = byTeacher.get(key) ?? [];
      if (!list.some((item) => item.id === row.id)) list.push({ id: row.id, name: teacherName(row) });
      byTeacher.set(key, list);
    }
    const byCount = new Map(counts.map((row) => [`${row.class_id}|${row.subject_id}`, num(row.n)]));
    const off = new Set(hidden.map((row) => `${row.class_id}|${row.subject_id}`));
    const custom = new Set(own.map((row) => `${row.class_id}|${row.subject_id}`));
    return {
      books: pairs.map((row) => {
        const key = `${row.class_id}|${row.subject_id}`;
        return {
          classId: row.class_id,
          className: row.class_name,
          closed: row.closed_on !== "",
          subjectId: row.subject_id,
          subjectName: row.subject_name,
          teachers: byTeacher.get(key) ?? [],
          columns: byCount.get(key) ?? 0,
          onReport: !off.has(key),
          ownRule: custom.has(key),
        };
      }),
      classes: classes.map((row) => ({ id: row.id, name: row.name, closed: row.closed_on !== "" })),
      teachers: teachers.map((row) => ({ id: row.id, name: teacherName(row) })),
      subjects: subjects.map((row) => ({ id: row.id, name: row.name })),
    };
  });

async function loadDetail(sql: Sql, classId: string, subjectId: string): Promise<BookDetail> {
  const classes = await sql<{ id: string; name: string }>`select id, name from school_classes where id = ${classId} limit 1`;
  const subjects = await sql<{ id: string; name: string }>`select id, name from subjects where id = ${subjectId} limit 1`;
  if (!classes[0] || !subjects[0]) throw new Error("Dat puntenboek bestaat niet.");
  const staff = await sql<{ id: string; first_name: string; last_name: string }>`
    select t.id, t.first_name, t.last_name
    from teacher_subject_classes tsc
    join teacher_subjects ts on ts.id = tsc.teacher_subject_id
    join teachers t on t.id = ts.teacher_id
    where tsc.class_id = ${classId} and ts.subject_id = ${subjectId}
    order by t.last_name, t.first_name
  `;
  const allTeachers = await sql<{ id: string; first_name: string; last_name: string }>`select id, first_name, last_name from teachers order by last_name, first_name`;
  const peer = await sql<{ id: string; name: string }>`select id, name from school_classes order by name`;
  const allSubjects = await sql<{ id: string; name: string }>`select id, name from subjects order by name`;
  const flag = await sql<{ show: string }>`select show from report_subject_flags where class_id = ${classId} and subject_id = ${subjectId} limit 1`;
  const subjectRuleRow = await sql<{ dw_share: number | string; no_exam: unknown; report_base: number | string; round_mode: string; round_to: string }>`
    select dw_share, no_exam, report_base, round_mode, round_to from score_rules where subject_id = ${subjectId} limit 1
  `;
  const classRuleRow = await sql<{ dw_share: number | string; no_exam: unknown; report_base: number | string; round_mode: string; round_to: string }>`
    select dw_share, no_exam, report_base, round_mode, round_to
    from score_rule_classes where class_id = ${classId} and subject_id = ${subjectId} limit 1
  `;
  const periods = await sql<{ id: string; name: string }>`select id, name from evaluation_periods order by starts_on`;
  const columns = await sql<{
    id: string; period_id: string; title: string; kind: string; max_score: number | string; weight: number | string;
    assessed_on: string | Date; visible_on: string | Date | null; marks: number | string; outside: number | string;
  }>`
    select a.id, a.period_id, a.title, a.kind, a.max_score, a.weight, a.assessed_on, a.visible_on,
      (select count(*) from score_entries e
        where e.assessment_id = a.id and (e.score is not null or e.status <> '' or e.letter <> '')) as marks,
      (select count(*) from score_entries e
        join students s on s.id = e.student_id
        where e.assessment_id = a.id
          and (s.class_id is distinct from a.class_id)
          and (e.score is not null or e.status <> '' or e.letter <> '')) as outside
    from assessments a
    where a.class_id = ${classId} and a.subject_id = ${subjectId}
    order by a.assessed_on, a.title
  `;
  const incomingRows = await sql<{ student_id: string; first_name: string; last_name: string; class_name: string; n: number | string }>`
    select s.id as student_id, s.first_name, s.last_name, c.name as class_name, count(*) as n
    from score_entries e
    join assessments a on a.id = e.assessment_id
    join students s on s.id = e.student_id
    join school_classes c on c.id = a.class_id
    where s.class_id = ${classId}
      and a.subject_id = ${subjectId}
      and a.class_id <> ${classId}
      and (e.score is not null or e.status <> '' or e.letter <> '')
    group by s.id, s.first_name, s.last_name, c.name
    order by s.last_name, s.first_name
  `;
  const departedRows = await sql<{ student_id: string; first_name: string; last_name: string; class_name: string | null; n: number | string }>`
    select s.id as student_id, s.first_name, s.last_name, c.name as class_name, count(*) as n
    from score_entries e
    join assessments a on a.id = e.assessment_id
    join students s on s.id = e.student_id
    left join school_classes c on c.id = s.class_id
    where a.class_id = ${classId}
      and a.subject_id = ${subjectId}
      and (s.class_id is distinct from ${classId})
      and (e.score is not null or e.status <> '' or e.letter <> '')
    group by s.id, s.first_name, s.last_name, c.name
    order by s.last_name, s.first_name
  `;
  const subjectRule = ruleFrom(subjectRuleRow[0]);
  const byPeriod = new Map<string, BookColumn[]>();
  for (const row of columns) {
    const list = byPeriod.get(row.period_id) ?? [];
    list.push({
      id: row.id,
      periodId: row.period_id,
      title: row.title,
      kind: normalizeKind(row.kind),
      maxScore: num(row.max_score),
      weight: num(row.weight),
      date: day(row.assessed_on),
      visibleOn: day(row.visible_on),
      marks: num(row.marks),
      outside: num(row.outside),
    });
    byPeriod.set(row.period_id, list);
  }
  const incomingMap = new Map<string, BookPerson>();
  for (const row of incomingRows) {
    const name = `${row.first_name} ${row.last_name}`;
    const current = incomingMap.get(row.student_id);
    if (!current) {
      incomingMap.set(row.student_id, { studentId: row.student_id, name, className: row.class_name, count: num(row.n) });
    } else {
      current.count += num(row.n);
      if (!current.className.split(", ").includes(row.class_name)) current.className = `${current.className}, ${row.class_name}`;
    }
  }
  return {
    classId,
    className: classes[0].name,
    subjectId,
    subjectName: subjects[0].name,
    onReport: flag[0]?.show !== "nee",
    ownRule: Boolean(classRuleRow[0]),
    rule: classRuleRow[0] ? ruleFrom(classRuleRow[0]) : subjectRule,
    subjectRule,
    teachers: staff.map((row) => ({ id: row.id, name: teacherName(row) })),
    periods: periods.map((period) => ({ id: period.id, name: period.name, columns: byPeriod.get(period.id) ?? [] })),
    classes: peer.map((row) => ({ id: row.id, name: row.name })),
    subjects: allSubjects.map((row) => ({ id: row.id, name: row.name })),
    allTeachers: allTeachers.map((row) => ({ id: row.id, name: teacherName(row) })),
    incoming: [...incomingMap.values()],
    departed: departedRows.map((row) => ({
      studentId: row.student_id,
      name: `${row.first_name} ${row.last_name}`,
      className: row.class_name ?? "geen klas",
      count: num(row.n),
    })),
  };
}

export const getScoreBookDesk = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { classId?: string; subjectId?: string }) => ({
    classId: idOf(input?.classId, "Klas"),
    subjectId: idOf(input?.subjectId, "Vak"),
  }))
  .handler(async ({ context, data }): Promise<BookDetail> => {
    const sql = await adminSql(context.userId);
    return loadDetail(sql, data.classId, data.subjectId);
  });

export const createScoreBook = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { classId: string; subjectId?: string; subjectName?: string; teacherIds: string[] }) => {
    const teacherIds = [...new Set((input.teacherIds ?? []).filter((id) => typeof id === "string" && id.length >= 8))].slice(0, 8);
    if (teacherIds.length === 0) throw new Error("Koppel minstens één leerkracht.");
    return {
      classId: idOf(input.classId, "Klas"),
      subjectId: typeof input.subjectId === "string" && input.subjectId.length >= 8 ? input.subjectId : "",
      subjectName: plain(input.subjectName, 60),
      teacherIds,
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await adminSql(context.userId);
    const foundClass = await sql<{ id: string }>`select id from school_classes where id = ${data.classId} limit 1`;
    if (!foundClass[0]) throw new Error("Die klas bestaat niet.");
    let subjectId = data.subjectId;
    if (data.subjectName.length >= 2) {
      const known = await sql<{ id: string }>`select id from subjects where lower(name) = lower(${data.subjectName}) limit 1`;
      subjectId = known[0]?.id ?? "";
      if (!subjectId) {
        subjectId = crypto.randomUUID();
        await sql`insert into subjects (id, name) values (${subjectId}, ${data.subjectName})`;
      }
    }
    if (!subjectId) throw new Error("Kies een vak of typ een nieuwe naam.");
    const subject = await sql<{ name: string }>`select name from subjects where id = ${subjectId} limit 1`;
    if (!subject[0]) throw new Error("Dat vak bestaat niet.");
    for (const teacherId of data.teacherIds) await linkTeacher(sql, data.classId, subjectId, teacherId);
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, { actorId: context.userId, area: "punten", action: "puntenboek", target: subject[0].name, detail: `${data.teacherIds.length} collega’s gekoppeld` });
    return { classId: data.classId, subjectId };
  });

export const linkBookTeacher = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { classId: string; subjectId: string; teacherId: string }) => ({
    classId: idOf(input.classId, "Klas"),
    subjectId: idOf(input.subjectId, "Vak"),
    teacherId: idOf(input.teacherId, "Leerkracht"),
  }))
  .handler(async ({ context, data }) => {
    const sql = await adminSql(context.userId);
    await linkTeacher(sql, data.classId, data.subjectId, data.teacherId);
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, { actorId: context.userId, area: "punten", action: "collega gekoppeld", target: data.teacherId, detail: "deelt hetzelfde puntenboek" });
    return "De collega deelt nu dit puntenboek.";
  });

export const unlinkBookTeacher = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { classId: string; subjectId: string; teacherId: string }) => ({
    classId: idOf(input.classId, "Klas"),
    subjectId: idOf(input.subjectId, "Vak"),
    teacherId: idOf(input.teacherId, "Leerkracht"),
  }))
  .handler(async ({ context, data }) => {
    const sql = await adminSql(context.userId);
    const rows = await sql<{ id: string }>`
      select id from teacher_subjects where teacher_id = ${data.teacherId} and subject_id = ${data.subjectId} limit 1
    `;
    if (!rows[0]) return "Die collega stond niet op dit boek.";
    await sql`delete from teacher_subject_classes where teacher_subject_id = ${rows[0].id} and class_id = ${data.classId}`;
    const left = await sql<{ class_id: string }>`select class_id from teacher_subject_classes where teacher_subject_id = ${rows[0].id} limit 1`;
    if (!left[0]) await sql`delete from teacher_subjects where id = ${rows[0].id}`;
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, { actorId: context.userId, area: "punten", action: "collega losgekoppeld", target: data.teacherId, detail: "punten blijven op de klas staan" });
    return "De collega ziet dit puntenboek niet meer. De punten blijven op de klas staan.";
  });

export const setBookOnReport = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { classId: string; subjectId: string; onReport: boolean }) => ({
    classId: idOf(input.classId, "Klas"),
    subjectId: idOf(input.subjectId, "Vak"),
    onReport: Boolean(input.onReport),
  }))
  .handler(async ({ context, data }) => {
    const sql = await adminSql(context.userId);
    await sql`
      insert into report_subject_flags (class_id, subject_id, show)
      values (${data.classId}, ${data.subjectId}, ${data.onReport ? "ja" : "nee"})
      on conflict (class_id, subject_id) do update set show = excluded.show
    `;
    return data.onReport
      ? "Dit vak staat weer op het rapport van deze klas."
      : "Dit vak staat niet meer op het rapport van deze klas. De punten blijven in het boek.";
  });

export const saveClassRule = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { classId: string; subjectId: string; dwShare: number; noExam: boolean; reportBase: number; roundMode: string; roundTo: string }) => ({
    classId: idOf(input.classId, "Klas"),
    subjectId: idOf(input.subjectId, "Vak"),
    ...ruleInput(input),
  }))
  .handler(async ({ context, data }) => {
    const sql = await adminSql(context.userId);
    await sql`
      insert into score_rule_classes (class_id, subject_id, dw_share, no_exam, report_base, round_mode, round_to)
      values (${data.classId}, ${data.subjectId}, ${data.dwShare}, ${data.noExam}, ${data.reportBase}, ${data.roundMode}, ${data.roundTo})
      on conflict (class_id, subject_id) do update set
        dw_share = excluded.dw_share,
        no_exam = excluded.no_exam,
        report_base = excluded.report_base,
        round_mode = excluded.round_mode,
        round_to = excluded.round_to
    `;
    return "De rekenregel geldt nu alleen voor deze klas.";
  });

export const clearClassRule = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { classId: string; subjectId: string }) => ({
    classId: idOf(input.classId, "Klas"),
    subjectId: idOf(input.subjectId, "Vak"),
  }))
  .handler(async ({ context, data }) => {
    const sql = await adminSql(context.userId);
    await sql`delete from score_rule_classes where class_id = ${data.classId} and subject_id = ${data.subjectId}`;
    return "Deze klas volgt weer de regel van het vak.";
  });

export const saveBookColumn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    id: string; title: string; kind: string; maxScore: number; weight: number; date: string; visibleOn?: string;
    classId: string; periodId: string; subjectId: string;
  }) => {
    const title = plain(input.title, 120);
    if (title.length < 2) throw new Error("Geef de evaluatie een titel.");
    if (!kinds.has(input.kind)) throw new Error("Kies een soort evaluatie.");
    const maxScore = scoreOf(input.maxScore);
    const weight = scoreOf(input.weight);
    if (maxScore === null || maxScore <= 0 || maxScore > 1000) throw new Error("Maximum moet tussen 1 en 1000 liggen.");
    if (weight === null || weight <= 0 || weight > 100) throw new Error("Weging moet tussen 0,1 en 100 liggen.");
    return {
      id: idOf(input.id, "Evaluatie"),
      title,
      kind: normalizeKind(input.kind),
      maxScore,
      weight,
      date: iso(input.date),
      visibleOn: optionalIso(input.visibleOn),
      classId: idOf(input.classId, "Klas"),
      periodId: idOf(input.periodId, "Periode"),
      subjectId: idOf(input.subjectId, "Vak"),
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await adminSql(context.userId);
    const current = await sql<{ id: string; class_id: string; subject_id: string; period_id: string }>`
      select id, class_id, subject_id, period_id from assessments where id = ${data.id} limit 1
    `;
    if (!current[0]) throw new Error("Die evaluatie bestaat niet meer.");
    const klass = await sql<{ id: string }>`select id from school_classes where id = ${data.classId} limit 1`;
    const period = await sql<{ id: string }>`select id from evaluation_periods where id = ${data.periodId} limit 1`;
    const subject = await sql<{ id: string }>`select id from subjects where id = ${data.subjectId} limit 1`;
    if (!klass[0] || !period[0] || !subject[0]) throw new Error("Klas, periode of vak bestaat niet.");
    const own = await sql<{ no_exam: unknown }>`
      select no_exam from score_rule_classes where class_id = ${data.classId} and subject_id = ${data.subjectId} limit 1
    `;
    const shared = own[0]
      ? own
      : await sql<{ no_exam: unknown }>`select no_exam from score_rules where subject_id = ${data.subjectId} limit 1`;
    if (ruleFrom(shared[0]).noExam && data.kind === "exam") throw new Error("Die klas heeft geen examen voor dit vak.");
    await sql`
      update assessments
      set title = ${data.title}, kind = ${data.kind}, max_score = ${data.maxScore}, weight = ${data.weight},
          assessed_on = ${data.date}, visible_on = ${data.visibleOn || null},
          class_id = ${data.classId}, period_id = ${data.periodId}, subject_id = ${data.subjectId}
      where id = ${data.id}
    `;
    const moved = current[0].class_id !== data.classId || current[0].period_id !== data.periodId || current[0].subject_id !== data.subjectId;
    const outside = await sql<{ n: number | string }>`
      select count(*) as n from score_entries e
      join students s on s.id = e.student_id
      where e.assessment_id = ${data.id}
        and (s.class_id is distinct from ${data.classId})
        and (e.score is not null or e.status <> '' or e.letter <> '')
    `;
    const stray = num(outside[0]?.n);
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, {
      actorId: context.userId,
      area: "punten",
      action: moved ? "kolom verplaatst" : "kolom aangepast",
      target: data.title,
      detail: moved ? "klas, periode of vak gewijzigd" : "titel, weging of datum",
    });
    if (!moved) return "De evaluatie is aangepast. Leerlingen krijgen daar geen nieuwe mail van.";
    return stray > 0
      ? `De evaluatie hangt nu aan de gekozen klas. ${stray} punten zijn van leerlingen die daar niet in zitten. Neem die mee als het rapport ze moet tonen.`
      : "De evaluatie hangt nu aan de gekozen klas en telt mee op dat rapport.";
  });

export const copyBookColumns = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { classId: string; subjectId: string; periodId: string; targetClassIds: string[]; columnIds: string[]; linkTeachers?: boolean }) => {
    const targetClassIds = [...new Set((input.targetClassIds ?? []).filter((id) => typeof id === "string" && id.length >= 8))].slice(0, 40);
    const columnIds = [...new Set((input.columnIds ?? []).filter((id) => typeof id === "string" && id.length >= 8))].slice(0, 80);
    if (targetClassIds.length === 0 || columnIds.length === 0) throw new Error("Kies kolommen en minstens één klas.");
    return {
      classId: idOf(input.classId, "Klas"),
      subjectId: idOf(input.subjectId, "Vak"),
      periodId: idOf(input.periodId, "Periode"),
      targetClassIds,
      columnIds,
      linkTeachers: input.linkTeachers !== false,
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await adminSql(context.userId);
    const columns = await sql<{ id: string; title: string; kind: string; max_score: number | string; weight: number | string; assessed_on: string | Date; visible_on: string | Date | null }>`
      select id, title, kind, max_score, weight, assessed_on, visible_on
      from assessments
      where class_id = ${data.classId} and subject_id = ${data.subjectId} and period_id = ${data.periodId}
        and id = any(${data.columnIds}::text[])
    `;
    if (columns.length === 0) throw new Error("Die kolommen zitten niet in dit puntenboek.");
    const teachers = data.linkTeachers
      ? await sql<{ teacher_id: string }>`
          select ts.teacher_id
          from teacher_subject_classes tsc
          join teacher_subjects ts on ts.id = tsc.teacher_subject_id
          where tsc.class_id = ${data.classId} and ts.subject_id = ${data.subjectId}
        `
      : [];
    let made = 0;
    let skipped = 0;
    for (const classId of data.targetClassIds) {
      if (classId === data.classId) continue;
      const exists = await sql<{ id: string }>`select id from school_classes where id = ${classId} limit 1`;
      if (!exists[0]) continue;
      for (const column of columns) {
        const when = day(column.assessed_on);
        const twin = await sql<{ id: string }>`
          select id from assessments
          where class_id = ${classId} and subject_id = ${data.subjectId} and period_id = ${data.periodId}
            and lower(title) = lower(${column.title}) and kind = ${column.kind} and assessed_on = ${when}
          limit 1
        `;
        if (twin[0]) {
          skipped += 1;
          continue;
        }
        const id = crypto.randomUUID();
        await sql`
          insert into assessments (id, class_id, subject_id, teacher_id, period_id, title, kind, max_score, weight, assessed_on, visible_on)
          values (${id}, ${classId}, ${data.subjectId}, ${null}, ${data.periodId}, ${column.title}, ${column.kind}, ${num(column.max_score)}, ${num(column.weight)}, ${when}, ${day(column.visible_on) || null})
        `;
        await sql`insert into item_goals (item_id, goal_id, plan_id, plan_version) select ${id}, goal_id, plan_id, plan_version from item_goals where item_id = ${column.id}`;
        made += 1;
      }
      for (const teacher of teachers) await linkTeacher(sql, classId, data.subjectId, teacher.teacher_id);
    }
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, { actorId: context.userId, area: "punten", action: "kolommen gekopieerd", target: data.subjectId, detail: `${made} nieuw, ${skipped} bestonden al` });
    return `${made} kolommen gekopieerd, zonder punten.${skipped ? ` ${skipped} bestonden al en zijn overgeslagen.` : ""}${data.linkTeachers ? " Dezelfde collega’s zijn mee gekoppeld." : ""}`;
  });

async function carryOne(sql: Sql, studentId: string, toClassId: string, subjectId: string, periodId: string) {
  const rows = await sql<{
    id: string; period_id: string; title: string; kind: string; max_score: number | string; weight: number | string;
    assessed_on: string | Date; visible_on: string | Date | null; score: number | string | null; comment: string; status: string; letter: string;
  }>`
    select a.id, a.period_id, a.title, a.kind, a.max_score, a.weight, a.assessed_on, a.visible_on,
           e.score, e.comment, e.status, e.letter
    from score_entries e
    join assessments a on a.id = e.assessment_id
    where e.student_id = ${studentId}
      and a.subject_id = ${subjectId}
      and a.class_id <> ${toClassId}
      and (${periodId} = '' or a.period_id = ${periodId})
      and (e.score is not null or e.status <> '' or e.letter <> '')
  `;
  let copied = 0;
  let skipped = 0;
  let created = 0;
  for (const row of rows) {
    const when = day(row.assessed_on);
    const target = await sql<{ id: string }>`
      select id from assessments
      where class_id = ${toClassId} and subject_id = ${subjectId} and period_id = ${row.period_id}
        and lower(title) = lower(${row.title}) and kind = ${row.kind} and assessed_on = ${when}
      limit 1
    `;
    let assessmentId = target[0]?.id ?? "";
    if (!assessmentId) {
      assessmentId = crypto.randomUUID();
      await sql`
        insert into assessments (id, class_id, subject_id, teacher_id, period_id, title, kind, max_score, weight, assessed_on, visible_on)
        values (${assessmentId}, ${toClassId}, ${subjectId}, ${null}, ${row.period_id}, ${row.title}, ${row.kind}, ${num(row.max_score)}, ${num(row.weight)}, ${when}, ${day(row.visible_on) || null})
      `;
      await sql`insert into item_goals (item_id, goal_id, plan_id, plan_version) select ${assessmentId}, goal_id, plan_id, plan_version from item_goals where item_id = ${row.id}`;
      created += 1;
    }
    const existing = await sql<{ score: number | string | null; status: string | null; letter: string | null }>`
      select score, status, letter from score_entries where assessment_id = ${assessmentId} and student_id = ${studentId} limit 1
    `;
    const filled = existing[0] && (existing[0].score !== null && existing[0].score !== undefined || (existing[0].status ?? "") !== "" || (existing[0].letter ?? "") !== "");
    if (filled) {
      skipped += 1;
      continue;
    }
    await sql`
      insert into score_entries (id, assessment_id, student_id, score, comment, status, letter)
      values (${crypto.randomUUID()}, ${assessmentId}, ${studentId}, ${row.score}, ${row.comment ?? ""}, ${row.status ?? ""}, ${row.letter ?? ""})
      on conflict (assessment_id, student_id) do update
        set score = excluded.score, comment = excluded.comment, status = excluded.status, letter = excluded.letter
    `;
    copied += 1;
  }
  return { copied, skipped, created };
}

function carryText(result: { copied: number; skipped: number; created: number }, where: string): string {
  return `${result.copied} punten staan nu op ${where}.${result.created ? ` ${result.created} kolommen zijn aangemaakt.` : ""}${result.skipped ? ` ${result.skipped} stonden er al en zijn niet overschreven.` : ""} De oude klas bewaart een kopie, maar het rapport volgt de klas waar de leerling nu zit.`;
}

export const carryPupilMarks = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { studentId: string; toClassId: string; subjectId: string; periodId?: string }) => ({
    studentId: idOf(input.studentId, "Leerling"),
    toClassId: idOf(input.toClassId, "Klas"),
    subjectId: idOf(input.subjectId, "Vak"),
    periodId: typeof input.periodId === "string" && input.periodId.length >= 8 ? input.periodId : "",
  }))
  .handler(async ({ context, data }) => {
    const sql = await adminSql(context.userId);
    const pupil = await sql<{ first_name: string; last_name: string; class_id: string | null }>`
      select first_name, last_name, class_id from students where id = ${data.studentId} limit 1
    `;
    if (!pupil[0]) throw new Error("Die leerling bestaat niet.");
    if (pupil[0].class_id !== data.toClassId) throw new Error("Zet de leerling eerst in de klas waar het rapport hoort.");
    const klass = await sql<{ name: string }>`select name from school_classes where id = ${data.toClassId} limit 1`;
    const result = await carryOne(sql, data.studentId, data.toClassId, data.subjectId, data.periodId);
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, {
      actorId: context.userId,
      area: "punten",
      action: "punten meegenomen",
      target: `${pupil[0].first_name} ${pupil[0].last_name}`,
      detail: `${result.copied} naar ${klass[0]?.name ?? "klas"}`,
    });
    return carryText(result, klass[0]?.name ?? "de klas");
  });

export const carryClassMarks = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { classId: string; subjectId: string }) => ({
    classId: idOf(input.classId, "Klas"),
    subjectId: idOf(input.subjectId, "Vak"),
  }))
  .handler(async ({ context, data }) => {
    const sql = await adminSql(context.userId);
    const pupils = await sql<{ id: string }>`
      select distinct s.id
      from students s
      join score_entries e on e.student_id = s.id
      join assessments a on a.id = e.assessment_id
      where s.class_id = ${data.classId}
        and a.subject_id = ${data.subjectId}
        and a.class_id <> ${data.classId}
        and (e.score is not null or e.status <> '' or e.letter <> '')
    `;
    const total = { copied: 0, skipped: 0, created: 0 };
    for (const pupil of pupils) {
      const part = await carryOne(sql, pupil.id, data.classId, data.subjectId, "");
      total.copied += part.copied;
      total.skipped += part.skipped;
      total.created += part.created;
    }
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, { actorId: context.userId, area: "punten", action: "punten meegenomen", target: data.classId, detail: `${total.copied} punten, ${pupils.length} leerlingen` });
    return carryText(total, "deze klas");
  });

export const mergeSubjects = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { keepId: string; dropId: string; confirmName: string }) => ({
    keepId: idOf(input.keepId, "Vak"),
    dropId: idOf(input.dropId, "Vak"),
    confirmName: plain(input.confirmName, 60),
  }))
  .handler(async ({ context, data }) => {
    if (data.keepId === data.dropId) throw new Error("Kies twee verschillende vakken.");
    const sql = await adminSql(context.userId);
    const keep = await sql<{ name: string }>`select name from subjects where id = ${data.keepId} limit 1`;
    const drop = await sql<{ name: string }>`select name from subjects where id = ${data.dropId} limit 1`;
    if (!keep[0] || !drop[0]) throw new Error("Een van de vakken bestaat niet meer.");
    if (data.confirmName.toLowerCase() !== drop[0].name.toLowerCase()) throw new Error("Typ de naam van het vak dat verdwijnt.");
    await sql`update assessments set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
    await sql`update schedule_slots set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
    await sql`update course_posts set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
    await sql`update course_folders set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
    await sql`update course_tasks set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
    await sql`update course_quizzes set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
    await sql`update course_links set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
    await sql`
      update subject_comments as d
      set subject_id = ${data.keepId}
      where d.subject_id = ${data.dropId}
        and not exists (
          select 1 from subject_comments k
          where k.period_id = d.period_id and k.student_id = d.student_id and k.subject_id = ${data.keepId}
        )
    `;
    await sql`delete from subject_comments where subject_id = ${data.dropId}`;
    const assignments = await sql<{ id: string; teacher_id: string }>`select id, teacher_id from teacher_subjects where subject_id = ${data.dropId}`;
    for (const row of assignments) {
      const twin = await sql<{ id: string }>`select id from teacher_subjects where teacher_id = ${row.teacher_id} and subject_id = ${data.keepId} limit 1`;
      if (twin[0]) {
        const classes = await sql<{ class_id: string }>`select class_id from teacher_subject_classes where teacher_subject_id = ${row.id}`;
        for (const item of classes) {
          await sql`
            insert into teacher_subject_classes (teacher_subject_id, class_id)
            values (${twin[0].id}, ${item.class_id})
            on conflict do nothing
          `;
        }
        await sql`delete from teacher_subjects where id = ${row.id}`;
      } else {
        await sql`update teacher_subjects set subject_id = ${data.keepId} where id = ${row.id}`;
      }
    }
    const keepRule = await sql<{ subject_id: string }>`select subject_id from score_rules where subject_id = ${data.keepId} limit 1`;
    if (keepRule[0]) await sql`delete from score_rules where subject_id = ${data.dropId}`;
    else await sql`update score_rules set subject_id = ${data.keepId} where subject_id = ${data.dropId}`;
    const classRules = await sql<{ class_id: string }>`select class_id from score_rule_classes where subject_id = ${data.dropId}`;
    for (const row of classRules) {
      const twin = await sql<{ class_id: string }>`
        select class_id from score_rule_classes where class_id = ${row.class_id} and subject_id = ${data.keepId} limit 1
      `;
      if (twin[0]) await sql`delete from score_rule_classes where class_id = ${row.class_id} and subject_id = ${data.dropId}`;
      else await sql`update score_rule_classes set subject_id = ${data.keepId} where class_id = ${row.class_id} and subject_id = ${data.dropId}`;
    }
    const flags = await sql<{ class_id: string }>`select class_id from report_subject_flags where subject_id = ${data.dropId}`;
    for (const row of flags) {
      const twin = await sql<{ class_id: string }>`
        select class_id from report_subject_flags where class_id = ${row.class_id} and subject_id = ${data.keepId} limit 1
      `;
      if (twin[0]) await sql`delete from report_subject_flags where class_id = ${row.class_id} and subject_id = ${data.dropId}`;
      else await sql`update report_subject_flags set subject_id = ${data.keepId} where class_id = ${row.class_id} and subject_id = ${data.dropId}`;
    }
    await sql`delete from subjects where id = ${data.dropId}`;
    const { recordAudit } = await import("@/features/audit/log");
    await recordAudit(sql, { actorId: context.userId, area: "punten", action: "vakken samengevoegd", target: keep[0].name, detail: `${drop[0].name} verdwijnt` });
    return `${drop[0].name} is samengevoegd met ${keep[0].name}. Punten, rooster en rapportcommentaar volgen het vak dat blijft.`;
  });

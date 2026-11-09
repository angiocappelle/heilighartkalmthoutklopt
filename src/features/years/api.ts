import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { reportFigure, ruleFrom, subjectResult, type MarkItem } from "@/features/scores/calc";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

export type YearStudent = {
  id: string;
  firstName: string;
  lastName: string;
  number: string;
  email: string;
  classId: string;
};

export type YearClass = { id: string; name: string; grade: string; count: number };

export type YearDesk = {
  open: { id: string; label: string; startsOn: string; endsOn: string; classes: number; students: number };
  next: { id: string; label: string; startsOn: string; endsOn: string };
  classes: YearClass[];
  students: YearStudent[];
};

export type ArchiveYear = { id: string; label: string; startsOn: string; endsOn: string };

export type ArchiveHome = {
  years: ArchiveYear[];
  yearId: string;
  children: { id: string; name: string; className: string }[];
  studentId: string;
  periods: { name: string; lines: { subject: string; score: string; comment: string }[]; council: string }[];
  absences: { absent: number; late: number };
  tasks: { title: string; on: string; kind: string }[];
};

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().slice(0, max);
}

function day(value: unknown): string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}

function stamp(value: string | Date | null | undefined): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

async function ensureYears(sql: Sql) {
  const rows = await sql<{ id: string; phase: string }>`select id, phase from school_years`;
  if (!rows.some((row) => row.phase === "open")) {
    await sql`
      insert into school_years (id, label, phase, starts_on, ends_on)
      values ('year-open', '2026-2027', 'open', '2026-09-01', '2027-06-30')
      on conflict (id) do nothing
    `;
  }
  if (!rows.some((row) => row.phase === "next")) {
    await sql`
      insert into school_years (id, label, phase, starts_on, ends_on)
      values ('year-next', '2027-2028', 'next', '2027-09-01', '2028-06-30')
      on conflict (id) do nothing
    `;
  }
}

export const getYearDesk = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<YearDesk> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await ensureYears(sql);
    const years = await sql<{ id: string; label: string; phase: string; starts_on: string | Date; ends_on: string | Date }>`
      select id, label, phase, starts_on, ends_on from school_years where phase in ('open', 'next')
    `;
    const open = years.find((row) => row.phase === "open")!;
    const next = years.find((row) => row.phase === "next")!;
    const live = await sql<{ classes: number | string; students: number | string }>`
      select
        (select count(*) from school_classes where closed_on = '') as classes,
        (select count(*) from students s join school_classes c on c.id = s.class_id where c.closed_on = '') as students
    `;
    const classes = await sql<{ id: string; name: string; grade: string; count: number | string }>`
      select c.id, c.name, c.grade, count(s.id) as count
      from year_classes c
      left join year_students s on s.class_id = c.id
      where c.year_id = ${next.id}
      group by c.id, c.name, c.grade
      order by c.name
    `;
    const students = await sql<{ id: string; first_name: string; last_name: string; student_number: string; email: string; class_id: string | null }>`
      select id, first_name, last_name, student_number, email, class_id
      from year_students where year_id = ${next.id}
      order by last_name, first_name
    `;
    return {
      open: { id: open.id, label: open.label, startsOn: stamp(open.starts_on), endsOn: stamp(open.ends_on), classes: Number(live[0]?.classes ?? 0), students: Number(live[0]?.students ?? 0) },
      next: { id: next.id, label: next.label, startsOn: stamp(next.starts_on), endsOn: stamp(next.ends_on) },
      classes: classes.map((row) => ({ id: row.id, name: row.name, grade: row.grade, count: Number(row.count) })),
      students: students.map((row) => ({ id: row.id, firstName: row.first_name, lastName: row.last_name, number: row.student_number, email: row.email, classId: row.class_id ?? "" })),
    };
  });

export const saveYearLabels = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { openLabel: string; openStart: string; openEnd: string; nextLabel: string; nextStart: string; nextEnd: string }) => {
    const openStart = day(input.openStart);
    const openEnd = day(input.openEnd);
    const nextStart = day(input.nextStart);
    const nextEnd = day(input.nextEnd);
    if (!openStart || !openEnd || !nextStart || !nextEnd) throw new Error("Vul begin- en einddatum in.");
    if (openEnd < openStart || nextEnd < nextStart) throw new Error("De einddatum ligt voor de startdatum.");
    return {
      openLabel: plain(input.openLabel, 40) || "Schooljaar",
      openStart,
      openEnd,
      nextLabel: plain(input.nextLabel, 40) || "Volgend schooljaar",
      nextStart,
      nextEnd,
    };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await ensureYears(sql);
    await sql`update school_years set label = ${data.openLabel}, starts_on = ${data.openStart}, ends_on = ${data.openEnd} where phase = 'open'`;
    await sql`update school_years set label = ${data.nextLabel}, starts_on = ${data.nextStart}, ends_on = ${data.nextEnd} where phase = 'next'`;
  });

export const saveNextClass = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { name: string; grade: string }) => {
    const name = plain(input.name, 20);
    if (name.length < 1) throw new Error("Geef de klas een naam.");
    return { name, grade: plain(input.grade, 8) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await ensureYears(sql);
    const next = await sql<{ id: string }>`select id from school_years where phase = 'next' limit 1`;
    const yearId = next[0]?.id;
    if (!yearId) throw new Error("Er is geen volgend schooljaar.");
    const same = await sql<{ id: string }>`select id from year_classes where year_id = ${yearId} and lower(name) = lower(${data.name}) limit 1`;
    if (same[0]) throw new Error("Die klas staat al in de voorbereiding.");
    await sql`insert into year_classes (id, year_id, name, grade) values (${crypto.randomUUID()}, ${yearId}, ${data.name}, ${data.grade})`;
  });

export const deleteNextClass = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => plain(id, 80))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`delete from year_classes where id = ${data}`;
  });

export const saveNextStudent = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { firstName: string; lastName: string; number: string; email: string; classId: string }) => {
    const firstName = plain(input.firstName, 60);
    const lastName = plain(input.lastName, 60);
    if (!firstName || !lastName) throw new Error("Voor- en achternaam zijn verplicht.");
    return { firstName, lastName, number: plain(input.number, 32), email: plain(input.email, 120).toLowerCase(), classId: plain(input.classId, 80) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await ensureYears(sql);
    const next = await sql<{ id: string }>`select id from school_years where phase = 'next' limit 1`;
    const yearId = next[0]?.id ?? "";
    const source = data.number
      ? await sql<{ id: string }>`select id from students where student_number = ${data.number} limit 1`
      : await sql<{ id: string }>`select id from students where lower(first_name) = lower(${data.firstName}) and lower(last_name) = lower(${data.lastName}) limit 1`;
    await sql`
      insert into year_students (id, year_id, class_id, source_student_id, first_name, last_name, student_number, email)
      values (${crypto.randomUUID()}, ${yearId}, ${data.classId || null}, ${source[0]?.id ?? null}, ${data.firstName}, ${data.lastName}, ${data.number}, ${data.email})
    `;
  });

export const deleteNextStudent = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => plain(id, 80))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`delete from year_students where id = ${data}`;
  });

export const importNextStudents = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((text: string) => {
    if (typeof text !== "string" || text.length < 2 || text.length > 1_000_000) throw new Error("Het bestand is leeg of te groot.");
    return text;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await ensureYears(sql);
    const next = await sql<{ id: string }>`select id from school_years where phase = 'next' limit 1`;
    const yearId = next[0]?.id ?? "";
    const lines = data.split(/\r?\n/).filter((line) => line.trim());
    const head = (lines[0] ?? "").split(/[;,]/).map((cell) => cell.trim().toLowerCase());
    const at = (names: string[]) => head.findIndex((cell) => names.includes(cell));
    const first = at(["voornaam", "firstname"]);
    const last = at(["achternaam", "naam", "lastname"]);
    const klas = at(["klas", "class"]);
    const number = at(["leerlingnummer", "nummer"]);
    const email = at(["email", "e-mail"]);
    if (first < 0 || last < 0 || klas < 0) throw new Error("De CSV heeft voornaam, achternaam en klas nodig.");
    let created = 0;
    for (const line of lines.slice(1)) {
      const cells = line.split(/[;,]/).map((cell) => cell.trim());
      const firstName = cells[first] ?? "";
      const lastName = cells[last] ?? "";
      const className = cells[klas] ?? "";
      if (!firstName || !lastName || !className) continue;
      let classRow = await sql<{ id: string }>`select id from year_classes where year_id = ${yearId} and lower(name) = lower(${className}) limit 1`;
      if (!classRow[0]) {
        const id = crypto.randomUUID();
        await sql`insert into year_classes (id, year_id, name) values (${id}, ${yearId}, ${className.slice(0, 20)})`;
        classRow = [{ id }];
      }
      const studentNumber = number >= 0 ? (cells[number] ?? "").slice(0, 32) : "";
      const mail = email >= 0 ? (cells[email] ?? "").toLowerCase().slice(0, 120) : "";
      const source = studentNumber
        ? await sql<{ id: string }>`select id from students where student_number = ${studentNumber} limit 1`
        : [];
      await sql`
        insert into year_students (id, year_id, class_id, source_student_id, first_name, last_name, student_number, email)
        values (${crypto.randomUUID()}, ${yearId}, ${classRow[0].id}, ${source[0]?.id ?? null}, ${firstName.slice(0, 60)}, ${lastName.slice(0, 60)}, ${studentNumber}, ${mail})
      `;
      created += 1;
    }
    return `${created} leerlingen in de voorbereiding gezet.`;
  });

export const startNextYear = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await ensureYears(sql);
    const years = await sql<{ id: string; label: string; phase: string; starts_on: string | Date; ends_on: string | Date }>`
      select id, label, phase, starts_on, ends_on from school_years where phase in ('open', 'next')
    `;
    const open = years.find((row) => row.phase === "open");
    const next = years.find((row) => row.phase === "next");
    if (!open || !next) throw new Error("Schooljaren ontbreken.");
    const draftClasses = await sql<{ id: string; name: string; grade: string }>`select id, name, grade from year_classes where year_id = ${next.id}`;
    if (draftClasses.length === 0) throw new Error("Zet eerst klassen in het volgend schooljaar.");
    const live = await sql<{ id: string; class_id: string; class_name: string }>`
      select s.id, s.class_id, c.name as class_name
      from students s join school_classes c on c.id = s.class_id
      where c.closed_on = ''
    `;
    for (const row of live) {
      await sql`
        insert into year_memberships (year_id, student_id, class_id, class_name)
        values (${open.id}, ${row.id}, ${row.class_id}, ${row.class_name})
        on conflict (year_id, student_id) do nothing
      `;
    }
    await sql`update school_classes set closed_on = ${open.id} where closed_on = ''`;
    await sql`
      update evaluation_periods
      set year_label = ${open.label}
      where year_label = '' and starts_on <= ${stamp(open.ends_on)}
    `;
    const classMap = new Map<string, string>();
    for (const item of draftClasses) {
      const id = crypto.randomUUID();
      classMap.set(item.id, id);
      await sql`insert into school_classes (id, name, grade) values (${id}, ${item.name}, ${item.grade})`;
    }
    const drafts = await sql<{ id: string; class_id: string | null; source_student_id: string | null; first_name: string; last_name: string; student_number: string; email: string }>`
      select id, class_id, source_student_id, first_name, last_name, student_number, email from year_students where year_id = ${next.id}
    `;
    for (const pupil of drafts) {
      const classId = pupil.class_id ? classMap.get(pupil.class_id) ?? null : null;
      if (!classId) continue;
      const existing = pupil.source_student_id
        ? await sql<{ id: string }>`select id from students where id = ${pupil.source_student_id} limit 1`
        : pupil.student_number
          ? await sql<{ id: string }>`select id from students where student_number = ${pupil.student_number} limit 1`
          : [];
      if (existing[0]) {
        await sql`
          update students
          set class_id = ${classId}, first_name = ${pupil.first_name}, last_name = ${pupil.last_name},
              email = case when ${pupil.email} = '' then email else ${pupil.email} end
          where id = ${existing[0].id}
        `;
      } else {
        await sql`
          insert into students (id, first_name, last_name, student_number, class_id, email)
          values (${crypto.randomUUID()}, ${pupil.first_name}, ${pupil.last_name}, ${pupil.student_number}, ${classId}, ${pupil.email})
        `;
      }
    }
    await sql`update school_years set phase = 'archive' where id = ${open.id}`;
    await sql`update school_years set phase = 'open' where id = ${next.id}`;
    const startYear = Number(stamp(next.starts_on).slice(0, 4)) + 1;
    await sql`
      insert into school_years (id, label, phase, starts_on, ends_on)
      values (${crypto.randomUUID()}, ${`${startYear}-${startYear + 1}`}, 'next', ${`${startYear}-09-01`}, ${`${startYear + 1}-06-30`})
    `;
    return `${next.label} is nu het lopende jaar. ${open.label} blijft beschikbaar voor leerlingen en ouders.`;
  });

export const getArchive = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { yearId?: string; studentId?: string } | undefined) => ({
    yearId: plain(input?.yearId, 80),
    studentId: plain(input?.studentId, 80),
  }))
  .handler(async ({ context, data }): Promise<ArchiveHome> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
    const own = await sql<{ id: string; name: string }>`
      select id, first_name || ' ' || last_name as name from students where user_id = ${context.userId}
    `;
    const kids = await sql<{ id: string; name: string }>`
      select s.id, s.first_name || ' ' || s.last_name as name
      from guardians g join students s on s.id = g.student_id
      where g.user_id = ${context.userId}
    `;
    const people = admin[0]
      ? await sql<{ id: string; name: string }>`select id, first_name || ' ' || last_name as name from students order by last_name limit 400`
      : [...own, ...kids];
    const years = await sql<{ id: string; label: string; starts_on: string | Date; ends_on: string | Date }>`
      select id, label, starts_on, ends_on from school_years where phase = 'archive' order by starts_on desc
    `;
    const year = years.find((item) => item.id === data.yearId) ?? years[0];
    const studentId = people.some((item) => item.id === data.studentId) ? data.studentId : people[0]?.id ?? "";
    if (!year || !studentId) {
      return {
        years: years.map((item) => ({ id: item.id, label: item.label, startsOn: stamp(item.starts_on), endsOn: stamp(item.ends_on) })),
        yearId: year?.id ?? "",
        children: people.map((item) => ({ id: item.id, name: item.name, className: "" })),
        studentId,
        periods: [],
        absences: { absent: 0, late: 0 },
        tasks: [],
      };
    }
    const membership = await sql<{ class_id: string; class_name: string }>`
      select class_id, class_name from year_memberships where year_id = ${year.id} and student_id = ${studentId} limit 1
    `;
    const periods = await sql<{ id: string; name: string }>`
      select id, name from evaluation_periods
      where year_label = ${year.label}
         or (year_label = '' and starts_on >= ${stamp(year.starts_on)} and starts_on <= ${stamp(year.ends_on)})
      order by starts_on
    `;
    const classId = membership[0]?.class_id ?? "";
    const packed = [];
    for (const period of periods) {
      const marks = await sql<{ subject_id: string; subject: string; kind: string; score: number | string | null; max_score: number | string; weight: number | string; status: string | null; letter: string | null; comment: string | null; dw_share: number | string | null; no_exam: unknown; report_base: number | string | null; round_mode: string | null; round_to: string | null }>`
        select s.id as subject_id, s.name as subject, a.kind, e.score, a.max_score, a.weight, e.status, e.letter, m.body as comment,
               coalesce(rc.dw_share, r.dw_share) as dw_share,
               coalesce(rc.no_exam, r.no_exam) as no_exam,
               coalesce(rc.report_base, r.report_base) as report_base,
               coalesce(rc.round_mode, r.round_mode) as round_mode,
               coalesce(rc.round_to, r.round_to) as round_to
        from assessments a
        join subjects s on s.id = a.subject_id
        left join score_entries e on e.assessment_id = a.id and e.student_id = ${studentId}
        left join subject_comments m on m.period_id = a.period_id and m.student_id = ${studentId} and m.subject_id = a.subject_id
        left join score_rules r on r.subject_id = a.subject_id
        left join score_rule_classes rc on rc.class_id = a.class_id and rc.subject_id = a.subject_id
        where a.period_id = ${period.id}
          and (${classId} = '' or a.class_id = ${classId})
          and (e.student_id is not null or m.body is not null)
          and not exists (
            select 1 from report_subject_flags f
            where f.class_id = a.class_id and f.subject_id = a.subject_id and f.show = 'nee'
          )
      `;
      const bySubject = new Map<string, { name: string; items: MarkItem[]; rule: ReturnType<typeof ruleFrom>; comment: string }>();
      for (const mark of marks) {
        const current = bySubject.get(mark.subject_id) ?? {
          name: mark.subject,
          items: [],
          rule: ruleFrom(mark.dw_share === null || mark.dw_share === undefined ? null : mark),
          comment: "",
        };
        current.items.push({
          kind: mark.kind,
          score: mark.score === null || mark.score === undefined ? null : Number(mark.score),
          max: Number(mark.max_score) || 1,
          weight: Number(mark.weight) || 0,
          status: mark.status ?? "",
          letter: mark.letter ?? "",
        });
        if (mark.comment) current.comment = mark.comment;
        bySubject.set(mark.subject_id, current);
      }
      const council = await sql<{ conduct: string }>`select conduct from report_cards where period_id = ${period.id} and student_id = ${studentId}`;
      packed.push({
        name: period.name,
        lines: [...bySubject.values()].map((item) => {
          const figure = reportFigure(subjectResult(item.items, item.rule), item.rule, true);
          return { subject: item.name, score: figure === null ? "" : String(figure), comment: item.comment };
        }),
        council: council[0]?.conduct ?? "",
      });
    }
    const absence = await sql<{ status: string; n: number | string }>`
      select m.status, count(*) as n
      from attendance_marks m
      join attendance_rolls r on r.id = m.roll_id
      where m.student_id = ${studentId} and r.occurs_on >= ${stamp(year.starts_on)} and r.occurs_on <= ${stamp(year.ends_on)}
      group by m.status
    `;
    const tasks = membership[0]
      ? await sql<{ title: string; due_on: string | Date | null; kind: string | null }>`
          select title, coalesce(occurs_on, due_on) as due_on, kind
          from planner_items
          where class_id = ${membership[0].class_id}
            and coalesce(occurs_on, due_on) >= ${stamp(year.starts_on)}
            and coalesce(occurs_on, due_on) <= ${stamp(year.ends_on)}
          order by 2 desc
          limit 30
        `
      : [];
    return {
      years: years.map((item) => ({ id: item.id, label: item.label, startsOn: stamp(item.starts_on), endsOn: stamp(item.ends_on) })),
      yearId: year.id,
      children: people.map((item) => ({
        id: item.id,
        name: item.name,
        className: item.id === studentId ? membership[0]?.class_name ?? "" : "",
      })),
      studentId,
      periods: packed,
      absences: {
        absent: Number(absence.find((row) => row.status === "absent")?.n ?? 0),
        late: Number(absence.find((row) => row.status === "late")?.n ?? 0),
      },
      tasks: tasks.map((item) => ({ title: item.title, on: stamp(item.due_on), kind: item.kind || "taak" })),
    };
  });

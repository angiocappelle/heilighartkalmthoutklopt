import type { Sql } from "@/lib/db";

type Person = { kind: "teacher" | "student"; id: string };

function yearOf(name: string, grade: string): number {
  const fromGrade = grade.match(/[1-6]/);
  if (fromGrade) return Number(fromGrade[0]);
  const fromName = name.match(/(?:^|[^0-9])([1-6])(?![0-9])/);
  return fromName ? Number(fromName[1]) : 0;
}

function graadOf(year: number): string {
  if (year === 1 || year === 2) return "1e graad";
  if (year === 3 || year === 4) return "2e graad";
  if (year === 5 || year === 6) return "3e graad";
  return "";
}

function slug(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
}

async function writeGroup(sql: Sql, id: string, name: string, people: Person[]) {
  const unique = people.filter((person, index) => people.findIndex((item) => item.kind === person.kind && item.id === person.id) === index);
  if (unique.length === 0) return false;
  await sql`
    insert into mail_groups (id, name) values (${id}, ${name.slice(0, 60)})
    on conflict (id) do update set name = excluded.name
  `;
  await sql`delete from mail_group_members where group_id = ${id}`;
  for (const person of unique) {
    await sql`insert into mail_group_members (group_id, kind, person_id) values (${id}, ${person.kind}, ${person.id})`;
  }
  return true;
}

/** Houdt de automatische mailgroepen gelijk met klassen, vakken, jaren en graden. Eigen groepen blijven staan. */
export async function rebuildMailGroups(sql: Sql): Promise<number> {
  const classes = await sql<{ id: string; name: string; grade: string }>`
    select id, name, grade from school_classes where closed_on = '' order by name
  `;
  const classTeachers = await sql<{ class_id: string; id: string }>`
    select distinct link.class_id, t.id
    from (
      select class_id, teacher_id from schedule_slots where teacher_id is not null
      union
      select c.class_id, s.teacher_id
      from teacher_subject_classes c
      join teacher_subjects s on s.id = c.teacher_subject_id
    ) link
    join teachers t on t.id = link.teacher_id
  `;
  const students = await sql<{ id: string; class_id: string }>`
    select id, class_id from students where class_id is not null
  `;
  const subjectTeachers = await sql<{ name: string; id: string }>`
    select distinct s.name, t.id
    from teacher_subjects ts
    join subjects s on s.id = ts.subject_id
    join teachers t on t.id = ts.teacher_id
    union
    select distinct subject_label as name, teacher_id as id
    from schedule_slots
    where teacher_id is not null and subject_label <> ''
  `;

  const kept: string[] = [];
  let made = 0;
  const keep = async (id: string, name: string, people: Person[]) => {
    if (await writeGroup(sql, id, name, people)) {
      kept.push(id);
      made += 1;
    }
  };

  const byYear = new Map<number, Person[]>();
  for (const item of classes) {
    const teachers = classTeachers.filter((row) => row.class_id === item.id).map((row) => ({ kind: "teacher" as const, id: row.id }));
    const pupils = students.filter((row) => row.class_id === item.id).map((row) => ({ kind: "student" as const, id: row.id }));
    await keep(`klas-${item.id}-leerkrachten`, `${item.name} · leerkrachten`, teachers);
    await keep(`klas-${item.id}-leerlingen`, `${item.name} · leerlingen`, pupils);
    await keep(`klas-${item.id}-iedereen`, `${item.name} · iedereen`, [...teachers, ...pupils]);
    const year = yearOf(item.name, item.grade);
    if (year) {
      const list = byYear.get(year) ?? [];
      list.push(...teachers);
      byYear.set(year, list);
    }
  }

  const byGraad = new Map<string, Person[]>();
  for (const [year, people] of byYear) {
    await keep(`jaar-${year}-leerkrachten`, `Jaar ${year} · leerkrachten`, people);
    const graad = graadOf(year);
    if (!graad) continue;
    const list = byGraad.get(graad) ?? [];
    list.push(...people);
    byGraad.set(graad, list);
  }
  for (const [graad, people] of byGraad) {
    await keep(`graad-${slug(graad)}-leerkrachten`, `${graad} · leerkrachten`, people);
  }

  const bySubject = new Map<string, Person[]>();
  for (const row of subjectTeachers) {
    const name = row.name.trim();
    if (!name) continue;
    const list = bySubject.get(name) ?? [];
    list.push({ kind: "teacher", id: row.id });
    bySubject.set(name, list);
  }
  for (const [name, people] of bySubject) {
    await keep(`vak-${slug(name)}-leerkrachten`, `Vak · ${name}`, people);
  }

  if (kept.length > 0) {
    await sql`
      delete from mail_groups
      where (id like 'klas-%' or id like 'vak-%' or id like 'jaar-%' or id like 'graad-%')
        and not (id = any(${kept}))
    `;
  }
  return made;
}

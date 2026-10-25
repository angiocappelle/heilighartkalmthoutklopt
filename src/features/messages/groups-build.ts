import type { Sql } from "@/lib/db";

type Person = { kind: "teacher" | "student"; id: string };

function yearOf(name: string, grade: string): number {
  const fromGrade = String(grade ?? "").match(/[1-6]/);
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

async function writeGroups(sql: Sql, groups: { id: string; name: string; people: Person[] }[]): Promise<string[]> {
  const ready = groups.map((group) => {
    const seen = new Set<string>();
    const people = group.people.filter((person) => {
      const key = `${person.kind}:${person.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return Boolean(person.id);
    });
    return { id: group.id, name: group.name.slice(0, 60), people };
  }).filter((group) => group.people.length > 0);
  if (ready.length === 0) return [];
  await sql.query(
    `insert into mail_groups (id, name)
     select * from unnest($1::text[], $2::text[])
     on conflict (id) do update set name = excluded.name`,
    [ready.map((group) => group.id), ready.map((group) => group.name)],
  );
  await sql.query(`delete from mail_group_members where group_id = any($1::text[])`, [ready.map((group) => group.id)]);
  const groupIds: string[] = [];
  const kinds: string[] = [];
  const personIds: string[] = [];
  for (const group of ready) {
    for (const person of group.people) {
      groupIds.push(group.id);
      kinds.push(person.kind);
      personIds.push(person.id);
    }
  }
  await sql.query(
    `insert into mail_group_members (group_id, kind, person_id)
     select * from unnest($1::text[], $2::text[], $3::text[])
     on conflict (group_id, kind, person_id) do nothing`,
    [groupIds, kinds, personIds],
  );
  return ready.map((group) => group.id);
}

/** Houdt de automatische mailgroepen gelijk met klassen, vakken, jaren en graden. Eigen groepen blijven staan. */
export async function rebuildMailGroups(sql: Sql): Promise<number> {
  const classes = await sql<{ id: string; name: string; grade: string }>`
    select id, name, grade from school_classes where coalesce(closed_on, '') = '' order by name
  `;
  let classTeachers: { class_id: string; id: string }[] = [];
  try {
    classTeachers = await sql<{ class_id: string; id: string }>`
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
  } catch {
    classTeachers = [];
  }
  const students = await sql<{ id: string; class_id: string }>`
    select id, class_id from students where class_id is not null
  `;
  let subjectTeachers: { name: string; id: string }[] = [];
  try {
    subjectTeachers = await sql<{ name: string; id: string }>`
      select distinct s.name, t.id
      from teacher_subjects ts
      join subjects s on s.id = ts.subject_id
      join teachers t on t.id = ts.teacher_id
      union
      select distinct subject_label as name, teacher_id as id
      from schedule_slots
      where teacher_id is not null and subject_label <> ''
    `;
  } catch {
    subjectTeachers = [];
  }

  const planned: { id: string; name: string; people: Person[] }[] = [];
  const byYear = new Map<number, Person[]>();
  const byYearPupils = new Map<number, Person[]>();
  for (const item of classes) {
    const teachers = classTeachers.filter((row) => row.class_id === item.id).map((row) => ({ kind: "teacher" as const, id: row.id }));
    const pupils = students.filter((row) => row.class_id === item.id).map((row) => ({ kind: "student" as const, id: row.id }));
    planned.push({ id: `klas-${item.id}-leerkrachten`, name: `${item.name} · leerkrachten`, people: teachers });
    planned.push({ id: `klas-${item.id}-leerlingen`, name: `${item.name} · leerlingen`, people: pupils });
    planned.push({ id: `klas-${item.id}-iedereen`, name: `${item.name} · iedereen`, people: [...teachers, ...pupils] });
    const year = yearOf(item.name, String(item.grade ?? ""));
    if (year) {
      const list = byYear.get(year) ?? [];
      list.push(...teachers);
      byYear.set(year, list);
      const kids = byYearPupils.get(year) ?? [];
      kids.push(...pupils);
      byYearPupils.set(year, kids);
    }
  }

  const byGraad = new Map<string, Person[]>();
  const byGraadPupils = new Map<string, Person[]>();
  const years = new Set<number>([...byYear.keys(), ...byYearPupils.keys()]);
  for (const year of years) {
    planned.push({ id: `jaar-${year}-leerkrachten`, name: `Jaar ${year} · leerkrachten`, people: byYear.get(year) ?? [] });
    planned.push({ id: `jaar-${year}-leerlingen`, name: `Jaar ${year} · leerlingen`, people: byYearPupils.get(year) ?? [] });
    const graad = graadOf(year);
    if (!graad) continue;
    const teachers = byGraad.get(graad) ?? [];
    teachers.push(...(byYear.get(year) ?? []));
    byGraad.set(graad, teachers);
    const kids = byGraadPupils.get(graad) ?? [];
    kids.push(...(byYearPupils.get(year) ?? []));
    byGraadPupils.set(graad, kids);
  }
  for (const [graad, people] of byGraad) {
    planned.push({ id: `graad-${slug(graad)}-leerkrachten`, name: `${graad} · leerkrachten`, people });
  }
  for (const [graad, people] of byGraadPupils) {
    planned.push({ id: `graad-${slug(graad)}-leerlingen`, name: `${graad} · leerlingen`, people });
  }

  const bySubject = new Map<string, Person[]>();
  for (const row of subjectTeachers) {
    const name = String(row.name ?? "").trim();
    if (!name) continue;
    const list = bySubject.get(name) ?? [];
    list.push({ kind: "teacher", id: row.id });
    bySubject.set(name, list);
  }
  for (const [name, people] of bySubject) {
    planned.push({ id: `vak-${slug(name)}-leerkrachten`, name: `Vak · ${name}`, people });
  }

  const kept = await writeGroups(sql, planned);
  if (kept.length > 0) {
    await sql.query(
      `delete from mail_groups
       where (id like 'klas-%' or id like 'vak-%' or id like 'jaar-%' or id like 'graad-%')
         and not (id = any($1::text[]))`,
      [kept],
    );
  }
  return kept.length;
}

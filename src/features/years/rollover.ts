import type { Sql } from "@/lib/db";

export async function carryLiveIntoNext(sql: Sql, yearId: string): Promise<{ classes: number; students: number }> {
  const live = await sql<{ id: string; name: string; grade: string }>`
    select id, name, grade from school_classes where closed_on = '' order by name
  `;
  let classes = 0;
  for (const item of live) {
    const existing = await sql<{ id: string }>`
      select id from year_classes
      where year_id = ${yearId} and (source_class_id = ${item.id} or (source_class_id = '' and lower(name) = lower(${item.name})))
      limit 1
    `;
    if (existing[0]) {
      await sql`update year_classes set source_class_id = ${item.id} where id = ${existing[0].id} and source_class_id = ''`;
      continue;
    }
    await sql`
      insert into year_classes (id, year_id, name, grade, source_class_id)
      values (${crypto.randomUUID()}, ${yearId}, ${item.name}, ${item.grade}, ${item.id})
    `;
    classes += 1;
  }
  const pupils = await sql<{ id: string; first_name: string; last_name: string; student_number: string; email: string; class_id: string }>`
    select s.id, s.first_name, s.last_name, s.student_number, s.email, s.class_id
    from students s
    join school_classes c on c.id = s.class_id and c.closed_on = ''
  `;
  let students = 0;
  for (const pupil of pupils) {
    const already = await sql<{ id: string }>`
      select id from year_students where year_id = ${yearId} and source_student_id = ${pupil.id} limit 1
    `;
    if (already[0]) continue;
    const klas = await sql<{ id: string }>`
      select id from year_classes where year_id = ${yearId} and source_class_id = ${pupil.class_id} limit 1
    `;
    await sql`
      insert into year_students (id, year_id, class_id, source_student_id, first_name, last_name, student_number, email)
      values (${crypto.randomUUID()}, ${yearId}, ${klas[0]?.id ?? null}, ${pupil.id}, ${pupil.first_name}, ${pupil.last_name}, ${pupil.student_number}, ${pupil.email})
    `;
    students += 1;
  }
  return { classes, students };
}

export async function openCarriedClass(sql: Sql, sourceId: string, newId: string, name: string, grade: string) {
  const source = sourceId
    ? await sql<{ grade: string; stroom: string; finaliteit: string; richting: string }>`
        select grade, stroom, finaliteit, richting from school_classes where id = ${sourceId} limit 1
      `
    : [];
  const meta = source[0];
  await sql`
    insert into school_classes (id, name, grade, stroom, finaliteit, richting)
    values (${newId}, ${name}, ${grade || meta?.grade || ""}, ${meta?.stroom ?? ""}, ${meta?.finaliteit ?? ""}, ${meta?.richting ?? ""})
  `;
  if (!sourceId) return;
  await sql`
    insert into class_tutors (class_id, slot, teacher_id)
    select ${newId}, slot, teacher_id from class_tutors where class_id = ${sourceId}
    on conflict do nothing
  `;
  await sql`
    insert into teacher_subject_classes (teacher_subject_id, class_id)
    select teacher_subject_id, ${newId} from teacher_subject_classes where class_id = ${sourceId}
    on conflict do nothing
  `;
  await sql`
    insert into score_rule_classes (class_id, subject_id, dw_share, no_exam, report_base, round_mode, round_to)
    select ${newId}, subject_id, dw_share, no_exam, report_base, round_mode, round_to
    from score_rule_classes where class_id = ${sourceId}
    on conflict do nothing
  `;
  await copyDocuments(sql, sourceId, newId);
}

async function copyDocuments(sql: Sql, sourceId: string, newId: string) {
  const folders = await sql<{ id: string; subject_id: string; parent_id: string | null; name: string; visible_from: string | Date | null; owner_teacher_id: string; audience: string; grade: string }>`
    select id, subject_id, parent_id, name, visible_from, owner_teacher_id, audience, grade
    from course_folders where class_id = ${sourceId}
  `;
  const ids = new Map<string, string>();
  for (const folder of folders) ids.set(folder.id, crypto.randomUUID());
  const pending = [...folders];
  const done = new Set<string>();
  let guard = 0;
  while (pending.length > 0 && guard <= folders.length + 1) {
    guard += 1;
    let moved = false;
    for (let index = pending.length - 1; index >= 0; index -= 1) {
      const folder = pending[index]!;
      const parentKnown = Boolean(folder.parent_id && ids.has(folder.parent_id));
      if (parentKnown && !done.has(folder.parent_id!)) continue;
      await sql`
        insert into course_folders (id, class_id, subject_id, parent_id, name, visible_from, owner_teacher_id, audience, grade)
        values (
          ${ids.get(folder.id)}, ${newId}, ${folder.subject_id},
          ${parentKnown ? ids.get(folder.parent_id!) ?? null : null},
          ${folder.name}, ${folder.visible_from}, ${folder.owner_teacher_id}, ${folder.audience}, ${folder.grade}
        )
      `;
      done.add(folder.id);
      pending.splice(index, 1);
      moved = true;
    }
    if (!moved) break;
  }
  if (folders.length > 0) {
    const files = await sql<{ folder_id: string; name: string; mime: string; content: string; link_url: string; visible: boolean; visible_from: string | Date | null; visible_until: string | Date | null }>`
      select folder_id, name, mime, content, link_url, visible, visible_from, visible_until
      from course_files where folder_id = any(${folders.map((folder) => folder.id)}::text[])
    `;
    for (const file of files) {
      const folderId = ids.get(file.folder_id);
      if (!folderId) continue;
      await sql`
        insert into course_files (id, folder_id, name, mime, content, link_url, visible, visible_from, visible_until)
        values (${crypto.randomUUID()}, ${folderId}, ${file.name}, ${file.mime}, ${file.content}, ${file.link_url}, ${file.visible}, ${file.visible_from}, ${file.visible_until})
      `;
    }
  }
  const posts = await sql<{ subject_id: string; title: string; body: string; owner_teacher_id: string; audience: string; grade: string }>`
    select subject_id, title, body, owner_teacher_id, audience, grade from course_posts where class_id = ${sourceId}
  `;
  for (const post of posts) {
    await sql`
      insert into course_posts (id, class_id, subject_id, title, body, owner_teacher_id, audience, grade)
      values (${crypto.randomUUID()}, ${newId}, ${post.subject_id}, ${post.title}, ${post.body}, ${post.owner_teacher_id}, ${post.audience}, ${post.grade})
    `;
  }
  const links = await sql<{ subject_id: string; owner_teacher_id: string; audience: string; title: string; url: string; note: string; grade: string }>`
    select subject_id, owner_teacher_id, audience, title, url, note, grade from course_links where class_id = ${sourceId}
  `;
  for (const link of links) {
    await sql`
      insert into course_links (id, class_id, subject_id, owner_teacher_id, audience, title, url, note, grade)
      values (${crypto.randomUUID()}, ${newId}, ${link.subject_id}, ${link.owner_teacher_id}, ${link.audience}, ${link.title}, ${link.url}, ${link.note}, ${link.grade})
    `;
  }
}

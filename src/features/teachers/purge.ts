import type { Sql } from "@/lib/db";

const LOAD_MAIL = "ictwatch+klopttest%@mail.grokbot.com";

export function isLoadTestName(firstName: string, lastName: string): boolean {
  return [firstName, lastName, `${firstName} ${lastName}`, `${lastName} ${firstName}`].some((part) => part.startsWith("TEST-Load"));
}

export function isLoadTestEmail(email: string): boolean {
  return /^ictwatch\+klopttest.*@mail\.grokbot\.com$/i.test(email.trim());
}

export function blockText(rows: { first_name: string; last_name: string; why: string }[]): string | null {
  if (rows.length === 0) return null;
  const names = [...new Set(rows.map((row) => `${row.first_name} ${row.last_name}`.trim()))];
  const shown = names.slice(0, 5).join(", ");
  const extra = names.length > 5 ? ` en ${names.length - 5} anderen` : "";
  const why = [...new Set(rows.map((row) => row.why))].join(", ");
  return `Niet gewist. ${shown}${extra} hangen nog aan ${why}. Roosters, klassen, rapporten en oudercontact blijven staan. Maak die koppeling eerst los.`;
}

export async function countLoadTestPurge(sql: Sql): Promise<Record<string, number>> {
  const rows = await sql<{ label: string; n: number }>`
    with doomed as (
      select id, user_id, email
      from teachers
      where (
        first_name like 'TEST-Load%'
        or last_name like 'TEST-Load%'
        or (first_name || ' ' || last_name) like 'TEST-Load%'
        or (last_name || ' ' || first_name) like 'TEST-Load%'
      )
      and email ilike ${LOAD_MAIL}
    ),
    linked as (
      select u.id
      from "user" u
      where u.id in (select user_id from doomed where user_id is not null)
         or lower(u.email) in (select lower(email) from doomed where email <> '')
    )
    select 'teachers' as label, count(*)::int as n from doomed
    union all select 'auth_users', count(*)::int from linked
    union all select 'auth_users_zelfde_mail', count(*)::int from "user" u where u.email ilike ${LOAD_MAIL}
    union all select 'sessions', count(*)::int from "session" s where s."userId" in (select id from linked)
    union all select 'accounts', count(*)::int from "account" a where a."userId" in (select id from linked)
    union all select 'messages', count(*)::int from messages m
      where m.sender_user_id in (select id from linked)
         or (m.sender_kind = 'teacher' and m.sender_person_id in (select id from doomed))
         or m.id in (select message_id from message_recipients where kind = 'teacher' and person_id in (select id from doomed))
         or m.id in (select message_id from mailbox where owner_kind = 'teacher' and owner_id in (select id from doomed))
    union all select 'message_files', count(*)::int from message_files f
      where f.message_id in (
        select m.id from messages m
        where m.sender_user_id in (select id from linked)
           or (m.sender_kind = 'teacher' and m.sender_person_id in (select id from doomed))
           or m.id in (select message_id from message_recipients where kind = 'teacher' and person_id in (select id from doomed))
           or m.id in (select message_id from mailbox where owner_kind = 'teacher' and owner_id in (select id from doomed))
      )
    union all select 'todos', count(*)::int from planner_items p
      where (p.audience = 'personal' or p.kind = 'personal')
        and (p.teacher_id in (select id from doomed) or p.owner_user_id in (select id from linked) or p.created_by in (select id from linked))
    union all select 'blocked_rooster', count(*)::int from schedule_slots where teacher_id in (select id from doomed)
    union all select 'blocked_klas', count(*)::int from class_tutors where teacher_id in (select id from doomed)
    union all select 'blocked_oudercontact', count(*)::int from (
      select teacher_id from contact_teachers where teacher_id in (select id from doomed)
      union all select teacher_id from contact_bookings where teacher_id in (select id from doomed)
      union all select teacher_id from contact_blocks where teacher_id in (select id from doomed)
      union all select teacher_id from contact_pause_requests where teacher_id in (select id from doomed)
    ) c
  `;
  return Object.fromEntries(rows.map((row) => [row.label, Number(row.n)]));
}

export async function loadTestTeacherIds(sql: Sql): Promise<string[]> {
  const rows = await sql<{ id: string }>`
    select id from teachers
    where (
      first_name like 'TEST-Load%'
      or last_name like 'TEST-Load%'
      or (first_name || ' ' || last_name) like 'TEST-Load%'
      or (last_name || ' ' || first_name) like 'TEST-Load%'
    )
    and email ilike ${LOAD_MAIL}
  `;
  return rows.map((row) => row.id);
}

/** Wist leerkrachten, hun account, berichten, bijlagen en persoonlijke to do's. Eén transactie. */
export async function purgeTeachers(sql: Sql, ids: string[]): Promise<{ teachers: number; users: number }> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) throw new Error("Kies minstens één leerkracht.");
  return sql.transaction(async (tx) => {
    const teachers = await tx<{ id: string; user_id: string | null; email: string; first_name: string; last_name: string }>`
      select id, user_id, email, first_name, last_name from teachers where id = any(${unique}::text[]) for update
    `;
    if (teachers.length !== unique.length) throw new Error("Een leerkracht bestaat niet meer. Niets is gewist.");

    const blocked = await tx<{ first_name: string; last_name: string; why: string }>`
      select t.first_name, t.last_name, 'een rooster' as why
      from teachers t
      join schedule_slots s on s.teacher_id = t.id
      where t.id = any(${unique}::text[])
      union
      select t.first_name, t.last_name, 'een klas'
      from teachers t
      join class_tutors c on c.teacher_id = t.id
      where t.id = any(${unique}::text[])
      union
      select t.first_name, t.last_name, 'oudercontact'
      from teachers t
      where t.id = any(${unique}::text[])
        and (
          exists (select 1 from contact_teachers x where x.teacher_id = t.id)
          or exists (select 1 from contact_bookings x where x.teacher_id = t.id)
          or exists (select 1 from contact_blocks x where x.teacher_id = t.id)
          or exists (select 1 from contact_pause_requests x where x.teacher_id = t.id)
        )
    `;
    const refused = blockText(blocked);
    if (refused) throw new Error(refused);

    const users = await tx<{ id: string; email: string }>`
      select u.id, u.email
      from "user" u
      where (
        u.id in (select user_id from teachers where id = any(${unique}::text[]) and user_id is not null)
        or lower(u.email) in (select lower(email) from teachers where id = any(${unique}::text[]) and email <> '')
      )
      and not exists (select 1 from students s where s.user_id = u.id)
      and not exists (select 1 from guardians g where g.user_id = u.id)
      and not exists (select 1 from teachers t where t.user_id = u.id and not (t.id = any(${unique}::text[])))
    `;
    const userIds = users.map((row) => row.id);
    const emails = users.map((row) => row.email.toLowerCase()).filter(Boolean);

    if (userIds.length > 0) {
      await tx`delete from messages where sender_user_id = any(${userIds}::text[])`;
    }
    await tx`
      delete from messages
      where sender_kind = 'teacher' and sender_person_id = any(${unique}::text[])
    `;
    await tx`
      delete from messages
      where id in (
        select message_id from message_recipients
        where kind = 'teacher' and person_id = any(${unique}::text[])
      )
    `;
    await tx`
      delete from messages
      where id in (
        select message_id from mailbox
        where owner_kind = 'teacher' and owner_id = any(${unique}::text[])
      )
    `;
    await tx`
      delete from planner_items
      where (audience = 'personal' or kind = 'personal')
        and (
          teacher_id = any(${unique}::text[])
          or owner_user_id = any(${userIds}::text[])
          or created_by = any(${userIds}::text[])
        )
    `;
    await tx`update attendance_rolls set teacher_id = null where teacher_id = any(${unique}::text[])`;
    for (const table of ["course_posts", "course_folders", "course_tasks", "course_quizzes", "course_links"]) {
      await tx.query(`update ${table} set owner_teacher_id = '' where owner_teacher_id = any($1::text[])`, [unique]);
    }
    try {
      await tx`delete from teachers where id = any(${unique}::text[])`;
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (/foreign key|restrict|constraint/i.test(message)) {
        throw new Error("Niet gewist. Een rooster, klas of oudercontact hangt nog aan deze leerkracht.");
      }
      throw error;
    }
    if (userIds.length > 0) {
      await tx`delete from mfa_secrets where user_id = any(${userIds}::text[])`;
      await tx`delete from mfa_recovery where user_id = any(${userIds}::text[])`;
      await tx`delete from mfa_sessions where user_id = any(${userIds}::text[])`;
      await tx`delete from user_settings where user_id = any(${userIds}::text[])`;
      await tx`delete from staff_roles where user_id = any(${userIds}::text[])`;
      await tx`delete from calc_workspaces where user_id = any(${userIds}::text[])`;
      if (emails.length > 0) await tx`delete from password_resets where lower(email) = any(${emails}::text[])`;
      await tx`delete from "user" where id = any(${userIds}::text[])`;
    }
    return { teachers: teachers.length, users: userIds.length };
  });
}

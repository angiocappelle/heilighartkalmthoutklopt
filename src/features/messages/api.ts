import { createServerFn } from "@tanstack/react-start";
import type { DirectoryPerson, MailFlag, MailFolder, MailGroup, MailListItem, MailMessage, MailRecipient, PersonKind, RecipientField } from "@/features/messages/types";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import { rebuildMailGroups } from "@/features/messages/groups-build";
import { cleanHtml } from "@/features/messages/clean-html";
import { readLens } from "@/features/preview/lens";
import { assertSafeUpload } from "@/lib/safe-file";

type RecipientInput = { kind: PersonKind; personId: string };

const folders = new Set<MailFolder>(["inbox", "drafts", "sent", "trash"]);
const flags = new Set<MailFlag>(["", "green", "yellow", "red", "blue"]);

function cleanSubject(value: unknown): string {
  if (typeof value !== "string") return "";
  const subject = value.trim().replace(/\s+/g, " ");
  if (subject.length > 200) throw new Error("Het onderwerp is te lang.");
  return subject;
}

function cleanBody(value: unknown): string {
  if (typeof value !== "string") return "";
  if (value.length > 40000) throw new Error("Het bericht is te lang.");
  const text = cleanHtml(value);
  if (text.length > 20000) throw new Error("Het bericht is te lang.");
  return text;
}

function safeMime(mime: string): string {
  const lower = mime.toLowerCase().split(";")[0]?.trim() ?? "";
  if (lower === "image/png" || lower === "image/jpeg" || lower === "image/gif" || lower === "image/webp" || lower === "application/pdf" || lower === "text/plain") return lower;
  return "application/octet-stream";
}

function previewOf(body: string): string {
  return body
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

function stamp(value: string | Date | null): string {
  const date = value instanceof Date ? value : new Date(value ?? Date.now());
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Brussels",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
  return parts.replace(" ", " ");
}

function asFlag(value: string): MailFlag {
  return flags.has(value as MailFlag) ? (value as MailFlag) : "";
}

async function senderName(sql: Sql, userId: string): Promise<string> {
  const rows = await sql<{ name: string }>`select name from "user" where id = ${userId} limit 1`;
  const name = rows[0]?.name?.trim();
  return name || "Personeel";
}

type MailOwner = { kind: "account" | PersonKind; id: string; name: string };

export type OwnerSets = { accounts: string[]; students: string[]; teachers: string[]; parents: string[] };

export function ownerSets(owners: MailOwner[]): OwnerSets {
  const pick = (kind: MailOwner["kind"]) => {
    const ids = owners.filter((owner) => owner.kind === kind).map((owner) => owner.id);
    return ids.length > 0 ? ids : ["__geen__"];
  };
  return { accounts: pick("account"), students: pick("student"), teachers: pick("teacher"), parents: pick("parent") };
}

export async function mailOwners(sql: Sql, userId: string): Promise<MailOwner[]> {
  const owners: MailOwner[] = [{ kind: "account", id: userId, name: await senderName(sql, userId) }];
  const students = await sql<{ id: string; first_name: string; last_name: string }>`
    select id, first_name, last_name from students where user_id = ${userId}
  `;
  for (const row of students) owners.push({ kind: "student", id: row.id, name: `${row.first_name} ${row.last_name}` });
  const teachers = await sql<{ id: string; first_name: string; last_name: string }>`
    select id, first_name, last_name from teachers where user_id = ${userId}
  `;
  for (const row of teachers) owners.push({ kind: "teacher", id: row.id, name: `${row.first_name} ${row.last_name}` });
  const parents = await sql<{ id: string; name: string }>`select id, name from guardians where user_id = ${userId}`;
  for (const row of parents) owners.push({ kind: "parent", id: row.id, name: row.name });
  const lens = await readLens(sql, userId);
  if (!lens) return owners;
  const blocked = new Set([lens.personId, lens.studentId].filter((id) => id.length > 0));
  return owners.filter((owner) => owner.kind === "account" || !blocked.has(owner.id));
}

function senderOf(owners: MailOwner[]): MailOwner {
  const sender = owners.find((owner) => owner.kind === "account")
    ?? owners.find((owner) => owner.kind === "teacher")
    ?? owners.find((owner) => owner.kind === "student")
    ?? owners[0];
  if (!sender) return { kind: "account", id: "", name: "Personeel" };
  return sender;
}

async function resolveRecipients(
  sql: Sql,
  groups: { field: RecipientField; people: RecipientInput[] }[],
): Promise<MailRecipient[]> {
  const students = await sql<{ id: string; first_name: string; last_name: string }>`select id, first_name, last_name from students`;
  const teachers = await sql<{ id: string; first_name: string; last_name: string }>`select id, first_name, last_name from teachers`;
  const parents = await sql<{ id: string; name: string }>`select id, name from guardians`;
  const studentNames = new Map(students.map((row) => [row.id, `${row.first_name} ${row.last_name}`]));
  const teacherNames = new Map(teachers.map((row) => [row.id, `${row.first_name} ${row.last_name}`]));
  const parentNames = new Map(parents.map((row) => [row.id, row.name]));
  const seen = new Set<string>();
  const resolved: MailRecipient[] = [];
  for (const group of groups) {
    for (const person of group.people) {
      const key = `${group.field}:${person.kind}:${person.personId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const name = person.kind === "student"
        ? studentNames.get(person.personId)
        : person.kind === "teacher"
          ? teacherNames.get(person.personId)
          : parentNames.get(person.personId);
      if (!name) throw new Error("Een ontvanger bestaat niet meer.");
      resolved.push({ field: group.field, kind: person.kind, personId: person.personId, name });
    }
  }
  return resolved;
}

function parsePeople(value: unknown): RecipientInput[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is RecipientInput => {
      if (!item || typeof item !== "object") return false;
      const person = item as RecipientInput;
      return (person.kind === "student" || person.kind === "teacher" || person.kind === "parent") && typeof person.personId === "string" && person.personId.length >= 8;
    })
    .slice(0, 2000);
}

type MailRow = {
  id: string;
  folder: string;
  sender_name: string;
  subject: string;
  body: string;
  sent_at: string | Date | null;
  created_at: string | Date;
  read_at: string | Date | null;
  flag: string;
};

async function rowsFor(sql: Sql, owners: MailOwner[], folder: MailFolder | null, flag: MailFlag | null): Promise<MailRow[]> {
  const sets = ownerSets(owners);
  if (folder) {
    return sql<MailRow>`
      select m.id, box.folder, m.sender_name, m.subject, m.body, m.sent_at, m.created_at, box.read_at, box.flag
      from mailbox box
      join messages m on m.id = box.message_id
      where box.folder = ${folder}
        and owner_in(box.owner_kind, box.owner_id, ${sets.accounts}::text[], ${sets.students}::text[], ${sets.teachers}::text[], ${sets.parents}::text[])
      order by coalesce(m.sent_at, m.created_at) desc
    `;
  }
  return sql<MailRow>`
    select m.id, box.folder, m.sender_name, m.subject, m.body, m.sent_at, m.created_at, box.read_at, box.flag
    from mailbox box
    join messages m on m.id = box.message_id
    where box.folder <> 'trash' and box.flag = ${flag ?? ""}
      and owner_in(box.owner_kind, box.owner_id, ${sets.accounts}::text[], ${sets.students}::text[], ${sets.teachers}::text[], ${sets.parents}::text[])
    order by coalesce(m.sent_at, m.created_at) desc
  `;
}

async function listFor(sql: Sql, owners: MailOwner[], folder: MailFolder | null, flag: MailFlag | null): Promise<MailListItem[]> {
  const clean = await rowsFor(sql, owners, folder, flag);
  const ids = new Set(clean.map((row) => row.id));
  const names = new Map<string, string[]>();
  if (ids.size > 0) {
    const recipients = await sql<{ message_id: string; person_name: string }>`
      select message_id, person_name from message_recipients where field = 'to'
    `;
    for (const recipient of recipients) {
      if (!ids.has(recipient.message_id)) continue;
      const list = names.get(recipient.message_id) ?? [];
      list.push(recipient.person_name);
      names.set(recipient.message_id, list);
    }
  }

  return clean.map((row) => ({
    id: row.id,
    folder: (folders.has(row.folder as MailFolder) ? row.folder : "inbox") as MailFolder,
    senderName: row.sender_name,
    subject: row.subject || "(geen onderwerp)",
    preview: previewOf(row.body),
    at: stamp(row.sent_at ?? row.created_at),
    unread: folder === "inbox" && !row.read_at,
    flag: asFlag(row.flag),
    toLine: (names.get(row.id) ?? []).join(", "),
  }));
}

async function isParentOnly(sql: Sql, userId: string): Promise<boolean> {
  const staff = await sql<{ id: string }>`
    select user_id as id from staff_roles where user_id = ${userId} and role = 'admin'
    union all
    select id from teachers where user_id = ${userId}
    union all
    select id from students where user_id = ${userId}
    limit 1
  `;
  if (staff[0]) return false;
  const parent = await sql<{ id: string }>`select id from guardians where user_id = ${userId} limit 1`;
  return Boolean(parent[0]);
}

export const getMailRules = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ parentOnly: boolean }> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    return { parentOnly: await isParentOnly(await getSql(), context.userId) };
  });

export const getDirectory = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<DirectoryPerson[]> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    if (await isParentOnly(sql, context.userId)) {
      const teachers = await sql<{ id: string; first_name: string; last_name: string; email: string }>`
        select id, first_name, last_name, email from teachers order by last_name, first_name
      `;
      return teachers.map((row) => ({
        kind: "teacher" as const,
        id: row.id,
        name: `${row.first_name} ${row.last_name}`,
        detail: row.email || "Leerkracht",
      }));
    }
    const [students, teachers, parents] = await Promise.all([
      sql<{ id: string; first_name: string; last_name: string; class_name: string | null }>`
        select s.id, s.first_name, s.last_name, c.name as class_name
        from students s
        left join school_classes c on c.id = s.class_id
        order by s.last_name, s.first_name
      `,
      sql<{ id: string; first_name: string; last_name: string; email: string }>`
        select id, first_name, last_name, email from teachers order by last_name, first_name
      `,
      sql<{ id: string; name: string; student_name: string }>`
        select g.id, g.name, s.first_name || ' ' || s.last_name as student_name
        from guardians g
        join students s on s.id = g.student_id
        order by s.last_name, g.slot
      `,
    ]);
    return [
      ...students.map((row) => ({
        kind: "student" as const,
        id: row.id,
        name: `${row.first_name} ${row.last_name}`,
        detail: row.class_name ?? "Leerling",
      })),
      ...teachers.map((row) => ({
        kind: "teacher" as const,
        id: row.id,
        name: `${row.first_name} ${row.last_name}`,
        detail: row.email || "Leerkracht",
      })),
      ...parents.map((row) => ({
        kind: "parent" as const,
        id: row.id,
        name: row.name,
        detail: `Ouder van ${row.student_name}`,
      })),
    ];
  });

export const getMailbox = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { folder?: MailFolder; flag?: MailFlag }) => {
    if (input.folder && !folders.has(input.folder)) throw new Error("Die map bestaat niet.");
    if (input.flag && !flags.has(input.flag)) throw new Error("Die kleur bestaat niet.");
    return { folder: input.folder ?? null, flag: input.flag ?? null };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const owners = await mailOwners(sql, context.userId);
    return listFor(sql, owners, data.folder, data.flag);
  });

export const getFolderCounts = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const owners = await mailOwners(sql, context.userId);
    const rows = await sql<{ inbox: number | string; drafts: number | string; sent: number | string; trash: number | string; unread: number | string }>`
      select
        count(*) filter (where folder = 'inbox') as inbox,
        count(*) filter (where folder = 'drafts') as drafts,
        count(*) filter (where folder = 'sent') as sent,
        count(*) filter (where folder = 'trash') as trash,
        count(*) filter (where folder = 'inbox' and read_at is null) as unread
      from mailbox
      where owner_in(owner_kind, owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
    `;
    const row = rows[0];
    const num = (value: number | string | undefined) => (typeof value === "number" ? value : Number(value ?? 0));
    return {
      inbox: num(row?.inbox),
      drafts: num(row?.drafts),
      sent: num(row?.sent),
      trash: num(row?.trash),
      unread: num(row?.unread),
    };
  });

export const getUnreadCount = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<number> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const owners = await mailOwners(sql, context.userId);
    const rows = await sql<{ n: number | string }>`
      select count(*) as n from mailbox
      where folder = 'inbox' and read_at is null
        and owner_in(owner_kind, owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
    `;
    const value = rows[0]?.n ?? 0;
    const count = typeof value === "number" ? value : Number(value);
    try {
      const prefs = await sql<{ notify_mail: boolean }>`select notify_mail from user_settings where user_id = ${context.userId}`;
      if (prefs[0] && prefs[0].notify_mail === false) return 0;
    } catch {
      /* settings table appears with the profile schema */
    }
    return count;
  });

export const getMessage = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; folder: MailFolder }) => {
    if (!input.id || !folders.has(input.folder)) throw new Error("Bericht ontbreekt.");
    return input;
  })
  .handler(async ({ context, data }): Promise<MailMessage> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const owners = await mailOwners(sql, context.userId);
    const rows = await sql<{
      id: string;
      sender_name: string;
      subject: string;
      body: string;
      sent_at: string | Date | null;
      created_at: string | Date;
      read_at: string | Date | null;
      flag: string;
      ack: boolean;
      acked_at: string | Date | null;
    }>`
      select m.id, box.folder, m.sender_name, m.subject, m.body, m.sent_at, m.created_at, box.read_at, box.flag, m.ack, box.acked_at
      from mailbox box
      join messages m on m.id = box.message_id
      where box.message_id = ${data.id} and box.folder = ${data.folder}
        and owner_in(box.owner_kind, box.owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
      limit 1
    `;
    const row = rows[0];
    if (!row) throw new Error("Bericht niet gevonden.");
    if (data.folder === "inbox" && !row.read_at) {
      await sql`
        update mailbox set read_at = now()
        where message_id = ${data.id} and folder = 'inbox'
          and owner_in(owner_kind, owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
      `;
    }
    const recipients = await sql<{ field: string; kind: string; person_id: string; person_name: string }>`
      select field, kind, person_id, person_name from message_recipients where message_id = ${data.id}
    `;
    const counts = await sql<{ done: number | string; total: number | string }>`
      select count(*) filter (where acked_at is not null) as done, count(*) as total
      from mailbox where message_id = ${data.id} and folder = 'inbox'
    `;
    return {
      id: row.id,
      senderName: row.sender_name,
      subject: row.subject || "(geen onderwerp)",
      preview: previewOf(row.body),
      at: stamp(row.sent_at ?? row.created_at),
      unread: false,
      flag: asFlag(row.flag),
      toLine: recipients
        .filter((item) => item.field === "to")
        .map((item) => item.person_name)
        .join(", "),
      body: cleanHtml(row.body).slice(0, 20000),
      folder: data.folder,
      recipients: recipients.map((item) => ({
        field: item.field as RecipientField,
        kind: item.kind as PersonKind,
        personId: item.person_id,
        name: item.person_name,
      })),
      answer: await answerTeacher(sql, data.id),
      files: await sql<{ id: string; name: string; mime: string }>`
        select id, name, mime from message_files where message_id = ${data.id} order by name
      `,
      ack: Boolean(row.ack),
      acked: Boolean(row.acked_at),
      ackDone: Number(counts[0]?.done ?? 0),
      ackTotal: Number(counts[0]?.total ?? 0),
    };
  });

export const acknowledgeMessage = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    if (typeof id !== "string" || id.length < 8) throw new Error("Bericht ontbreekt.");
    return id;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const owners = await mailOwners(sql, context.userId);
    await sql`
      update mailbox set acked_at = now(), read_at = coalesce(read_at, now())
      where message_id = ${data} and folder = 'inbox' and acked_at is null
        and owner_in(owner_kind, owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
    `;
  });

async function answerTeacher(sql: Sql, messageId: string): Promise<MailRecipient | null> {
  const rows = await sql<{ id: string; first_name: string; last_name: string }>`
    select t.id, t.first_name, t.last_name
    from messages m
    join teachers t on (
      (m.sender_kind = 'teacher' and t.id = m.sender_person_id)
      or (m.sender_kind <> 'teacher' and t.user_id = m.sender_user_id)
    )
    where m.id = ${messageId}
    limit 1
  `;
  const teacher = rows[0];
  if (!teacher) return null;
  return { field: "to", kind: "teacher", personId: teacher.id, name: `${teacher.first_name} ${teacher.last_name}` };
}

async function writeMessage(
  sql: Sql,
  userId: string,
  input: { id?: string; to: RecipientInput[]; cc: RecipientInput[]; bcc: RecipientInput[]; subject: string; body: string; replyTo?: string; ack?: boolean; files: { name: string; mime: string; content: string }[]; keep: string[] },
  send: boolean,
): Promise<string> {
  await ensureSchoolSchema();
  const owners = await mailOwners(sql, userId);
  const sender = senderOf(owners);
  let letter = input;
  if (await isParentOnly(sql, userId)) {
    if (!input.replyTo) throw new Error("Je antwoordt op een leerkracht. Zelf een gesprek beginnen kan niet.");
    const original = await sql<{ id: string }>`
      select m.id
      from messages m
      join mailbox b on b.message_id = m.id
      where m.id = ${input.replyTo} and b.folder = 'inbox'
        and owner_in(b.owner_kind, b.owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
      limit 1
    `;
    if (!original[0]) throw new Error("Dit bericht staat niet in je postvak.");
    const teachers = await sql<{ id: string }>`
      select t.id
      from messages m
      join teachers t on (
        (m.sender_kind = 'teacher' and t.id = m.sender_person_id)
        or (m.sender_kind <> 'teacher' and t.user_id = m.sender_user_id)
      )
      where m.id = ${input.replyTo}
      limit 1
    `;
    if (!teachers[0]) throw new Error("Je kan alleen een leerkracht antwoorden.");
    letter = { ...input, to: [{ kind: "teacher", personId: teachers[0].id }], cc: [], bcc: [] };
  }
  const all = await resolveRecipients(sql, [
    { field: "to", people: letter.to },
    { field: "cc", people: letter.cc },
    { field: "bcc", people: letter.bcc },
  ]);
  const to = all.filter((person) => person.field === "to");
  const cc = all.filter((person) => person.field === "cc");
  const bcc = all.filter((person) => person.field === "bcc");
  if (send && to.length + cc.length + bcc.length === 0) throw new Error("Kies minstens één leerling of leerkracht.");
  if (all.length > 2000) throw new Error("Te veel ontvangers.");

  const senderPerson = sender.kind === "account" ? "" : sender.id;
  const copies = sender.kind === "account"
    ? [sender, ...owners.filter((owner) => owner.kind === "teacher" || owner.kind === "student")]
    : [sender];
  let id = input.id;
  if (id) {
    const own = await sql<{ id: string }>`
      select m.id from messages m
      join mailbox box on box.message_id = m.id
      where m.id = ${id} and box.folder = 'drafts'
        and box.owner_kind = ${sender.kind} and box.owner_id = ${sender.id}
      limit 1
    `;
    if (!own[0]) throw new Error("Dit ontwerp bestaat niet.");
    await sql`
      update messages
      set subject = ${input.subject}, body = ${input.body}, sender_name = ${sender.name},
          sender_kind = ${sender.kind}, sender_person_id = ${senderPerson},
          sent_at = ${send ? new Date().toISOString() : null}, ack = ${Boolean(input.ack)}
      where id = ${id}
    `;
    await sql`delete from message_recipients where message_id = ${id}`;
    for (const copy of copies) {
      await sql`delete from mailbox where message_id = ${id} and folder = 'drafts' and owner_kind = ${copy.kind} and owner_id = ${copy.id}`;
    }
  } else {
    id = crypto.randomUUID();
    await sql`
      insert into messages (id, sender_user_id, sender_name, sender_kind, sender_person_id, subject, body, sent_at, ack)
      values (${id}, ${userId}, ${sender.name}, ${sender.kind}, ${senderPerson}, ${input.subject}, ${input.body}, ${send ? new Date().toISOString() : null}, ${Boolean(input.ack)})
    `;
  }

  for (const person of all) {
    await sql`
      insert into message_recipients (message_id, field, kind, person_id, person_name)
      values (${id}, ${person.field}, ${person.kind}, ${person.personId}, ${person.name})
    `;
  }

  await sql`delete from message_files where message_id = ${id} and not (id = any(${input.keep}))`;
  for (const file of input.files) {
    await sql`
      insert into message_files (id, message_id, name, mime, content)
      values (${crypto.randomUUID()}, ${id}, ${file.name}, ${file.mime}, ${file.content})
    `;
  }

  if (!send) {
    for (const copy of copies) {
      await sql`
        insert into mailbox (user_id, message_id, folder, read_at, owner_kind, owner_id)
        values (${userId}, ${id}, 'drafts', now(), ${copy.kind}, ${copy.id})
        on conflict (owner_kind, owner_id, message_id, folder) do nothing
      `;
    }
    return id;
  }

  for (const copy of copies) {
    await sql`
      insert into mailbox (user_id, message_id, folder, read_at, owner_kind, owner_id)
      values (${userId}, ${id}, 'sent', now(), ${copy.kind}, ${copy.id})
      on conflict (owner_kind, owner_id, message_id, folder) do nothing
    `;
  }

  const delivered = new Set<string>();
  const fresh: { kind: "student" | "teacher" | "parent"; id: string }[] = [];
  for (const person of all) {
    const key = `${person.kind}:${person.personId}`;
    if (delivered.has(key)) continue;
    if (person.kind === sender.kind && person.personId === sender.id) continue;
    delivered.add(key);
    fresh.push({ kind: person.kind, id: person.personId });
    await sql`
      insert into mailbox (user_id, message_id, folder, owner_kind, owner_id)
      values (${person.personId}, ${id}, 'inbox', ${person.kind}, ${person.personId})
      on conflict (owner_kind, owner_id, message_id, folder) do nothing
    `;
  }
  try {
    const { notifyInbox } = await import("@/features/profile/notify");
    await notifyInbox(sql, userId, sender.name, input.subject, fresh);
  } catch {
    /* de mail mag het bericht niet tegenhouden */
  }
  return id;
}

const letterValidator = (input: {
  id?: string;
  to: RecipientInput[];
  cc: RecipientInput[];
  bcc: RecipientInput[];
  subject: string;
  body: string;
  replyTo?: string;
  ack?: boolean;
  files?: { id?: string; name?: string; mime?: string; content?: string }[];
}) => {
  const parsed = parseFiles(input.files);
  return {
    id: input.id,
    to: parsePeople(input.to),
    cc: parsePeople(input.cc),
    bcc: parsePeople(input.bcc),
    subject: cleanSubject(input.subject),
    body: cleanBody(input.body),
    replyTo: typeof input.replyTo === "string" ? input.replyTo.slice(0, 80) : "",
    ack: Boolean(input.ack),
    files: parsed.fresh,
    keep: parsed.keep,
  };
};

function parseFiles(value: unknown): { keep: string[]; fresh: { name: string; mime: string; content: string }[] } {
  if (!Array.isArray(value)) return { keep: [], fresh: [] };
  const keep: string[] = [];
  const fresh: { name: string; mime: string; content: string }[] = [];
  for (const item of value.slice(0, 3)) {
    if (!item || typeof item !== "object") continue;
    const file = item as { id?: unknown; name?: unknown; mime?: unknown; content?: unknown };
    const name = typeof file.name === "string" && file.name.trim() ? file.name.trim().slice(0, 120) : "bijlage";
    if (typeof file.id === "string" && file.id.length >= 8 && (typeof file.content !== "string" || file.content === "")) {
      keep.push(file.id);
      continue;
    }
    if (typeof file.content !== "string" || !file.content) continue;
    const raw = file.content.includes(",") ? file.content.slice(file.content.indexOf(",") + 1) : file.content;
    const mime = typeof file.mime === "string" && file.mime.trim() ? file.mime.trim().slice(0, 120) : "";
    fresh.push(assertSafeUpload(name, mime, raw));
  }
  if (keep.length + fresh.length > 3) throw new Error("Je kunt maximaal 3 bijlagen toevoegen.");
  return { keep, fresh };
}

export const sendMessage = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(letterValidator)
  .handler(async ({ context, data }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const id = await writeMessage(sql, context.userId, data, true);
    return { id };
  });

export const saveDraft = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(letterValidator)
  .handler(async ({ context, data }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const id = await writeMessage(sql, context.userId, data, false);
    return { id };
  });

export const moveMessage = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; from: MailFolder; to: MailFolder }) => {
    if (!input.id || !folders.has(input.from) || !folders.has(input.to)) throw new Error("Bericht ontbreekt.");
    return input;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    if (data.to === data.from) return;
    const owners = await mailOwners(sql, context.userId);
    const sets = ownerSets(owners);
    if (data.to === "trash") {
      await sql`
        delete from mailbox box
        where box.message_id = ${data.id} and box.folder = 'trash'
          and owner_in(box.owner_kind, box.owner_id, ${sets.accounts}::text[], ${sets.students}::text[], ${sets.teachers}::text[], ${sets.parents}::text[])
          and exists (
            select 1 from mailbox source
            where source.owner_kind = box.owner_kind
              and source.owner_id = box.owner_id
              and source.message_id = box.message_id
              and source.folder = ${data.from}
          )
      `;
    } else {
      await sql`
        delete from mailbox box
        where box.message_id = ${data.id} and box.folder = ${data.from}
          and owner_in(box.owner_kind, box.owner_id, ${sets.accounts}::text[], ${sets.students}::text[], ${sets.teachers}::text[], ${sets.parents}::text[])
          and exists (
            select 1 from mailbox kept
            where kept.owner_kind = box.owner_kind
              and kept.owner_id = box.owner_id
              and kept.message_id = box.message_id
              and kept.folder = ${data.to}
          )
      `;
    }
    await sql`
      update mailbox set folder = ${data.to}
      where message_id = ${data.id} and folder = ${data.from}
        and owner_in(owner_kind, owner_id, ${sets.accounts}::text[], ${sets.students}::text[], ${sets.teachers}::text[], ${sets.parents}::text[])
    `;
  });

export const setFlag = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; folder: MailFolder; flag: MailFlag }) => {
    if (!input.id || !folders.has(input.folder) || !flags.has(input.flag)) throw new Error("Bericht ontbreekt.");
    return input;
  })
  .handler(async ({ context, data }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const owners = await mailOwners(sql, context.userId);
    await sql`
      update mailbox set flag = ${data.flag}
      where message_id = ${data.id} and folder = ${data.folder}
        and owner_in(owner_kind, owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
    `;
  });

export const getMessageFile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    if (typeof id !== "string" || id.length < 8) throw new Error("Bijlage ontbreekt.");
    return id;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const owners = await mailOwners(sql, context.userId);
    const rows = await sql<{ name: string; mime: string; content: string }>`
      select f.name, f.mime, f.content
      from message_files f
      join mailbox b on b.message_id = f.message_id
      where f.id = ${data}
        and owner_in(b.owner_kind, b.owner_id, ${ownerSets(owners).accounts}::text[], ${ownerSets(owners).students}::text[], ${ownerSets(owners).teachers}::text[], ${ownerSets(owners).parents}::text[])
      limit 1
    `;
    const file = rows[0];
    if (!file) throw new Error("Bijlage niet gevonden.");
    return { name: file.name.replace(/[\\/]/g, "").slice(0, 120), mime: safeMime(file.mime), content: file.content };
  });

async function groupList(sql: Sql): Promise<MailGroup[]> {
  const groups = await sql<{ id: string; name: string }>`select id, name from mail_groups order by name`;
  const members = await sql<{ group_id: string; kind: string; person_id: string }>`select group_id, kind, person_id from mail_group_members`;
  const students = await sql<{ id: string; first_name: string; last_name: string }>`select id, first_name, last_name from students`;
  const teachers = await sql<{ id: string; first_name: string; last_name: string }>`select id, first_name, last_name from teachers`;
  const parents = await sql<{ id: string; name: string }>`select id, name from guardians`;
  const names = new Map<string, string>();
  for (const row of students) names.set(`student:${row.id}`, `${row.first_name} ${row.last_name}`);
  for (const row of teachers) names.set(`teacher:${row.id}`, `${row.first_name} ${row.last_name}`);
  for (const row of parents) names.set(`parent:${row.id}`, row.name);
  return groups.map((group) => ({
    id: group.id,
    name: group.name,
    members: members.flatMap((member) => {
      if (member.group_id !== group.id) return [];
      const name = names.get(`${member.kind}:${member.person_id}`);
      if (!name || (member.kind !== "student" && member.kind !== "teacher" && member.kind !== "parent")) return [];
      return [{ kind: member.kind, personId: member.person_id, name }];
    }),
  }));
}

export const getMailGroups = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    if (await isParentOnly(sql, context.userId)) return [];
    return groupList(sql);
  });

export const getMailGroupDesk = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await rebuildMailGroups(sql);
    const groups = await groupList(sql);
    const rows = await sql<{ subject: string; id: string; first_name: string; last_name: string }>`
      select s.name as subject, t.id, t.first_name, t.last_name
      from teacher_subjects ts
      join subjects s on s.id = ts.subject_id
      join teachers t on t.id = ts.teacher_id
      order by s.name, t.last_name, t.first_name
    `;
    const subjects: { name: string; teachers: { id: string; name: string }[] }[] = [];
    for (const row of rows) {
      const current = subjects.find((item) => item.name === row.subject);
      const teacher = { id: row.id, name: `${row.first_name} ${row.last_name}` };
      if (current) {
        if (!current.teachers.some((item) => item.id === teacher.id)) current.teachers.push(teacher);
      } else subjects.push({ name: row.subject, teachers: [teacher] });
    }
    return { groups, subjects, classes: await classLists(sql) };
  });

async function classLists(sql: Sql) {
  const classes = await sql<{ id: string; name: string }>`
    select id, name from school_classes where closed_on = '' order by name
  `;
  const teachers = await sql<{ class_id: string; id: string; first_name: string; last_name: string }>`
    select distinct link.class_id, t.id, t.first_name, t.last_name
    from (
      select class_id, teacher_id from schedule_slots where teacher_id is not null
      union
      select c.class_id, s.teacher_id
      from teacher_subject_classes c
      join teacher_subjects s on s.id = c.teacher_subject_id
    ) link
    join teachers t on t.id = link.teacher_id
  `;
  const students = await sql<{ id: string; class_id: string; first_name: string; last_name: string }>`
    select id, class_id, first_name, last_name from students where class_id is not null order by last_name, first_name
  `;
  return classes.map((item) => ({
    id: item.id,
    name: item.name,
    teachers: teachers.filter((row) => row.class_id === item.id).map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}` })),
    students: students.filter((row) => row.class_id === item.id).map((row) => ({ id: row.id, name: `${row.first_name} ${row.last_name}` })),
  }));
}

export const refreshClassGroups = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((classId: string) => {
    if (classId !== "all" && (typeof classId !== "string" || classId.length < 2)) throw new Error("Kies een klas.");
    return classId;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const made = await rebuildMailGroups(sql);
    return { made };
  });

export const saveMailGroup = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id?: string; name?: string; members?: RecipientInput[] }) => {
    const name = typeof input.name === "string" ? input.name.trim().replace(/\s+/g, " ") : "";
    if (name.length < 2 || name.length > 60) throw new Error("Geef de groep een korte naam.");
    const members = parsePeople(input.members).slice(0, 300);
    if (members.length === 0) throw new Error("Kies minstens één persoon.");
    return { id: typeof input.id === "string" ? input.id : "", name, members };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const people = await resolveRecipients(sql, [{ field: "to", people: data.members }]);
    const id = data.id || crypto.randomUUID();
    if (data.id) {
      const own = await sql<{ id: string }>`select id from mail_groups where id = ${id} limit 1`;
      if (!own[0]) throw new Error("Die groep bestaat niet meer.");
      await sql`update mail_groups set name = ${data.name} where id = ${id}`;
      await sql`delete from mail_group_members where group_id = ${id}`;
    } else {
      await sql`insert into mail_groups (id, name) values (${id}, ${data.name})`;
    }
    for (const person of people) {
      await sql`
        insert into mail_group_members (group_id, kind, person_id)
        values (${id}, ${person.kind}, ${person.personId})
        on conflict do nothing
      `;
    }
    return { id };
  });

export const removeMailGroup = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    if (typeof id !== "string" || id.length < 8) throw new Error("Groep ontbreekt.");
    return id;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    await sql`delete from mail_groups where id = ${data}`;
  });


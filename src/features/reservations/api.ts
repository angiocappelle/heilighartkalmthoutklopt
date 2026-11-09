import { createServerFn } from "@tanstack/react-start";
import { ensureSchoolSchema } from "@/features/profile/schema";
import type { Bookable, Booking, IctTicket, ReservationDesk, RoomLesson, TicketDesk } from "@/features/reservations/types";
import { readLens } from "@/features/preview/lens";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

const kinds = new Set(["lokaal", "kar", "materiaal"]);
const slots = new Set(["voormiddag", "namiddag", "hele dag"]);
const devices = new Set(["iPad", "Beamer", "Laptop", "MacBook", "Ander", "Werkman", "Secretariaat"]);
const statuses = new Set(["open", "bezig", "opgelost"]);
const desks = new Set(["ict", "werkman", "secretariaat"]);

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

function day(value: unknown): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Kies een datum.");
  return value;
}

async function roleOf(sql: Sql, userId: string): Promise<{ admin: boolean; teacher: boolean; name: string }> {
  const lens = await readLens(sql, userId);
  const users = await sql<{ name: string }>`select name from "user" where id = ${userId} limit 1`;
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  const teacher = await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`;
  const pupil = await sql<{ id: string }>`select id from students where user_id = ${userId} limit 1`;
  const parent = await sql<{ id: string }>`select id from guardians where user_id = ${userId} limit 1`;
  const family = lens?.kind === "student" || lens?.kind === "parent" || (!admin[0] && !teacher[0] && Boolean(pupil[0] || parent[0]));
  if (family || (lens?.kind !== "teacher" && !admin[0] && !teacher[0])) {
    throw new Response("Forbidden", { status: 403 });
  }
  return { admin: Boolean(admin[0]) && lens?.kind !== "teacher", teacher: Boolean(teacher[0]) || lens?.kind === "teacher", name: users[0]?.name ?? "" };
}

export const assertReservationPage = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    try {
      await ensureSchoolSchema();
      const { getSql } = await import("@/lib/db");
      const sql = await getSql();
      await roleOf(sql, context.userId);
      return true;
    } catch {
      return false;
    }
  });

function roomKey(name: string): string {
  const slug = name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  return `rooster-${(slug || "lokaal").slice(0, 40)}`;
}

export async function syncRosterRooms(sql: Sql): Promise<void> {
  await sql`alter table bookable_items add column if not exists room_code text not null default ''`;
  const rooms = await sql<{ room: string }>`select distinct trim(room) as room from schedule_slots where trim(room) <> ''`;
  if (rooms.length === 0) return;
  const existing = await sql<{ id: string; name: string; room_code: string }>`
    select id, name, room_code from bookable_items where kind = 'lokaal'
  `;
  const byName = new Map<string, { id: string; room_code: string }>();
  for (const item of existing) {
    const code = item.room_code.trim().toLowerCase();
    const name = item.name.trim().toLowerCase();
    if (code) byName.set(code, item);
    if (name) byName.set(name, item);
  }
  for (const row of rooms) {
    const name = row.room.trim();
    if (!name) continue;
    const found = byName.get(name.toLowerCase());
    if (found) {
      if (!found.room_code.trim()) {
        await sql`update bookable_items set room_code = ${name} where id = ${found.id} and trim(room_code) = ''`;
        found.room_code = name;
      }
      continue;
    }
    const id = roomKey(name);
    await sql`
      insert into bookable_items (id, kind, name, detail, room_code)
      values (${id}, 'lokaal', ${name}, 'Uit het rooster', ${name})
      on conflict (id) do update set room_code = excluded.room_code
      where bookable_items.room_code = ''
    `;
    byName.set(name.toLowerCase(), { id, room_code: name });
  }
}

export const getReservations = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<ReservationDesk> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await syncRosterRooms(sql);
    const role = await roleOf(sql, context.userId);
    const items = await sql<{ id: string; kind: string; name: string; detail: string }>`
      select id, kind, name, detail from bookable_items order by kind, name
    `;
    const bookings = await sql<{ id: string; item_id: string; item_name: string; who_name: string; starts_on: string | Date; slot: string; note: string; user_id: string }>`
      select b.id, b.item_id, i.name as item_name, b.who_name, b.starts_on, b.slot, b.note, b.user_id
      from bookings b
      join bookable_items i on i.id = b.item_id
      where b.starts_on >= current_date - 1
      order by b.starts_on, i.name
      limit 200
    `;
    const lessons = await sql<{ item_id: string; day_of_week: number | string; period: number | string; subject_label: string; class_name: string; teacher_label: string }>`
      select b.id as item_id, s.day_of_week, s.period, s.subject_label, c.name as class_name, s.teacher_label
      from schedule_slots s
      join school_classes c on c.id = s.class_id
      join bookable_items b on b.kind = 'lokaal'
        and trim(s.room) <> ''
        and (
          lower(trim(b.room_code)) = lower(trim(s.room))
          or lower(trim(b.name)) = lower(trim(s.room))
        )
      order by s.day_of_week, s.period, c.name
    `;
    const tickets = await sql<{ id: string; user_id: string; who_name: string; desk: string | null; device: string; place: string; problem: string; status: string; created_at: string | Date }>`
      select id, user_id, who_name, desk, device, place, problem, status, created_at
      from ict_tickets
      where user_id = ${context.userId} or ${role.admin}
      order by created_at desc
      limit 80
    `;
    return {
      canBook: role.admin || role.teacher,
      canManage: role.admin,
      items: items.map((row) => ({
        id: row.id,
        kind: kinds.has(row.kind) ? row.kind as Bookable["kind"] : "materiaal",
        name: row.name,
        detail: row.detail,
      })),
      bookings: bookings.map((row) => ({
        id: row.id,
        itemId: row.item_id,
        itemName: row.item_name,
        who: row.who_name,
        date: String(row.starts_on).slice(0, 10),
        slot: row.slot,
        note: row.note,
        mine: row.user_id === context.userId,
      })),
      lessons: lessons.map((row): RoomLesson => ({
        itemId: row.item_id,
        day: Number(row.day_of_week),
        period: Number(row.period),
        subject: row.subject_label,
        className: row.class_name,
        teacher: row.teacher_label,
      })),
      tickets: tickets.map((row) => ({
        id: row.id,
        who: row.who_name,
        desk: desks.has(row.desk ?? "") ? row.desk as TicketDesk : "ict",
        device: row.device,
        place: row.place,
        problem: row.problem,
        status: statuses.has(row.status) ? row.status as IctTicket["status"] : "open",
        at: new Date(row.created_at).toISOString(),
        mine: row.user_id === context.userId,
      })),
    };
  });

export const saveBooking = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { itemId?: string; date?: string; slot?: string; note?: string }) => {
    const itemId = plain(input.itemId, 80);
    const slot = plain(input.slot, 20);
    if (!itemId) throw new Error("Kies wat je reserveert.");
    if (!slots.has(slot)) throw new Error("Kies voormiddag, namiddag of de hele dag.");
    return { itemId, date: day(input.date), slot, note: plain(input.note, 200) };
  })
  .handler(async ({ context, data }): Promise<Booking> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const role = await roleOf(sql, context.userId);
    if (!role.admin && !role.teacher) throw new Error("Enkel leerkrachten reserveren een lokaal of een kar.");
    const item = await sql<{ name: string }>`select name from bookable_items where id = ${data.itemId} limit 1`;
    if (!item[0]) throw new Error("Dat staat niet in de lijst.");
    const clash = await sql<{ id: string }>`
      select id from bookings
      where item_id = ${data.itemId} and starts_on = ${data.date}
        and (slot = 'hele dag' or ${data.slot} = 'hele dag' or slot = ${data.slot})
      limit 1
    `;
    if (clash[0]) throw new Error("Dat is dan al gereserveerd.");
    const id = crypto.randomUUID();
    await sql`
      insert into bookings (id, item_id, user_id, who_name, starts_on, slot, note)
      values (${id}, ${data.itemId}, ${context.userId}, ${role.name}, ${data.date}, ${data.slot}, ${data.note})
    `;
    return { id, itemId: data.itemId, itemName: item[0].name, who: role.name, date: data.date, slot: data.slot, note: data.note, mine: true };
  });

export const cancelBooking = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    const clean = plain(id, 80);
    if (clean.length < 8) throw new Error("Reservatie ontbreekt.");
    return clean;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const role = await roleOf(sql, context.userId);
    const rows = await sql<{ user_id: string }>`select user_id from bookings where id = ${data} limit 1`;
    if (!rows[0]) return;
    if (!role.admin && rows[0].user_id !== context.userId) throw new Error("Deze reservatie is niet van jou.");
    await sql`delete from bookings where id = ${data}`;
  });

export const addBookable = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { kind?: string; name?: string; detail?: string }) => {
    const kind = plain(input.kind, 20);
    const name = plain(input.name, 80);
    if (!kinds.has(kind)) throw new Error("Kies lokaal, kar of materiaal.");
    if (name.length < 2) throw new Error("De naam is te kort.");
    return { kind, name, detail: plain(input.detail, 120) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const role = await roleOf(sql, context.userId);
    if (!role.admin) throw new Error("Enkel het secretariaat voegt iets toe.");
    await sql`
      insert into bookable_items (id, kind, name, detail)
      values (${crypto.randomUUID()}, ${data.kind}, ${data.name}, ${data.detail})
    `;
  });

export const saveBookable = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id?: string; name?: string; detail?: string }) => {
    const id = plain(input.id, 80);
    const name = plain(input.name, 80);
    if (id.length < 2) throw new Error("Kies een lokaal.");
    if (name.length < 2) throw new Error("De naam is te kort.");
    return { id, name, detail: plain(input.detail, 120) };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const role = await roleOf(sql, context.userId);
    if (!role.admin) throw new Error("Enkel het secretariaat wijzigt een lokaal.");
    const rows = await sql<{ id: string }>`select id from bookable_items where id = ${data.id} limit 1`;
    if (!rows[0]) throw new Error("Dat staat niet in de lijst.");
    await sql`update bookable_items set name = ${data.name}, detail = ${data.detail} where id = ${data.id}`;
  });

export const removeBookable = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    const clean = plain(id, 80);
    if (clean.length < 2) throw new Error("Kies een lokaal.");
    return clean;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const role = await roleOf(sql, context.userId);
    if (!role.admin) throw new Error("Enkel het secretariaat schrapt een lokaal.");
    await sql`delete from bookable_items where id = ${data}`;
  });

export const saveTicket = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { desk?: string; device?: string; place?: string; problem?: string }) => {
    const desk = plain(input.desk, 20) || "ict";
    if (!desks.has(desk)) throw new Error("Kies ICT, de werkman of het secretariaat.");
    const problem = plain(input.problem, 800);
    const place = plain(input.place, 80);
    if (problem.length < 4) throw new Error(desk === "secretariaat" ? "Schrijf kort wat je vraagt." : "Schrijf kort wat er mis is.");
    if (desk === "werkman" && place.length < 2) throw new Error("Zeg in welk lokaal het is.");
    let device = plain(input.device, 40);
    if (desk === "werkman") device = "Werkman";
    if (desk === "secretariaat") device = "Secretariaat";
    if (desk === "ict" && !devices.has(device)) throw new Error("Kies iPad, beamer, laptop of ander.");
    return { desk, device, place, problem };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const role = await roleOf(sql, context.userId);
    const id = crypto.randomUUID();
    await sql`
      insert into ict_tickets (id, user_id, who_name, desk, device, place, problem)
      values (${id}, ${context.userId}, ${role.name}, ${data.desk}, ${data.device}, ${data.place}, ${data.problem})
    `;
  });

export const setTicketStatus = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id?: string; status?: string }) => {
    const id = plain(input.id, 80);
    const status = plain(input.status, 20);
    if (id.length < 8) throw new Error("Melding ontbreekt.");
    if (!statuses.has(status)) throw new Error("Kies open, bezig of opgelost.");
    return { id, status };
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const role = await roleOf(sql, context.userId);
    if (!role.admin) throw new Error("Enkel het secretariaat zet een melding op opgelost.");
    await sql`update ict_tickets set status = ${data.status} where id = ${data.id}`;
  });

import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { readLens } from "@/features/preview/lens";
import { authMiddleware } from "@/lib/auth/middleware";

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}

function bodyOf(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").replace(/\r\n/g, "\n").trim().slice(0, max);
}

function urlOf(value: unknown): string | null {
  const url = plain(value, 400);
  if (!url) return null;
  if (!/^https?:\/\/\S+$/i.test(url)) throw new Error("Een link begint met https://");
  return url;
}

async function desk(userId: string) {
  const sql = await requireAdmin(userId);
  if (await readLens(sql, userId)) throw new Error("Je bekijkt een voorbeeld. Ga terug naar je account om de startpagina te wijzigen.");
  return sql;
}

export const canEditHome = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<boolean> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${context.userId} and role = 'admin' limit 1`;
    if (!admin[0]) return false;
    return !(await readLens(sql, context.userId));
  });

export const saveFrame = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; title: string; body: string; actions: { id: string; label: string; url: string }[] }) => {
    const id = plain(input.id, 40);
    const title = plain(input.title, 160);
    if (!id || title.length < 1) throw new Error("Het kader heeft een titel nodig.");
    const actions = (input.actions ?? []).slice(0, 8).map((action) => ({
      id: plain(action.id, 40),
      label: plain(action.label, 160),
      url: typeof action.url === "string" ? action.url : "",
    }));
    if (actions.some((action) => !action.id || action.label.length < 1)) throw new Error("Elke link heeft een tekst nodig.");
    return { id, title, body: bodyOf(input.body, 2000), actions: actions.map((action) => ({ ...action, url: urlOf(action.url) })) };
  })
  .handler(async ({ context, data }) => {
    const sql = await desk(context.userId);
    const found = await sql<{ id: string }>`select id from notices where id = ${data.id} limit 1`;
    if (!found[0]) throw new Error("Dit kader bestaat niet.");
    await sql`update notices set title = ${data.title}, body = ${data.body} where id = ${data.id}`;
    for (const action of data.actions) {
      const rows = await sql<{ link_placement: string | null }>`select link_placement from notice_actions where id = ${action.id} and notice_id = ${data.id} limit 1`;
      if (!rows[0]) continue;
      await sql`update notice_actions set label = ${action.label} where id = ${action.id}`;
      if (rows[0].link_placement) {
        await sql`update external_links set url = ${action.url} where placement = ${rows[0].link_placement}`;
      }
    }
  });

export const saveDuty = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { position: number; heading: string; detail: string }) => {
    const position = Number(input.position);
    const heading = plain(input.heading, 80);
    if (!Number.isInteger(position) || position < 0 || position > 7 || !heading) throw new Error("Die kolom bestaat niet.");
    return { position, heading, detail: bodyOf(input.detail, 240) };
  })
  .handler(async ({ context, data }) => {
    const sql = await desk(context.userId);
    await sql`update duty_columns set heading = ${data.heading}, detail = ${data.detail} where position = ${data.position}`;
  });

export const saveWeekCell = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { weekIndex: number; dayIndex: number; dayLabel: string; body: string }) => {
    const weekIndex = Number(input.weekIndex);
    const dayIndex = Number(input.dayIndex);
    const dayLabel = plain(input.dayLabel, 40);
    if (![0, 1].includes(weekIndex) || dayIndex < 0 || dayIndex > 6 || !dayLabel) throw new Error("Die dag bestaat niet.");
    return { weekIndex, dayIndex, dayLabel, body: bodyOf(input.body, 400) };
  })
  .handler(async ({ context, data }) => {
    const sql = await desk(context.userId);
    await sql`
      update week_cells set day_label = ${data.dayLabel}, body = ${data.body}
      where week_index = ${data.weekIndex} and day_index = ${data.dayIndex}
    `;
  });

export const saveHomeLink = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; label: string; url: string; showInMenu: boolean }) => {
    const id = plain(input.id, 40);
    const label = plain(input.label, 80);
    if (!id || label.length < 2) throw new Error("Geef de link een naam.");
    return { id, label, url: urlOf(input.url), showInMenu: Boolean(input.showInMenu) };
  })
  .handler(async ({ context, data }) => {
    const sql = await desk(context.userId);
    const rows = await sql<{ id: string }>`select id from external_links where id = ${data.id} limit 1`;
    if (!rows[0]) throw new Error("Die link bestaat niet.");
    await sql`update external_links set label = ${data.label}, url = ${data.url}, show_in_menu = ${data.showInMenu} where id = ${data.id}`;
  });

export const addHomeLink = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { label: string; url: string }) => {
    const label = plain(input.label, 80);
    const url = urlOf(input.url);
    if (label.length < 2 || !url) throw new Error("Naam en https-adres zijn allebei nodig.");
    return { label, url };
  })
  .handler(async ({ context, data }) => {
    const sql = await desk(context.userId);
    const id = `link-${crypto.randomUUID().slice(0, 8)}`;
    const order = await sql<{ next: number }>`select coalesce(max(sort_order), 0) + 1 as next from external_links`;
    await sql`
      insert into external_links (id, label, url, placement, show_in_menu, sort_order)
      values (${id}, ${data.label}, ${data.url}, ${id}, true, ${order[0]?.next ?? 20})
    `;
  });

export const removeHomeLink = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => plain(id, 40))
  .handler(async ({ context, data }) => {
    const sql = await desk(context.userId);
    const rows = await sql<{ placement: string }>`select placement from external_links where id = ${data} limit 1`;
    if (!rows[0]) return;
    const used = await sql<{ id: string }>`select id from notice_actions where link_placement = ${rows[0].placement} limit 1`;
    if (used[0]) throw new Error("Deze link hoort bij een kader. Maak het adres leeg via het pennetje van dat kader.");
    await sql`delete from external_links where id = ${data}`;
  });

const WEEKDAYS = ["ZONDAG", "MAANDAG", "DINSDAG", "WOENSDAG", "DONDERDAG", "VRIJDAG", "ZATERDAG"];

function brusselsYear(now = new Date()): { year: number; month: number } {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels", year: "numeric", month: "2-digit" }).format(now);
  const [year, month] = parts.split("-").map(Number);
  return { year, month };
}

function yearFor(labelMonth: number, today: { year: number; month: number }): number {
  if (labelMonth <= 7 && today.month >= 8) return today.year + 1;
  if (labelMonth >= 8 && today.month <= 7) return today.year - 1;
  return today.year;
}

function shiftLabel(label: string, days: number, today: { year: number; month: number }): string {
  const match = label.match(/(\d{1,2})\/(\d{1,2})/);
  if (!match) return label;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const date = new Date(Date.UTC(yearFor(month, today), month - 1, day + days));
  const name = WEEKDAYS[date.getUTCDay()];
  const nextDay = String(date.getUTCDate()).padStart(2, "0");
  const nextMonth = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${name} ${nextDay}/${nextMonth}`;
}

export const saveWeekBoard = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { cells: { weekIndex: number; dayIndex: number; dayLabel: string; body: string }[] }) => {
    const cells = (input.cells ?? []).slice(0, 14).map((cell) => {
      const weekIndex = Number(cell.weekIndex);
      const dayIndex = Number(cell.dayIndex);
      const dayLabel = plain(cell.dayLabel, 40);
      if (![0, 1].includes(weekIndex) || dayIndex < 0 || dayIndex > 6 || !dayLabel) throw new Error("Een dag klopt niet.");
      return { weekIndex, dayIndex, dayLabel, body: bodyOf(cell.body, 400) };
    });
    if (cells.length === 0) throw new Error("De kalender is leeg.");
    return { cells };
  })
  .handler(async ({ context, data }) => {
    const sql = await desk(context.userId);
    for (const cell of data.cells) {
      await sql`
        update week_cells set day_label = ${cell.dayLabel}, body = ${cell.body}
        where week_index = ${cell.weekIndex} and day_index = ${cell.dayIndex}
      `;
    }
  });

export const shiftWeekBoard = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await desk(context.userId);
    const rows = await sql<{ week_index: number; day_index: number; day_label: string }>`
      select week_index, day_index, day_label from week_cells order by week_index, day_index
    `;
    const today = brusselsYear();
    for (const row of rows) {
      const label = shiftLabel(row.day_label, 7, today);
      await sql`update week_cells set day_label = ${label} where week_index = ${row.week_index} and day_index = ${row.day_index}`;
    }
  });

function imageOf(value: unknown): string {
  if (typeof value !== "string") return "";
  const image = value.trim();
  if (!image) return "";
  if (/^https:\/\/\S+$/i.test(image) && image.length <= 400) return image;
  if (/^data:image\/jpeg;base64,[a-z0-9+/=\s]+$/i.test(image) && image.length <= 120_000) return image.replace(/\s/g, "");
  throw new Error("Kies een foto, of een adres dat met https:// begint.");
}

export const addHomeCard = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { region: string; title: string }) => {
    const region = input.region === "right" ? "right" : input.region === "left" ? "left" : "";
    const title = plain(input.title, 80);
    if (!region || title.length < 2) throw new Error("Geef de kaart een titel en een kant.");
    return { region, title };
  })
  .handler(async ({ context, data }) => {
    const sql = await desk(context.userId);
    const id = `card-${crypto.randomUUID().slice(0, 8)}`;
    const order = await sql<{ next: number }>`select coalesce(max(sort_order), 0) + 1 as next from notices where region = ${data.region}`;
    await sql`
      insert into notices (id, region, layout, title, body, image, sort_order)
      values (${id}, ${data.region}, 'card', ${data.title}, '', '', ${order[0]?.next ?? 20})
    `;
    return { id };
  });

export const saveHomeCard = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; title: string; body: string; image: string; buttons: { label: string; url: string }[] }) => {
    const id = plain(input.id, 40);
    const title = plain(input.title, 80);
    if (!id.startsWith("card-") || title.length < 2) throw new Error("Deze kaart kan je zo niet bewaren.");
    const buttons = (input.buttons ?? []).slice(0, 4).map((button) => ({
      label: plain(button.label, 40),
      url: typeof button.url === "string" ? button.url.trim() : "",
    })).filter((button) => button.label || button.url);
    if (buttons.some((button) => button.label.length < 1 || !button.url)) throw new Error("Elke knop heeft een tekst en een https-adres.");
    return { id, title, body: bodyOf(input.body, 600), image: imageOf(input.image), buttons: buttons.map((button) => ({ ...button, url: urlOf(button.url) })) };
  })
  .handler(async ({ context, data }) => {
    const sql = await desk(context.userId);
    const rows = await sql<{ id: string }>`select id from notices where id = ${data.id} and layout = 'card' limit 1`;
    if (!rows[0]) throw new Error("Deze kaart bestaat niet.");
    await sql`update notices set title = ${data.title}, body = ${data.body}, image = ${data.image} where id = ${data.id}`;
    const old = await sql<{ link_placement: string | null }>`select link_placement from notice_actions where notice_id = ${data.id}`;
    await sql`delete from notice_actions where notice_id = ${data.id}`;
    for (const action of old) {
      if (action.link_placement) await sql`delete from external_links where placement = ${action.link_placement}`;
    }
    for (const [index, button] of data.buttons.entries()) {
      const placement = `${data.id}-k${index}`;
      await sql`
        insert into external_links (id, label, url, placement, show_in_menu, sort_order)
        values (${placement}, ${button.label}, ${button.url}, ${placement}, false, ${index})
      `;
      await sql`
        insert into notice_actions (id, notice_id, label, kind, link_placement, sort_order)
        values (${placement}, ${data.id}, ${button.label}, 'link', ${placement}, ${index})
      `;
    }
  });

export const removeHomeCard = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => {
    const clean = plain(id, 40);
    if (!clean.startsWith("card-")) throw new Error("Dit kader hoort bij de school. Dat schrap je niet.");
    return clean;
  })
  .handler(async ({ context, data }) => {
    const sql = await desk(context.userId);
    const rows = await sql<{ id: string }>`select id from notices where id = ${data} and layout = 'card' limit 1`;
    if (!rows[0]) return;
    const old = await sql<{ link_placement: string | null }>`select link_placement from notice_actions where notice_id = ${data}`;
    await sql`delete from notice_actions where notice_id = ${data}`;
    for (const action of old) {
      if (action.link_placement) await sql`delete from external_links where placement = ${action.link_placement}`;
    }
    await sql`delete from notices where id = ${data}`;
  });

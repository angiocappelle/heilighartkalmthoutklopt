import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

export type ToolboxState = {
  host: string;
  username: string;
  hasPassword: boolean;
  every: "off" | "daily" | "weekly";
  lastSyncAt: string;
  lastReport: string;
};

type Incoming = { first: string; last: string; className: string; number: string; email: string };

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().slice(0, max);
}

function hostOf(value: unknown): string {
  const host = plain(value, 160).replace(/\/+$/, "");
  if (!host) return "";
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(host)) throw new Error("Gebruik het https-adres van jullie Toolbox, zonder pad.");
  return host;
}

function everyOf(value: unknown): ToolboxState["every"] {
  if (value === "daily" || value === "off") return value;
  return "weekly";
}

function pick(row: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string" && value.trim()) return value.trim().slice(0, 120);
  }
  return "";
}

export function rowsFromUnknown(value: unknown): Incoming[] {
  const source = Array.isArray(value)
    ? value
    : value && typeof value === "object"
      ? ((value as { leerlingen?: unknown; data?: unknown; students?: unknown }).leerlingen
        ?? (value as { data?: unknown }).data
        ?? (value as { students?: unknown }).students
        ?? [])
      : [];
  if (!Array.isArray(source)) return [];
  const rows: Incoming[] = [];
  for (const item of source) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const first = pick(row, ["voornaam", "firstName", "firstname", "first_name", "Voornaam"]);
    const last = pick(row, ["achternaam", "lastName", "lastname", "last_name", "naam", "Achternaam"]);
    const className = pick(row, ["klas", "class", "klasnaam", "className", "Klas"]);
    if (!first || !last || !className) continue;
    rows.push({
      first,
      last,
      className,
      number: pick(row, ["leerlingnummer", "nummer", "studentNumber", "internnummer", "stamnummer"]),
      email: pick(row, ["email", "e-mail", "emailadres", "schoolmail"]).toLowerCase(),
    });
  }
  return rows.slice(0, 5000);
}

async function applyRows(sql: Sql, rows: Incoming[]): Promise<string> {
  let created = 0;
  let updated = 0;
  const seen = new Set<string>();
  for (const row of rows) {
    const classes = await sql<{ id: string }>`select id from school_classes where lower(name) = lower(${row.className}) and closed_on = '' limit 1`;
    let classId = classes[0]?.id ?? "";
    if (!classId) {
      classId = crypto.randomUUID();
      await sql`insert into school_classes (id, name) values (${classId}, ${row.className})`;
    }
    const existing = row.number
      ? await sql<{ id: string }>`select id from students where student_number = ${row.number} limit 1`
      : await sql<{ id: string }>`select id from students where lower(first_name) = lower(${row.first}) and lower(last_name) = lower(${row.last}) and class_id = ${classId} limit 1`;
    if (existing[0]) {
      await sql`
        update students
        set first_name = ${row.first}, last_name = ${row.last}, class_id = ${classId}, email = case when ${row.email} = '' then email else ${row.email} end
        where id = ${existing[0].id}
      `;
      seen.add(existing[0].id);
      updated += 1;
    } else {
      const id = crypto.randomUUID();
      await sql`
        insert into students (id, first_name, last_name, student_number, class_id, email)
        values (${id}, ${row.first}, ${row.last}, ${row.number}, ${classId}, ${row.email})
      `;
      seen.add(id);
      created += 1;
    }
  }
  const all = await sql<{ id: string }>`select id from students`;
  const missing = all.filter((item) => !seen.has(item.id) && !item.id.startsWith("demo-")).length;
  return `${created} nieuwe leerlingen, ${updated} bijgewerkt. ${missing} bestaande leerlingen zaten niet in deze lijst en blijven staan. Punten, foto's en commentaar worden niet overschreven.`;
}

async function pullToolbox(sql: Sql): Promise<string> {
  const rows = await sql<{ host: string; username: string; password: string }>`
    select host, username, password from toolbox_link where id = 'school'
  `;
  const link = rows[0];
  const password = link?.password ? (await import("@/lib/secret-box.server")).open(link.password) : "";
  if (!link?.host || !link.username || !password) throw new Error("Vul eerst het adres, de gebruikersnaam en het wachtwoord in.");
  const token = Buffer.from(`${link.username}:${password}`).toString("base64");
  const response = await fetch(`${link.host}/public/api/v1/leerlingenkaarten/`, {
    headers: { authorization: `Basic ${token}`, accept: "application/json" },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Toolbox antwoordde met ${response.status}. Vraag de API-gegevens na bij de Toolbox-helpdesk.`);
  const body = await response.json();
  const incoming = rowsFromUnknown(body);
  if (incoming.length === 0) throw new Error("Toolbox antwoordde, maar er stonden geen leerlingen in met voornaam, achternaam en klas.");
  return applyRows(sql, incoming);
}

async function remember(sql: Sql, report: string) {
  await sql`
    update toolbox_link
    set last_sync_at = now(), last_report = ${report.slice(0, 500)}
    where id = 'school'
  `;
}

export const getToolbox = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<ToolboxState> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ host: string; username: string; password: string; every: string; last_sync_at: string | Date | null; last_report: string }>`
      select host, username, password, every, last_sync_at, last_report from toolbox_link where id = 'school'
    `;
    const row = rows[0];
    return {
      host: row?.host ?? "",
      username: row?.username ?? "",
      hasPassword: Boolean(row?.password),
      every: everyOf(row?.every),
      lastSyncAt: row?.last_sync_at ? new Date(row.last_sync_at).toISOString() : "",
      lastReport: row?.last_report ?? "",
    };
  });

export const saveToolbox = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { host: string; username: string; password: string; every: string }) => ({
    host: hostOf(input.host),
    username: plain(input.username, 80),
    password: plain(input.password, 120),
    every: everyOf(input.every),
  }))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const current = await sql<{ password: string }>`select password from toolbox_link where id = 'school'`;
    const { seal, open } = await import("@/lib/secret-box.server");
    const kept = current[0]?.password?.startsWith("enc1:") ? current[0].password : seal(open(current[0]?.password || ""));
    const password = data.password ? seal(data.password) : kept;
    await sql`
      insert into toolbox_link (id, host, username, password, every)
      values ('school', ${data.host}, ${data.username}, ${password}, ${data.every})
      on conflict (id) do update set host = excluded.host, username = excluded.username, password = excluded.password, every = excluded.every
    `;
  });

export const syncToolbox = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const report = await pullToolbox(sql);
    await remember(sql, report);
    return report;
  });

export const syncToolboxFile = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((text: string) => {
    if (typeof text !== "string" || text.length < 2 || text.length > 2_000_000) throw new Error("Het bestand is leeg of te groot.");
    return text;
  })
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    let parsed: unknown;
    try {
      parsed = JSON.parse(data);
    } catch {
      parsed = csvRows(data);
    }
    const incoming = Array.isArray(parsed) && parsed[0] && "first" in (parsed[0] as object) ? parsed as Incoming[] : rowsFromUnknown(parsed);
    if (incoming.length === 0) throw new Error("Geen leerlingen gevonden. Gebruik de JSON van de Toolbox-API of een CSV met voornaam, achternaam en klas.");
    const report = await applyRows(sql, incoming);
    await sql`
      insert into toolbox_link (id, last_sync_at, last_report)
      values ('school', now(), ${report.slice(0, 500)})
      on conflict (id) do update set last_sync_at = now(), last_report = excluded.last_report
    `;
    return report;
  });

export const runDueToolboxSync = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const rows = await sql<{ every: string; last_sync_at: string | Date | null; host: string; password: string }>`
      select every, last_sync_at, host, password from toolbox_link where id = 'school'
    `;
    const row = rows[0];
    if (!row?.host || !row.password || row.every === "off") return "";
    const age = row.last_sync_at ? Date.now() - new Date(row.last_sync_at).getTime() : Number.POSITIVE_INFINITY;
    const limit = row.every === "daily" ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
    if (age < limit) return "";
    const report = await pullToolbox(sql);
    await remember(sql, report);
    return report;
  });

function csvRows(text: string): Incoming[] {
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  const head = (lines[0] ?? "").split(/[;,]/).map((cell) => cell.trim().toLowerCase());
  const index = (names: string[]) => head.findIndex((cell) => names.includes(cell));
  const first = index(["voornaam", "firstname"]);
  const last = index(["achternaam", "naam", "lastname"]);
  const klas = index(["klas", "class"]);
  const number = index(["leerlingnummer", "nummer"]);
  const email = index(["email", "e-mail"]);
  if (first < 0 || last < 0 || klas < 0) return [];
  return lines.slice(1).map((line) => {
    const cells = line.split(/[;,]/).map((cell) => cell.trim());
    return { first: cells[first] ?? "", last: cells[last] ?? "", className: cells[klas] ?? "", number: number >= 0 ? cells[number] ?? "" : "", email: email >= 0 ? (cells[email] ?? "").toLowerCase() : "" };
  }).filter((row) => row.first && row.last && row.className);
}

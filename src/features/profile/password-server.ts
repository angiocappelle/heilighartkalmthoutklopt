import type { Sql } from "@/lib/db";
import type { AccessPerson, MailLink, MailLog, SentMail } from "@/features/profile/types";
import { open, seal } from "@/lib/secret-box.server";

type Kind = AccessPerson["kind"];

function mailText(name: string, link: string, wiped: boolean): { subject: string; text: string; html: string } {
  const who = name || "daar";
  const reason = wiped
    ? "Een beheerder heeft je wachtwoord op Klopt gewist. Het oude wachtwoord werkt niet meer."
    : "Je vroeg een nieuw wachtwoord voor Klopt. Tot je hieronder een nieuw kiest, blijft het oude werken.";
  const subject = wiped ? "Kies een nieuw wachtwoord voor Klopt" : "Wachtwoord herstellen voor Klopt";
  const text = `Dag ${who}\n\n${reason}\n\nKies zelf een wachtwoord via deze knop:\n${link}\n\nDe knop werkt 48 uur en één keer. Daarna meld je aan met het nieuwe wachtwoord.\n\nInstituut Heilig Hart`;
  const safeName = who.replace(/[&<>"]/g, (char) => {
    if (char === "&") return "&" + "amp;";
    if (char === "<") return "&" + "lt;";
    if (char === ">") return "&" + "gt;";
    return "&" + "quot;";
  });
  const html = `<p>Dag ${safeName}</p><p>${reason}</p><p><a href="${link}" style="display:inline-block;background:#327E9E;color:#ffffff;padding:12px 18px;border-radius:12px;text-decoration:none;font-weight:600">Nieuw wachtwoord kiezen</a></p><p>De knop werkt 48 uur en één keer. Daarna meld je aan met het nieuwe wachtwoord.</p><p>Instituut Heilig Hart</p>`;
  return { subject, text, html };
}

function assertPassword(value: string) {
  if (value.length < 10 || value.length > 200 || !/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    throw new Error("Kies minstens 10 tekens, met een letter en een cijfer.");
  }
}

async function originOf(): Promise<string> {
  const { getRequest } = await import("@tanstack/react-start/server");
  const request = getRequest();
  if (!request) return "http://localhost:8080";
  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host") || "localhost:8080";
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto = forwarded || (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

async function hashOf(password: string): Promise<string> {
  const { hashPassword } = await import("better-auth/crypto");
  return hashPassword(password);
}

async function configOf(sql: Sql): Promise<{ host: string; port: number; user: string; pass: string; from: string }> {
  const rows = await sql<{ host: string; port: number | string; username: string; password: string; from_address: string }>`
    select host, port, username, password, from_address from mail_link where id = 'school'
  `;
  const row = rows[0];
  const host = row?.host?.trim() || process.env.SMTP_HOST?.trim() || "";
  const port = Number(row?.port || process.env.SMTP_PORT || 587);
  const user = row?.username?.trim() || process.env.SMTP_USER?.trim() || "";
  const pass = row?.password ? open(row.password) : (process.env.SMTP_PASS || "");
  const from = row?.from_address?.trim() || process.env.SMTP_FROM?.trim() || user || "noreply@klopt.school";
  return { host, port: Number.isFinite(port) && port > 0 ? port : 587, user, pass, from };
}

async function trySend(sql: Sql, to: string, copy: { subject: string; text: string; html: string }): Promise<{ status: "sent" | "queued"; detail: string }> {
  const mail = await configOf(sql);
  if (!mail.host) return { status: "queued", detail: "Nog geen mailserver." };
  try {
    const nodemailer = await import("nodemailer");
    const createTransport = nodemailer.createTransport
      ?? (nodemailer as { default?: { createTransport?: typeof nodemailer.createTransport } }).default?.createTransport;
    if (!createTransport) throw new Error("De mailserver is niet beschikbaar.");
    const transport = createTransport({
      host: mail.host,
      port: mail.port,
      secure: mail.port === 465,
      auth: mail.user ? { user: mail.user, pass: mail.pass } : undefined,
    });
    await transport.sendMail({ from: mail.from, to, subject: copy.subject, text: copy.text, html: copy.html });
    return { status: "sent", detail: "" };
  } catch (caught) {
    const raw = caught instanceof Error ? caught.message : "Versturen lukte niet.";
    const detail = (mail.pass ? raw.replaceAll(mail.pass, "••••") : raw).slice(0, 180);
    return { status: "queued", detail };
  }
}

async function issue(sql: Sql, email: string, name: string, wiped: boolean): Promise<SentMail> {
  const { createHash, randomBytes } = await import("node:crypto");
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await sql`update password_resets set used_at = now() where lower(email) = ${email} and used_at is null`;
  const id = crypto.randomUUID();
  const expires = new Date(Date.now() + 48 * 60 * 60 * 1000);
  await sql`
    insert into password_resets (id, email, token_hash, expires_at)
    values (${id}, ${email}, ${tokenHash}, ${expires})
  `;
  const link = `${await originOf()}/login?token=${encodeURIComponent(token)}`;
  const copy = mailText(name, link, wiped);
  const sent = await trySend(sql, email, copy);
  const storedBody = sent.status === "sent" ? copy.text.replace(link, "De knop zit in de mail.") : copy.text;
  const storedLink = sent.status === "sent" ? "" : link;
  await sql`
    insert into outbound_mail (id, reset_id, to_email, subject, body, link, status, detail)
    values (${crypto.randomUUID()}, ${id}, ${email}, ${copy.subject}, ${storedBody}, ${storedLink}, ${sent.status}, ${sent.detail})
  `;
  const note = sent.status === "sent"
    ? `De mail is verstuurd naar ${email}. De knop staat alleen in die mail.`
    : `De mail is niet vertrokken. De knop staat hier en is het wachtwoord. Geef hem alleen aan ${email}, en koppel de mailserver.`;
  return { to: email, subject: copy.subject, text: storedBody, link: storedLink, status: sent.status, note: sent.detail ? `${note} ${sent.detail}` : note };
}

async function ensureUser(sql: Sql, email: string, name: string): Promise<string> {
  const existing = await sql<{ id: string }>`select id from "user" where lower(email) = ${email} limit 1`;
  if (existing[0]) return existing[0].id;
  const id = crypto.randomUUID();
  await sql`
    insert into "user" ("id", "name", "email", "emailVerified", "createdAt", "updatedAt")
    values (${id}, ${name}, ${email}, true, now(), now())
  `;
  return id;
}

async function lockPassword(sql: Sql, userId: string) {
  const { randomBytes } = await import("node:crypto");
  const hash = await hashOf(randomBytes(48).toString("hex"));
  const existing = await sql<{ id: string }>`
    select id from "account" where "userId" = ${userId} and "providerId" = 'credential' limit 1
  `;
  if (existing[0]) {
    await sql`update "account" set password = ${hash}, "updatedAt" = now() where id = ${existing[0].id}`;
    return;
  }
  await sql`
    insert into "account" ("id", "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
    values (${crypto.randomUUID()}, ${userId}, 'credential', ${userId}, ${hash}, now(), now())
  `;
}

async function linkPeople(sql: Sql, userId: string, email: string) {
  await sql`
    update students set user_id = ${userId}
    where lower(email) = ${email} and (user_id is null or user_id = ${userId})
  `;
  await sql`
    update teachers set user_id = ${userId}
    where lower(email) = ${email} and (user_id is null or user_id = ${userId})
  `;
  await sql`
    update guardians set user_id = ${userId}
    where lower(email) = ${email} and (user_id is null or user_id = ${userId})
  `;
}

async function findPerson(sql: Sql, kind: Kind, id: string): Promise<{ name: string; email: string } | null> {
  if (kind === "student") {
    const rows = await sql<{ first_name: string; last_name: string; email: string }>`
      select first_name, last_name, email from students where id = ${id} limit 1
    `;
    const row = rows[0];
    return row ? { name: `${row.first_name} ${row.last_name}`.trim(), email: row.email.trim().toLowerCase() } : null;
  }
  if (kind === "teacher") {
    const rows = await sql<{ first_name: string; last_name: string; email: string }>`
      select first_name, last_name, email from teachers where id = ${id} limit 1
    `;
    const row = rows[0];
    return row ? { name: `${row.first_name} ${row.last_name}`.trim(), email: row.email.trim().toLowerCase() } : null;
  }
  const rows = await sql<{ name: string; email: string }>`select name, email from guardians where id = ${id} limit 1`;
  const row = rows[0];
  return row ? { name: row.name.trim(), email: row.email.trim().toLowerCase() } : null;
}

export async function wipeAndMail(sql: Sql, actorId: string, kind: Kind, id: string): Promise<SentMail> {
  const person = await findPerson(sql, kind, id);
  if (!person) throw new Error("Die persoon staat niet meer in de administratie.");
  if (!person.email.includes("@")) throw new Error("Er is geen e-mailadres. Vul dat eerst in bij de administratie.");
  const userId = await ensureUser(sql, person.email, person.name);
  if (userId === actorId) throw new Error("Je eigen wachtwoord wijzig je in je profiel. Wissen is voor iemand anders.");
  await lockPassword(sql, userId);
  await sql`delete from "session" where "userId" = ${userId}`;
  await linkPeople(sql, userId, person.email);
  const sent = await issue(sql, person.email, person.name, true);
  const { recordAudit } = await import("@/features/audit/log");
  await recordAudit(sql, {
    actorId,
    area: "wachtwoord",
    action: "gewist",
    target: person.name,
    detail: sent.status === "sent" ? `mail naar ${person.email}` : `knop getoond, mail niet vertrokken naar ${person.email}`,
  });
  return sent;
}

export async function requestByEmail(sql: Sql, email: string): Promise<void> {
  const users = await sql<{ id: string; name: string }>`select id, name from "user" where lower(email) = ${email} limit 1`;
  const user = users[0];
  if (!user) return;
  await issue(sql, email, user.name, false);
}

export async function resetWithToken(sql: Sql, token: string, password: string): Promise<{ email: string }> {
  assertPassword(password);
  if (token.length < 20 || token.length > 200) throw new Error("Deze knop is ongeldig.");
  const { createHash } = await import("node:crypto");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const rows = await sql<{ id: string; email: string }>`
    select id, email from password_resets
    where token_hash = ${tokenHash} and used_at is null and expires_at > now()
    limit 1
  `;
  const row = rows[0];
  if (!row) throw new Error("Deze knop is verlopen of al gebruikt. Vraag de school om een nieuwe mail.");
  const users = await sql<{ id: string }>`select id from "user" where lower(email) = ${row.email.toLowerCase()} limit 1`;
  const user = users[0];
  if (!user) throw new Error("Dit account bestaat niet meer.");
  const hash = await hashOf(password);
  const accounts = await sql<{ id: string }>`
    select id from "account" where "userId" = ${user.id} and "providerId" = 'credential' limit 1
  `;
  if (accounts[0]) {
    await sql`update "account" set password = ${hash}, "updatedAt" = now() where id = ${accounts[0].id}`;
  } else {
    await sql`
      insert into "account" ("id", "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
      values (${crypto.randomUUID()}, ${user.id}, 'credential', ${user.id}, ${hash}, now(), now())
    `;
  }
  await sql`update password_resets set used_at = now() where id = ${row.id}`;
  await sql`delete from "session" where "userId" = ${user.id}`;
  return { email: row.email };
}

export async function listPeople(sql: Sql): Promise<AccessPerson[]> {
  const students = await sql<{ id: string; name: string; email: string; detail: string }>`
    select s.id, trim(s.first_name || ' ' || s.last_name) as name, lower(s.email) as email,
      trim(coalesce(c.name, 'geen klas') || case when s.student_number <> '' then ' · ' || s.student_number else '' end) as detail
    from students s
    left join school_classes c on c.id = s.class_id
    where s.email <> ''
  `;
  const teachers = await sql<{ id: string; name: string; email: string; code: string }>`
    select id, trim(first_name || ' ' || last_name) as name, lower(email) as email, code
    from teachers where email <> ''
  `;
  const parents = await sql<{ id: string; name: string; email: string; child: string }>`
    select g.id, g.name, lower(g.email) as email, trim(s.first_name || ' ' || s.last_name) as child
    from guardians g
    join students s on s.id = g.student_id
    where g.email <> ''
  `;
  const people: AccessPerson[] = [
    ...students.map((row) => ({ kind: "student" as const, id: row.id, name: row.name, email: row.email, detail: `Leerling · ${row.detail}` })),
    ...teachers.map((row) => ({ kind: "teacher" as const, id: row.id, name: row.name, email: row.email, detail: `Leerkracht${row.code ? ` · ${row.code}` : ""}` })),
    ...parents.map((row) => ({ kind: "parent" as const, id: row.id, name: row.name, email: row.email, detail: `Ouder van ${row.child}` })),
  ];
  people.sort((a, b) => a.name.localeCompare(b.name, "nl"));
  return people.slice(0, 1000);
}

export async function listMails(sql: Sql): Promise<MailLog[]> {
  const rows = await sql<{ id: string; to_email: string; subject: string; body: string; link: string; status: string; detail: string; created_at: string | Date; fresh: boolean }>`
    select m.id, m.to_email, m.subject, m.body, m.link, m.status, m.detail, m.created_at,
      (r.used_at is null and r.expires_at > now()) as fresh
    from outbound_mail m
    join password_resets r on r.id = m.reset_id
    order by m.created_at desc
    limit 8
  `;
  return rows.map((row) => ({
    id: row.id,
    to: row.to_email,
    subject: row.subject,
    text: row.body,
    link: row.fresh && row.status !== "sent" ? row.link : "",
    status: row.status === "sent" ? "sent" : "queued",
    note: row.detail,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    fresh: Boolean(row.fresh),
  }));
}

export async function readMailLink(sql: Sql): Promise<MailLink> {
  const rows = await sql<{ host: string; port: number | string; username: string; password: string; from_address: string }>`
    select host, port, username, password, from_address from mail_link where id = 'school'
  `;
  const row = rows[0];
  return {
    host: row?.host ?? "",
    port: Number(row?.port || 587),
    username: row?.username ?? "",
    from: row?.from_address ?? "",
    hasPassword: Boolean(row?.password),
  };
}

export async function writeMailLink(sql: Sql, input: { host: string; port: number; username: string; password: string; from: string }) {
  const current = await sql<{ password: string }>`select password from mail_link where id = 'school'`;
  const kept = current[0]?.password && current[0].password.startsWith("enc1:") ? current[0].password : seal(open(current[0]?.password || ""));
  const password = input.password ? seal(input.password) : kept;
  await sql`
    insert into mail_link (id, host, port, username, password, from_address)
    values ('school', ${input.host}, ${input.port}, ${input.username}, ${password}, ${input.from})
    on conflict (id) do update set
      host = excluded.host,
      port = excluded.port,
      username = excluded.username,
      password = excluded.password,
      from_address = excluded.from_address
  `;
}

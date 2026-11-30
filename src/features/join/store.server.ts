import type { Sql } from "@/lib/db";
import { sendSchoolMail } from "@/features/profile/password-server";
import { passwordProblem } from "@/features/profile/password-rules";
import { readTicket } from "@/features/join/ticket.server";

export type JoinRow = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  kind: "leerling" | "leerkracht";
  classHint: string;
  createdAt: string;
};

function kindOf(value: string): "leerling" | "leerkracht" | null {
  return value === "leerling" || value === "leerkracht" ? value : null;
}

export async function passwordDue(sql: Sql, userId: string): Promise<boolean> {
  const accounts = await sql<{ password: string | null }>`
    select password from "account" where "userId" = ${userId} and "providerId" = 'credential' and password is not null limit 1
  `;
  return !accounts[0]?.password;
}

export async function ticketView(sql: Sql, ticket: string): Promise<{ email: string; name: string; pending: boolean } | { waiting: true } | null> {
  if (ticket === "wacht") {
    return { waiting: true };
  }
  const claim = readTicket(ticket);
  if (!claim) return null;
  const pending = await sql<{ id: string }>`
    select id from join_requests where lower(email) = ${claim.email} and status = 'pending' limit 1
  `;
  return { email: claim.email, name: claim.name, pending: Boolean(pending[0]) };
}

export async function submitJoin(sql: Sql, input: { ticket: string; firstName: string; lastName: string; kind: string; classHint: string }): Promise<void> {
  const claim = readTicket(input.ticket);
  if (!claim) throw new Error("Deze Outlook-aanmelding is verlopen. Meld opnieuw aan via Outlook.");
  const kind = kindOf(input.kind);
  if (!kind) throw new Error("Kies leerling of leerkracht.");
  const firstName = input.firstName.trim().slice(0, 60);
  const lastName = input.lastName.trim().slice(0, 60);
  if (firstName.length < 1 || lastName.length < 1) throw new Error("Vul je voornaam en achternaam in.");
  const classHint = kind === "leerling" ? input.classHint.trim().slice(0, 40) : "";
  if (kind === "leerling" && classHint.length < 1) throw new Error("Vul je klas in, bijvoorbeeld 3MT.");
  const known = await sql<{ ok: number }>`
    select 1 as ok from students where lower(email) = ${claim.email}
    union all select 1 from teachers where lower(email) = ${claim.email}
    union all select 1 from guardians where lower(email) = ${claim.email}
    limit 1
  `;
  if (known[0]) throw new Error("Dit adres staat al in de school. Meld aan via Outlook of met je wachtwoord.");
  const existing = await sql<{ id: string }>`select id from join_requests where lower(email) = ${claim.email} and status = 'pending' limit 1`;
  if (existing[0]) {
    await sql`
      update join_requests
      set first_name = ${firstName}, last_name = ${lastName}, kind = ${kind}, class_hint = ${classHint}, outlook_name = ${claim.name}, oid = ${claim.oid}
      where id = ${existing[0].id}
    `;
    return;
  }
  await sql`
    insert into join_requests (id, email, outlook_name, first_name, last_name, kind, class_hint, oid, status)
    values (${crypto.randomUUID()}, ${claim.email}, ${claim.name}, ${firstName}, ${lastName}, ${kind}, ${classHint}, ${claim.oid}, 'pending')
  `;
}

export async function listPending(sql: Sql): Promise<{ requests: JoinRow[]; classes: { id: string; name: string }[] }> {
  const requests = await sql<{ id: string; email: string; first_name: string; last_name: string; kind: string; class_hint: string; created_at: string | Date }>`
    select id, email, first_name, last_name, kind, class_hint, created_at
    from join_requests where status = 'pending' order by created_at
  `;
  const classes = await sql<{ id: string; name: string }>`select id, name from school_classes where closed_on = '' order by name`;
  return {
    requests: requests.map((row) => ({
      id: row.id,
      email: row.email,
      firstName: row.first_name,
      lastName: row.last_name,
      kind: row.kind === "leerkracht" ? "leerkracht" : "leerling",
      classHint: row.class_hint,
      createdAt: new Date(row.created_at).toISOString(),
    })),
    classes,
  };
}

async function ensureUser(sql: Sql, email: string, name: string): Promise<string> {
  const existing = await sql<{ id: string }>`select id from "user" where lower(email) = ${email} limit 1`;
  if (existing[0]) {
    await sql`update "user" set "emailVerified" = true where id = ${existing[0].id}`;
    return existing[0].id;
  }
  const id = crypto.randomUUID();
  await sql`
    insert into "user" ("id", "name", "email", "emailVerified", "createdAt", "updatedAt")
    values (${id}, ${name}, ${email}, true, now(), now())
  `;
  return id;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"]/g, (char) => {
    if (char === "&") return "&" + "amp;";
    if (char === "<") return "&" + "lt;";
    if (char === ">") return "&" + "gt;";
    return "&" + "quot;";
  });
}

function welcome(input: { name: string; email: string; kind: string; className: string }): { subject: string; text: string; html: string } {
  const who = input.name || "daar";
  const place = input.kind === "leerling" && input.className ? ` Je zit in ${input.className}.` : "";
  const text = `Dag ${who}\n\nWelkom bij Klopt.${place}\n\nMeld aan via Outlook, of met je e-mail en een eigen wachtwoord.\n\n${input.email}\n\nInstituut Heilig Hart`;
  const safe = escapeHtml(who);
  const html = `<p>Dag ${safe}</p><p>Welkom bij Klopt.${place ? escapeHtml(place.trim()) : ""}</p><p>Meld aan via Outlook, of met je e-mail en een eigen wachtwoord.</p><p>${escapeHtml(input.email)}</p><p>Instituut Heilig Hart</p>`;
  return { subject: "Welkom bij Klopt", text, html };
}

export async function approveJoin(sql: Sql, actorId: string, id: string, classId: string): Promise<void> {
  const rows = await sql<{ id: string; email: string; first_name: string; last_name: string; kind: string; oid: string }>`
    select id, email, first_name, last_name, kind, oid from join_requests where id = ${id} and status = 'pending' limit 1
  `;
  const row = rows[0];
  if (!row) throw new Error("Die aanvraag is al behandeld.");
  const kind = kindOf(row.kind);
  if (!kind) throw new Error("Die aanvraag is onvolledig.");
  const name = `${row.first_name} ${row.last_name}`.trim();
  let className = "";
  if (kind === "leerling") {
    const classes = await sql<{ id: string; name: string }>`select id, name from school_classes where id = ${classId} and closed_on = '' limit 1`;
    if (!classes[0]) throw new Error("Kies de klas.");
    className = classes[0].name;
    const existing = await sql<{ id: string }>`select id from students where lower(email) = ${row.email} limit 1`;
    if (existing[0]) {
      await sql`update students set first_name = ${row.first_name}, last_name = ${row.last_name}, class_id = ${classes[0].id} where id = ${existing[0].id}`;
    } else {
      await sql`
        insert into students (id, first_name, last_name, student_number, class_id, email)
        values (${crypto.randomUUID()}, ${row.first_name}, ${row.last_name}, '', ${classes[0].id}, ${row.email})
      `;
    }
  } else {
    const existing = await sql<{ id: string }>`select id from teachers where lower(email) = ${row.email} limit 1`;
    if (!existing[0]) {
      await sql`
        insert into teachers (id, first_name, last_name, email, code)
        values (${crypto.randomUUID()}, ${row.first_name}, ${row.last_name}, ${row.email}, '')
      `;
    }
  }
  const userId = await ensureUser(sql, row.email, name);
  if (kind === "leerling") {
    await sql`update students set user_id = ${userId} where lower(email) = ${row.email} and (user_id is null or user_id = ${userId})`;
  } else {
    await sql`update teachers set user_id = ${userId} where lower(email) = ${row.email} and (user_id is null or user_id = ${userId})`;
  }
  if (row.oid) {
    const linked = await sql<{ id: string }>`select id from "account" where "userId" = ${userId} and "providerId" = 'microsoft' limit 1`;
    if (!linked[0]) {
      await sql`
        insert into "account" ("id", "accountId", "providerId", "userId", "createdAt", "updatedAt")
        values (${crypto.randomUUID()}, ${row.oid}, 'microsoft', ${userId}, now(), now())
      `;
    }
  }
  await sendSchoolMail(sql, row.email, welcome({ name, email: row.email, kind, className }));
  await sql`update join_requests set status = 'approved', decided_at = now(), decided_by = ${actorId} where id = ${row.id}`;
  const { recordAudit } = await import("@/features/audit/log");
  await recordAudit(sql, {
    actorId,
    area: "aanmelden",
    action: "toegelaten",
    target: name,
    detail: kind === "leerling" ? `leerling ${className}` : "leerkracht",
  });
}

export async function refuseJoin(sql: Sql, actorId: string, id: string): Promise<void> {
  const rows = await sql<{ id: string; first_name: string; last_name: string }>`
    select id, first_name, last_name from join_requests where id = ${id} and status = 'pending' limit 1
  `;
  if (!rows[0]) throw new Error("Die aanvraag is al behandeld.");
  await sql`update join_requests set status = 'refused', decided_at = now(), decided_by = ${actorId} where id = ${id}`;
  const { recordAudit } = await import("@/features/audit/log");
  await recordAudit(sql, {
    actorId,
    area: "aanmelden",
    action: "geweigerd",
    target: `${rows[0].first_name} ${rows[0].last_name}`.trim(),
    detail: "",
  });
}

export async function setOwnPassword(sql: Sql, userId: string, password: string): Promise<void> {
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);
  const due = await passwordDue(sql, userId);
  if (!due) return;
  const { hashPassword } = await import("better-auth/crypto");
  const hash = await hashPassword(password);
  const accounts = await sql<{ id: string }>`select id from "account" where "userId" = ${userId} and "providerId" = 'credential' limit 1`;
  if (accounts[0]) {
    await sql`update "account" set password = ${hash}, "updatedAt" = now() where id = ${accounts[0].id}`;
  } else {
    await sql`
      insert into "account" ("id", "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
      values (${crypto.randomUUID()}, ${userId}, 'credential', ${userId}, ${hash}, now(), now())
    `;
  }
}

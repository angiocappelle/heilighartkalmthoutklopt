import { assertStaffMfa } from "@/features/mfa/api";
import { isBlank, sanitizeBody, type CalcBody } from "@/features/calculator/model";
import type { Sql } from "@/lib/db";
import { ensureExamSchema, findLock } from "@/features/exam/guard.server";
import {
  applyPreset,
  cleanDuration,
  cleanPreset,
  cleanTitle,
  liveStatus,
  lockHolds,
  makeCode,
  mayEnd,
  mayJoin,
  mayStart,
  normalizeCode,
  overlapMessage,
  statusLabel,
  validCode,
  type ExamPreset,
  type LiveStatus,
} from "@/features/exam/policy";

export type RosterPerson = { name: string; account: boolean; busy: string | null };
export type DeskPerson = { name: string; status: LiveStatus; label: string };
export type ExamDesk = {
  id: string;
  code: string;
  title: string;
  className: string;
  preset: ExamPreset;
  plannedEnd: string;
  serverNow: string;
  mine: boolean;
  people: DeskPerson[];
};

type Actor = { admin: boolean; teacherId: string | null };

type Pupil = { id: string; first_name: string; last_name: string; user_id: string | null; student_number: string };

const saveGate = () => {
  const slot = globalThis as typeof globalThis & { __examSaveAt__?: Map<string, number> };
  slot.__examSaveAt__ ??= new Map();
  return slot.__examSaveAt__;
};

function when(value: string | Date | null | undefined): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" && value) {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? new Date(parsed).toISOString() : value;
  }
  return "";
}

function seen(value: string | Date | null | undefined): number | null {
  if (!value) return null;
  const parsed = value instanceof Date ? value.getTime() : Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : null;
}

async function sqlOf(): Promise<Sql> {
  await ensureExamSchema();
  const { getSql } = await import("@/lib/db");
  return getSql();
}

async function actorOf(sql: Sql, userId: string): Promise<Actor> {
  const [admin, teacher] = await Promise.all([
    sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`,
    sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`,
  ]);
  return { admin: Boolean(admin[0]), teacherId: teacher[0]?.id ?? null };
}

async function teaches(sql: Sql, teacherId: string, classId: string): Promise<boolean> {
  const rows = await sql<{ id: string }>`
    select c.id
    from school_classes c
    where c.id = ${classId} and c.closed_on = ''
      and (
        exists (
          select 1 from teacher_subject_classes tsc
          join teacher_subjects ts on ts.id = tsc.teacher_subject_id
          where tsc.class_id = c.id and ts.teacher_id = ${teacherId}
        )
        or exists (
          select 1 from class_tutors ct
          where ct.class_id = c.id and ct.teacher_id = ${teacherId}
        )
      )
    limit 1
  `;
  return Boolean(rows[0]);
}

async function classesFor(sql: Sql, actor: Actor): Promise<{ id: string; name: string }[]> {
  if (actor.admin) {
    const rows = await sql<{ id: string; name: string }>`select id, name from school_classes where closed_on = '' order by name`;
    return rows.sort((a, b) => a.name.localeCompare(b.name, "nl", { numeric: true }));
  }
  if (!actor.teacherId) return [];
  const rows = await sql<{ id: string; name: string }>`
    select distinct c.id, c.name
    from school_classes c
    where c.closed_on = ''
      and (
        exists (
          select 1 from teacher_subject_classes tsc
          join teacher_subjects ts on ts.id = tsc.teacher_subject_id
          where tsc.class_id = c.id and ts.teacher_id = ${actor.teacherId}
        )
        or exists (
          select 1 from class_tutors ct
          where ct.class_id = c.id and ct.teacher_id = ${actor.teacherId}
        )
      )
  `;
  return rows.sort((a, b) => a.name.localeCompare(b.name, "nl", { numeric: true }));
}

async function pupils(sql: Sql, classId: string): Promise<Pupil[]> {
  return sql<Pupil>`
    select id, first_name, last_name, user_id, student_number
    from students
    where class_id = ${classId} and left_on = ''
    order by last_name, first_name
  `;
}

async function staffIds(sql: Sql, userIds: string[]): Promise<Set<string>> {
  if (userIds.length === 0) return new Set();
  const [admins, teachers] = await Promise.all([
    sql<{ user_id: string }>`select user_id from staff_roles where user_id = any(${userIds})`,
    sql<{ user_id: string }>`select user_id from teachers where user_id = any(${userIds})`,
  ]);
  return new Set([...admins, ...teachers].map((row) => row.user_id).filter(Boolean));
}

function personName(row: Pupil): string {
  return `${row.first_name} ${row.last_name}`.trim().slice(0, 80);
}

async function note(sql: Sql, input: { sessionId: string; actorId: string; action: string; detail?: string }) {
  await sql`
    insert into exam_events (id, session_id, actor_id, action, detail)
    values (${crypto.randomUUID()}, ${input.sessionId}, ${input.actorId}, ${input.action.slice(0, 40)}, ${(input.detail ?? "").slice(0, 180)})
  `;
  await sql`delete from exam_events where at < now() - interval '90 days'`;
}

async function readDesk(sql: Sql, sessionId: string, viewerId: string, admin: boolean): Promise<ExamDesk | null> {
  const sessions = await sql<{
    id: string;
    teacher_user_id: string;
    class_name: string;
    title: string;
    code: string;
    preset: string;
    planned_end: string | Date;
    status: string;
  }>`
    select id, teacher_user_id, class_name, title, code, preset, planned_end, status
    from exam_sessions where id = ${sessionId} limit 1
  `;
  const session = sessions[0];
  if (!session || session.status !== "active") return null;
  if (session.teacher_user_id !== viewerId && !admin) return null;
  const people = await sql<{ display_name: string; state: string; last_seen: string | Date | null }>`
    select display_name, state, last_seen from exam_participants where session_id = ${sessionId} order by display_name
  `;
  const now = Date.now();
  return {
    id: session.id,
    code: session.code,
    title: session.title,
    className: session.class_name,
    preset: session.preset === "grafisch" ? "grafisch" : "wetenschappelijk",
    plannedEnd: when(session.planned_end),
    serverNow: new Date().toISOString(),
    mine: session.teacher_user_id === viewerId,
    people: people.map((row) => {
      const status = liveStatus({ done: row.state === "done", lastSeen: seen(row.last_seen), now });
      return { name: row.display_name, status, label: statusLabel(status) };
    }),
  };
}

export async function examHome(userId: string) {
  const sql = await sqlOf();
  const actor = await actorOf(sql, userId);
  const canTeach = actor.admin || Boolean(actor.teacherId);
  if (!canTeach) return { canTeach: false, classes: [] as { id: string; name: string }[], active: null as ExamDesk | null, recovery: [] as { id: string; title: string; className: string; owner: string; code: string }[] };
  const classes = await classesFor(sql, actor);
  const mine = await sql<{ id: string }>`
    select id from exam_sessions where teacher_user_id = ${userId} and status = 'active' order by started_at desc limit 1
  `;
  const active = mine[0] ? await readDesk(sql, mine[0].id, userId, actor.admin) : null;
  const recovery = actor.admin
    ? await sql<{ id: string; title: string; class_name: string; code: string; owner: string }>`
        select s.id, s.title, s.class_name, s.code, coalesce(u.name, 'Leerkracht') as owner
        from exam_sessions s
        left join "user" u on u.id = s.teacher_user_id
        where s.status = 'active' and s.teacher_user_id <> ${userId}
        order by s.started_at
      `
    : [];
  return {
    canTeach: true,
    classes,
    active,
    recovery: recovery.map((row) => ({ id: row.id, title: row.title, className: row.class_name, owner: row.owner, code: row.code })),
  };
}

export async function previewRoster(userId: string, classId: string): Promise<{ className: string; people: RosterPerson[] }> {
  const sql = await sqlOf();
  const actor = await actorOf(sql, userId);
  const allowed = actor.admin || (actor.teacherId ? await teaches(sql, actor.teacherId, classId) : false);
  if (!mayStart({ isAdmin: actor.admin, teachesClass: allowed })) throw new Error("Je mag voor deze klas geen toets starten.");
  const classes = await sql<{ name: string }>`select name from school_classes where id = ${classId} and closed_on = '' limit 1`;
  if (!classes[0]) throw new Error("Die klas bestaat niet.");
  const rows = await pupils(sql, classId);
  const ids = rows.map((row) => row.user_id).filter((id): id is string => Boolean(id));
  const skip = await staffIds(sql, ids);
  const busy = ids.length
    ? await sql<{ user_id: string; title: string }>`
        select p.user_id, s.title
        from exam_participants p
        join exam_sessions s on s.id = p.session_id
        where s.status = 'active' and p.user_id = any(${ids})
      `
    : [];
  const busyMap = new Map(busy.map((row) => [row.user_id, row.title]));
  return {
    className: classes[0].name,
    people: rows.map((row) => {
      const account = Boolean(row.user_id) && !skip.has(row.user_id ?? "");
      return { name: personName(row), account, busy: row.user_id ? busyMap.get(row.user_id) ?? null : null };
    }),
  };
}

export async function startSession(userId: string, input: { title: string; classId: string; durationMin: number; preset: ExamPreset; ack: boolean }) {
  if (input.ack !== true) throw new Error("Bevestig eerst de checklist. Jamf en Klopt zijn twee aparte stappen.");
  const title = cleanTitle(input.title);
  const durationMin = cleanDuration(input.durationMin);
  const preset = cleanPreset(input.preset);
  const classId = typeof input.classId === "string" ? input.classId.trim() : "";
  if (classId.length < 4 || classId.length > 80) throw new Error("Kies een klas.");
  const sql = await sqlOf();
  await assertStaffMfa(sql, userId);
  const actor = await actorOf(sql, userId);
  const teachesClass = actor.teacherId ? await teaches(sql, actor.teacherId, classId) : false;
  if (!mayStart({ isAdmin: actor.admin, teachesClass })) throw new Error("Je mag voor deze klas geen toets starten.");
  const existing = await sql<{ id: string }>`select id from exam_sessions where teacher_user_id = ${userId} and status = 'active' limit 1`;
  if (existing[0]) throw new Error("Je hebt al een toets lopen. Beëindig die eerst.");
  const classes = await sql<{ name: string }>`select name from school_classes where id = ${classId} and closed_on = '' limit 1`;
  if (!classes[0]) throw new Error("Die klas bestaat niet.");
  const rows = await pupils(sql, classId);
  const ids = rows.map((row) => row.user_id).filter((id): id is string => Boolean(id));
  const skip = await staffIds(sql, ids);
  const eligible = rows.filter((row) => row.user_id && !skip.has(row.user_id));
  if (eligible.length === 0) throw new Error("In deze klas heeft nog niemand een leerlingaccount. Zo kan niemand geblokkeerd worden.");
  const userIds = eligible.map((row) => row.user_id as string);
  const busy = await sql<{ user_id: string; display_name: string; title: string }>`
    select p.user_id, p.display_name, s.title
    from exam_participants p
    join exam_sessions s on s.id = p.session_id
    where s.status = 'active' and p.user_id = any(${userIds})
  `;
  if (busy.length > 0) throw new Error(overlapMessage(busy.map((row) => ({ name: row.display_name, title: row.title }))));

  const sessionId = crypto.randomUUID();
  const planned = new Date(Date.now() + durationMin * 60_000).toISOString();
  let code = "";
  for (let attempt = 0; attempt < 6; attempt += 1) {
    code = makeCode();
    const clash = await sql<{ id: string }>`select id from exam_sessions where code = ${code} and status = 'active' limit 1`;
    if (!clash[0]) break;
    code = "";
  }
  if (!validCode(code)) throw new Error("De deelnamecode lukte niet. Probeer opnieuw.");
  await sql`
    insert into exam_sessions (id, teacher_user_id, class_id, class_name, title, code, preset, duration_min, planned_end, status)
    values (${sessionId}, ${userId}, ${classId}, ${classes[0].name}, ${title}, ${code}, ${preset}, ${durationMin}, ${planned}, 'active')
  `;
  const claimed: Pupil[] = [];
  for (const pupil of eligible) {
    const pupilUser = pupil.user_id as string;
    await sql`
      delete from exam_locks
      where user_id = ${pupilUser}
        and session_id in (select id from exam_sessions where status <> 'active')
    `;
    const inserted = await sql<{ user_id: string }>`
      insert into exam_locks (user_id, session_id) values (${pupilUser}, ${sessionId})
      on conflict (user_id) do nothing
      returning user_id
    `;
    if (inserted[0]) claimed.push(pupil);
  }
  if (claimed.length !== eligible.length) {
    await sql`delete from exam_locks where session_id = ${sessionId}`;
    await sql`delete from exam_sessions where id = ${sessionId}`;
    throw new Error("Een leerling zit intussen in een andere toets. Kijk de lijst na en start opnieuw.");
  }
  for (const pupil of claimed) {
    await sql`
      insert into exam_participants (session_id, user_id, student_id, display_name, state)
      values (${sessionId}, ${pupil.user_id}, ${pupil.id}, ${personName(pupil)}, 'waiting')
    `;
  }
  await note(sql, { sessionId, actorId: userId, action: "start", detail: `${classes[0].name} · ${title} · ${claimed.length}` });
  const desk = await readDesk(sql, sessionId, userId, actor.admin);
  if (!desk) throw new Error("De toets is gestart maar het overzicht lukte niet.");
  return desk;
}

export async function endSession(userId: string, sessionId: string, clientSaysAdmin = false) {
  if (typeof sessionId !== "string" || sessionId.length < 8) throw new Error("De toets ontbreekt.");
  const sql = await sqlOf();
  const actor = await actorOf(sql, userId);
  const rows = await sql<{ id: string; teacher_user_id: string; status: string; title: string }>`
    select id, teacher_user_id, status, title from exam_sessions where id = ${sessionId} limit 1
  `;
  const session = rows[0];
  if (!session || session.status !== "active") throw new Error("Die toets loopt niet meer.");
  if (!mayEnd({ actorId: userId, ownerId: session.teacher_user_id, isAdmin: actor.admin, clientSaysAdmin })) {
    throw new Error("Alleen de leerkracht van deze toets of een beheerder kan ze beëindigen.");
  }
  await sql`
    update exam_sessions
    set status = 'ended', ended_at = now(), ended_by = ${userId}
    where id = ${sessionId} and status = 'active'
  `;
  await sql`delete from exam_locks where session_id = ${sessionId}`;
  const action = actor.admin && session.teacher_user_id !== userId ? "herstel" : "stop";
  await note(sql, { sessionId, actorId: userId, action, detail: session.title });
  return { ended: true as const };
}

export async function ownGate(userId: string) {
  const lock = await findLock(userId);
  if (!lock) return { locked: false as const };
  return {
    locked: true as const,
    code: lock.code,
    title: lock.title,
    preset: lock.preset,
    plannedEnd: lock.plannedEnd,
    className: lock.className,
    done: lock.state === "done",
    sessionId: lock.sessionId,
  };
}

export async function joinSession(userId: string, rawCode: string) {
  const code = normalizeCode(rawCode);
  const lock = await findLock(userId);
  const codeOk = validCode(code) && lock?.code === code;
  if (!mayJoin({ codeOk, onRoster: Boolean(lock), sessionActive: Boolean(lock) })) {
    throw new Error("Deze code hoort niet bij een toets van jou.");
  }
  if (!lock) throw new Error("Deze code hoort niet bij een toets van jou.");
  const sql = await sqlOf();
  const before = await sql<{ joined_at: string | Date | null }>`
    select joined_at from exam_participants where session_id = ${lock.sessionId} and user_id = ${userId} limit 1
  `;
  await sql`
    update exam_participants
    set last_seen = now(),
        joined_at = coalesce(joined_at, now()),
        state = case when state = 'done' then 'done' else 'connected' end
    where session_id = ${lock.sessionId} and user_id = ${userId}
  `;
  if (!before[0]?.joined_at) await note(sql, { sessionId: lock.sessionId, actorId: userId, action: "deelname" });
  return ownGate(userId);
}

export async function pulseSession(userId: string, sessionId: string) {
  const lock = await findLock(userId);
  if (!lock || lock.sessionId !== sessionId) return { active: false as const };
  const sql = await sqlOf();
  await sql`
    update exam_participants
    set last_seen = now(),
        joined_at = coalesce(joined_at, now()),
        state = case when state = 'done' then 'done' else 'connected' end
    where session_id = ${sessionId} and user_id = ${userId}
  `;
  const gate = await ownGate(userId);
  return { active: true as const, ...gate };
}

export async function finishSession(userId: string, sessionId: string) {
  const lock = await findLock(userId);
  if (!lock || lock.sessionId !== sessionId || !lockHolds("active", Date.now(), Date.parse(lock.plannedEnd))) {
    throw new Error("Deze toets loopt niet voor jou.");
  }
  const sql = await sqlOf();
  await sql`
    update exam_participants
    set state = 'done', finished_at = coalesce(finished_at, now()), last_seen = now()
    where session_id = ${sessionId} and user_id = ${userId}
  `;
  await note(sql, { sessionId, actorId: userId, action: "klaar" });
  return { done: true as const, locked: true as const };
}

type WorkRow = { revision: number; payload: string; updated_at: string | Date };

async function readWork(sql: Sql, sessionId: string, userId: string, preset: ExamPreset) {
  const rows = await sql<WorkRow>`
    select revision, payload, updated_at from exam_workspaces
    where session_id = ${sessionId} and user_id = ${userId}
  `;
  const row = rows[0];
  if (!row) return null;
  try {
    const parsed = sanitizeBody(JSON.parse(row.payload));
    if ("error" in parsed) return null;
    const updated = row.updated_at instanceof Date ? row.updated_at.getTime() : Date.parse(String(row.updated_at));
    return { revision: Number(row.revision) || 0, updatedAt: Number.isFinite(updated) ? updated : 0, body: applyPreset(parsed, preset) };
  } catch {
    return null;
  }
}

export async function loadWork(userId: string, sessionId: string) {
  const lock = await findLock(userId);
  if (!lock || lock.sessionId !== sessionId) return { ended: true as const, revision: 0, updatedAt: 0, body: null as CalcBody | null };
  const sql = await sqlOf();
  const row = await readWork(sql, sessionId, userId, lock.preset);
  return { ended: false as const, revision: row?.revision ?? 0, updatedAt: row?.updatedAt ?? 0, body: row?.body ?? null, preset: lock.preset };
}

export async function saveWork(userId: string, input: { sessionId: string; revision: number; body: unknown }) {
  const lock = await findLock(userId);
  if (!lock || lock.sessionId !== input.sessionId) return { ok: false as const, ended: true as const, conflict: false, throttled: false, revision: 0, updatedAt: 0, body: null as CalcBody | null };
  const clean = sanitizeBody(input.body);
  if ("error" in clean) throw new Error(clean.error);
  const body = applyPreset(clean, lock.preset);
  const sql = await sqlOf();
  const current = await readWork(sql, lock.sessionId, userId, lock.preset);
  const now = Date.now();
  const slot = `${userId}:${lock.sessionId}`;
  const last = saveGate().get(slot) ?? 0;
  if (now - last < 1500) {
    return { ok: true as const, ended: false as const, conflict: false, throttled: true, revision: current?.revision ?? input.revision, updatedAt: current?.updatedAt ?? 0, body: null as CalcBody | null };
  }
  if (current && input.revision !== current.revision) {
    return { ok: false as const, ended: false as const, conflict: true, throttled: false, revision: current.revision, updatedAt: current.updatedAt, body: current.body };
  }
  if (current && input.revision === 0 && isBlank(body) && !isBlank(current.body)) {
    return { ok: false as const, ended: false as const, conflict: true, throttled: false, revision: current.revision, updatedAt: current.updatedAt, body: current.body };
  }
  const next = (current?.revision ?? 0) + 1;
  await sql`
    insert into exam_workspaces (session_id, user_id, revision, payload, updated_at)
    values (${lock.sessionId}, ${userId}, ${next}, ${JSON.stringify(body)}, now())
    on conflict (session_id, user_id) do update
    set revision = excluded.revision, payload = excluded.payload, updated_at = now()
  `;
  saveGate().set(slot, now);
  return { ok: true as const, ended: false as const, conflict: false, throttled: false, revision: next, updatedAt: now, body: null as CalcBody | null };
}

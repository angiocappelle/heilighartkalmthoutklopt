import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { Sql } from "@/lib/db";
import { blockText, isLoadTestEmail, isLoadTestName, purgeTeachers } from "./purge.ts";

function asSql(pg: PGlite): Sql {
  const build = (query: PGlite["query"]): Sql => {
    const run = async <T>(text: string, params: unknown[] = []) => (await query<T>(text, params)).rows;
    const sql = (async <T>(strings: TemplateStringsArray, ...values: unknown[]) => {
      let text = strings[0] ?? "";
      for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1] ?? ""}`;
      return run<T>(text, values);
    }) as Sql;
    sql.query = run;
    sql.transaction = (fn) => pg.transaction(async (tx) => fn(build(tx.query.bind(tx))));
    return sql;
  };
  return build(pg.query.bind(pg));
}

async function schema(pg: PGlite) {
  await pg.exec(`
    create table "user" (
      id text primary key,
      name text not null,
      email text not null,
      "emailVerified" boolean not null,
      "createdAt" timestamptz not null default now(),
      "updatedAt" timestamptz not null default now()
    );
    create table "session" (
      id text primary key,
      "expiresAt" timestamptz not null,
      token text not null,
      "createdAt" timestamptz not null default now(),
      "updatedAt" timestamptz not null default now(),
      "userId" text not null references "user" (id) on delete cascade
    );
    create table "account" (
      id text primary key,
      "accountId" text not null,
      "providerId" text not null,
      "userId" text not null references "user" (id) on delete cascade,
      "createdAt" timestamptz not null default now(),
      "updatedAt" timestamptz not null default now()
    );
    create table teachers (
      id text primary key,
      first_name text not null,
      last_name text not null,
      email text not null default '',
      user_id text
    );
    create table school_classes (id text primary key, name text not null);
    create table students (id text primary key, first_name text not null, last_name text not null, user_id text);
    create table guardians (id text primary key, student_id text not null, user_id text);
    create table subjects (id text primary key, name text not null);
    create table schedule_slots (
      id text primary key,
      class_id text not null references school_classes (id),
      teacher_id text references teachers (id) on delete restrict,
      subject_label text not null,
      day_of_week smallint not null,
      period smallint not null
    );
    create table class_tutors (
      class_id text not null,
      slot smallint not null,
      teacher_id text not null references teachers (id) on delete restrict,
      primary key (class_id, slot)
    );
    create table contact_teachers (evening_id text, teacher_id text, primary key (evening_id, teacher_id));
    create table contact_bookings (id text primary key, teacher_id text);
    create table contact_blocks (id text primary key, teacher_id text);
    create table contact_pause_requests (id text primary key, teacher_id text);
    create table messages (
      id text primary key,
      sender_user_id text not null,
      sender_name text not null default '',
      sender_kind text not null default 'account',
      sender_person_id text not null default ''
    );
    create table message_recipients (
      message_id text not null references messages (id) on delete cascade,
      field text not null,
      kind text not null,
      person_id text not null,
      person_name text not null,
      primary key (message_id, field, kind, person_id)
    );
    create table message_files (
      id text primary key,
      message_id text not null references messages (id) on delete cascade
    );
    create table mailbox (
      user_id text not null,
      message_id text not null references messages (id) on delete cascade,
      folder text not null,
      owner_kind text not null default 'account',
      owner_id text not null default '',
      primary key (user_id, message_id, folder)
    );
    create table planner_items (
      id text primary key,
      class_id text,
      title text not null,
      created_by text not null,
      kind text not null,
      audience text not null default 'class',
      owner_user_id text not null default '',
      teacher_id text
    );
    create table attendance_rolls (id text primary key, teacher_id text, class_id text);
    create table assessments (
      id text primary key,
      title text not null,
      teacher_id text references teachers (id) on delete set null,
      class_id text not null
    );
    create table course_posts (id text primary key, owner_teacher_id text not null default '');
    create table course_folders (id text primary key, owner_teacher_id text not null default '');
    create table course_tasks (id text primary key, owner_teacher_id text not null default '');
    create table course_quizzes (id text primary key, owner_teacher_id text not null default '');
    create table course_links (id text primary key, owner_teacher_id text not null default '');
    create table mfa_secrets (user_id text primary key);
    create table mfa_recovery (id text primary key, user_id text not null);
    create table mfa_sessions (user_id text not null, session_id text not null, primary key (user_id, session_id));
    create table user_settings (user_id text primary key);
    create table staff_roles (user_id text primary key, role text not null);
    create table calc_workspaces (user_id text primary key, payload text not null default '');
    create table password_resets (id text primary key, email text not null);
  `);
}

describe("leerkracht wissen", () => {
  it("herkent alleen de load-testnaam én het testadres", () => {
    assert.equal(isLoadTestName("TEST-Load", "42"), true);
    assert.equal(isLoadTestName("Jan", "TEST-Load 3"), true);
    assert.equal(isLoadTestName("Jan", "Peeters"), false);
    assert.equal(isLoadTestEmail("ictwatch+klopttest12@mail.grokbot.com"), true);
    assert.equal(isLoadTestEmail("jan@school.be"), false);
  });

  it("weigert als iemand nog op het rooster staat, en laat de klas staan", async () => {
    const pg = new PGlite();
    await schema(pg);
    const sql = asSql(pg);
    await pg.exec(`
      insert into school_classes (id, name) values ('class-1', '1A');
      insert into teachers (id, first_name, last_name, email) values ('teacher-1', 'TEST-Load', '1', 'ictwatch+klopttest1@mail.grokbot.com');
      insert into schedule_slots (id, class_id, teacher_id, subject_label, day_of_week, period)
      values ('slot-1', 'class-1', 'teacher-1', 'Wiskunde', 1, 1);
    `);
    await assert.rejects(() => purgeTeachers(sql, ["teacher-1"]), /rooster/);
    const left = await pg.query<{ teacher_id: string }>("select teacher_id from schedule_slots");
    assert.equal(left.rows[0]?.teacher_id, "teacher-1");
    const classes = await pg.query("select id from school_classes");
    assert.equal(classes.rows.length, 1);
  });

  it("wist account, bericht, bijlage en to do, en houdt het puntenboek", async () => {
    const pg = new PGlite();
    await schema(pg);
    const sql = asSql(pg);
    await pg.exec(`
      insert into "user" (id, name, email, "emailVerified") values ('user-1', 'TEST-Load 2', 'ictwatch+klopttest2@mail.grokbot.com', false);
      insert into "session" (id, "expiresAt", token, "updatedAt", "userId") values ('sess-1', now(), 'tok', now(), 'user-1');
      insert into "account" (id, "accountId", "providerId", "updatedAt", "userId") values ('acc-1', 'acc', 'credential', now(), 'user-1');
      insert into teachers (id, first_name, last_name, email, user_id) values ('teacher-2', 'TEST-Load', '2', 'ictwatch+klopttest2@mail.grokbot.com', 'user-1');
      insert into school_classes (id, name) values ('class-1', '1A');
      insert into messages (id, sender_user_id, sender_kind, sender_person_id) values ('mail-1', 'user-1', 'teacher', 'teacher-2');
      insert into message_files (id, message_id) values ('file-1', 'mail-1');
      insert into mailbox (user_id, message_id, folder, owner_kind, owner_id) values ('user-1', 'mail-1', 'inbox', 'teacher', 'teacher-2');
      insert into planner_items (id, title, created_by, kind, audience, owner_user_id, teacher_id)
      values ('todo-1', 'Nakijken', 'user-1', 'personal', 'personal', 'user-1', 'teacher-2');
      insert into planner_items (id, class_id, title, created_by, kind, audience, teacher_id)
      values ('les-1', 'class-1', 'Breuken', 'user-1', 'lesson', 'class', 'teacher-2');
      insert into assessments (id, title, teacher_id, class_id) values ('toets-1', 'Toets', 'teacher-2', 'class-1');
      insert into course_posts (id, owner_teacher_id) values ('post-1', 'teacher-2');
      insert into attendance_rolls (id, teacher_id, class_id) values ('roll-1', 'teacher-2', 'class-1');
      insert into mfa_secrets (user_id) values ('user-1');
      insert into user_settings (user_id) values ('user-1');
    `);
    const result = await purgeTeachers(sql, ["teacher-2"]);
    assert.deepEqual(result, { teachers: 1, users: 1 });
    assert.equal((await pg.query("select id from teachers")).rows.length, 0);
    assert.equal((await pg.query(`select id from "user"`)).rows.length, 0);
    assert.equal((await pg.query(`select id from "session"`)).rows.length, 0);
    assert.equal((await pg.query("select id from messages")).rows.length, 0);
    assert.equal((await pg.query("select id from message_files")).rows.length, 0);
    assert.equal((await pg.query("select id from planner_items where kind = 'personal'")).rows.length, 0);
    assert.equal((await pg.query("select id from planner_items where kind = 'lesson'")).rows.length, 1);
    const score = await pg.query<{ teacher_id: string | null }>("select teacher_id from assessments");
    assert.equal(score.rows[0]?.teacher_id, null);
    assert.equal((await pg.query("select id from school_classes")).rows.length, 1);
    const post = await pg.query<{ owner_teacher_id: string }>("select owner_teacher_id from course_posts");
    assert.equal(post.rows[0]?.owner_teacher_id, "");
    const roll = await pg.query<{ teacher_id: string | null }>("select teacher_id from attendance_rolls");
    assert.equal(roll.rows[0]?.teacher_id, null);
  });

  it("maakt de tekst voor een geblokkeerde leerkracht", () => {
    const text = blockText([{ first_name: "Jan", last_name: "Peeters", why: "een rooster" }]);
    assert.match(text ?? "", /Jan Peeters/);
    assert.match(text ?? "", /Niets is gewist|Niet gewist/);
  });
});

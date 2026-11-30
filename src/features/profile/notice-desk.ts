import { createServerFn } from "@tanstack/react-start";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { authMiddleware } from "@/lib/auth/middleware";

export type NoticeChoice = {
  mail: boolean;
  tasks: boolean;
  tests: boolean;
  pupil: boolean;
  grades: boolean;
  quietOn: boolean;
  quietFrom: string;
  quietUntil: string;
};

const schoolDefault: NoticeChoice = {
  mail: true,
  tasks: true,
  tests: true,
  pupil: true,
  grades: true,
  quietOn: true,
  quietFrom: "21:00",
  quietUntil: "07:00",
};

function clock(value: unknown, fallback: string): string {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) return fallback;
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(text) ? text : fallback;
}

function choiceOf(row: {
  mail?: boolean;
  tasks?: boolean;
  tests?: boolean;
  pupil?: boolean;
  grades?: boolean;
  quiet_from?: string;
  quiet_until?: string;
} | undefined, fallback: NoticeChoice): NoticeChoice {
  if (!row) return { ...fallback, quietOn: false };
  const from = clock(row.quiet_from, "");
  const until = clock(row.quiet_until, "");
  const active = Boolean(from && until && from !== until);
  return {
    mail: row.mail !== false,
    tasks: row.tasks !== false,
    tests: row.tests !== false,
    pupil: row.pupil !== false,
    grades: row.grades !== false,
    quietOn: active,
    quietFrom: active ? from : fallback.quietFrom,
    quietUntil: active ? until : fallback.quietUntil,
  };
}

function cleanChoice(input: NoticeChoice, fallback: NoticeChoice): NoticeChoice {
  const from = clock(input?.quietFrom, fallback.quietFrom);
  const until = clock(input?.quietUntil, fallback.quietUntil);
  return {
    mail: input?.mail !== false,
    tasks: input?.tasks !== false,
    tests: input?.tests !== false,
    pupil: input?.pupil !== false,
    grades: input?.grades !== false,
    quietOn: input?.quietOn === true && from !== until,
    quietFrom: from,
    quietUntil: until,
  };
}

async function requireAdmin(userId: string, sql: { <T extends Record<string, unknown>>(strings: TemplateStringsArray, ...values: unknown[]): Promise<T[]> }) {
  const rows = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  if (!rows[0]) throw new Error("Enkel een beheerder past het controlescherm aan.");
}

export const getNoticeDesk = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const schoolRows = await sql<{ mail_inbox: boolean; mail_tasks: boolean; mail_tests: boolean; mail_pupil: boolean; mail_grades: boolean; quiet_from: string; quiet_until: string }>`
      select mail_inbox, mail_tasks, mail_tests, mail_pupil, mail_grades, quiet_from, quiet_until
      from school_flags where id = 'school' limit 1
    `;
    const schoolRow = schoolRows[0];
    const school = choiceOf(schoolRow ? {
      mail: schoolRow.mail_inbox,
      tasks: schoolRow.mail_tasks,
      tests: schoolRow.mail_tests,
      pupil: schoolRow.mail_pupil,
      grades: schoolRow.mail_grades,
      quiet_from: schoolRow.quiet_from,
      quiet_until: schoolRow.quiet_until,
    } : undefined, schoolDefault);
    const mineRows = await sql<{ notify_mail: boolean; notify_planner: boolean; notify_grades: boolean; notify_tasks: boolean; notify_tests: boolean; notify_pupil: boolean; quiet_from: string; quiet_until: string }>`
      select notify_mail, notify_planner, notify_grades, notify_tasks, notify_tests, notify_pupil, quiet_from, quiet_until
      from user_settings where user_id = ${context.userId} limit 1
    `;
    const mineRow = mineRows[0];
    const mine = choiceOf(mineRow ? {
      mail: mineRow.notify_mail,
      tasks: mineRow.notify_planner !== false && mineRow.notify_tasks !== false,
      tests: mineRow.notify_planner !== false && mineRow.notify_tests !== false,
      pupil: mineRow.notify_planner !== false && mineRow.notify_pupil !== false,
      grades: mineRow.notify_grades,
      quiet_from: mineRow.quiet_from,
      quiet_until: mineRow.quiet_until,
    } : undefined, { ...school, quietOn: false, quietFrom: school.quietFrom, quietUntil: school.quietUntil });
    if (!mineRow) {
      mine.quietOn = false;
    }
    return { school, mine };
  });

export const saveMyNotices = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: NoticeChoice) => cleanChoice(input, schoolDefault))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const planner = data.tasks || data.tests || data.pupil;
    const quietFrom = data.quietOn ? data.quietFrom : "";
    const quietUntil = data.quietOn ? data.quietUntil : "";
    await sql`
      insert into user_settings (user_id, notify_mail, notify_planner, notify_grades, notify_tasks, notify_tests, notify_pupil, quiet_from, quiet_until)
      values (${context.userId}, ${data.mail}, ${planner}, ${data.grades}, ${data.tasks}, ${data.tests}, ${data.pupil}, ${quietFrom}, ${quietUntil})
      on conflict (user_id) do update set
        notify_mail = excluded.notify_mail,
        notify_planner = excluded.notify_planner,
        notify_grades = excluded.notify_grades,
        notify_tasks = excluded.notify_tasks,
        notify_tests = excluded.notify_tests,
        notify_pupil = excluded.notify_pupil,
        quiet_from = excluded.quiet_from,
        quiet_until = excluded.quiet_until,
        updated_at = now()
    `;
  });

export const saveSchoolNotices = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: NoticeChoice) => cleanChoice(input, schoolDefault))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await requireAdmin(context.userId, sql);
    await sql`
      update school_flags set
        mail_inbox = ${data.mail},
        mail_tasks = ${data.tasks},
        mail_tests = ${data.tests},
        mail_pupil = ${data.pupil},
        mail_grades = ${data.grades},
        quiet_from = ${data.quietOn ? data.quietFrom : ""},
        quiet_until = ${data.quietOn ? data.quietUntil : ""}
      where id = 'school'
    `;
  });

import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { t as ensureSchoolSchema } from "./schema-BQiqpyFS.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/notice-desk-C4Kwumx8.js
var schoolDefault = {
	mail: true,
	tasks: true,
	tests: true,
	pupil: true,
	grades: true,
	quietOn: true,
	quietFrom: "21:00",
	quietUntil: "07:00"
};
function clock(value, fallback) {
	const text = typeof value === "string" ? value.trim() : "";
	if (!text) return fallback;
	return /^([01]\d|2[0-3]):[0-5]\d$/.test(text) ? text : fallback;
}
function choiceOf(row, fallback) {
	if (!row) return {
		...fallback,
		quietOn: false
	};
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
		quietUntil: active ? until : fallback.quietUntil
	};
}
function cleanChoice(input, fallback) {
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
		quietUntil: until
	};
}
async function requireAdmin(userId, sql) {
	if (!(await sql`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`)[0]) throw new Error("Enkel een beheerder past het controlescherm aan.");
}
var getNoticeDesk_createServerFn_handler = createServerRpc({
	id: "53a2833c0059d8512bdbad339b81ccd79506b4511cac1dca0f8fbd5b46423ad1",
	name: "getNoticeDesk",
	filename: "src/features/profile/notice-desk.ts"
}, (opts) => getNoticeDesk.__executeServer(opts));
var getNoticeDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getNoticeDesk_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const schoolRow = (await sql`
      select mail_inbox, mail_tasks, mail_tests, mail_pupil, mail_grades, quiet_from, quiet_until
      from school_flags where id = 'school' limit 1
    `)[0];
	const school = choiceOf(schoolRow ? {
		mail: schoolRow.mail_inbox,
		tasks: schoolRow.mail_tasks,
		tests: schoolRow.mail_tests,
		pupil: schoolRow.mail_pupil,
		grades: schoolRow.mail_grades,
		quiet_from: schoolRow.quiet_from,
		quiet_until: schoolRow.quiet_until
	} : void 0, schoolDefault);
	const mineRow = (await sql`
      select notify_mail, notify_planner, notify_grades, notify_tasks, notify_tests, notify_pupil, quiet_from, quiet_until
      from user_settings where user_id = ${context.userId} limit 1
    `)[0];
	const mine = choiceOf(mineRow ? {
		mail: mineRow.notify_mail,
		tasks: mineRow.notify_planner !== false && mineRow.notify_tasks !== false,
		tests: mineRow.notify_planner !== false && mineRow.notify_tests !== false,
		pupil: mineRow.notify_planner !== false && mineRow.notify_pupil !== false,
		grades: mineRow.notify_grades,
		quiet_from: mineRow.quiet_from,
		quiet_until: mineRow.quiet_until
	} : void 0, {
		...school,
		quietOn: false,
		quietFrom: school.quietFrom,
		quietUntil: school.quietUntil
	});
	if (!mineRow) mine.quietOn = false;
	return {
		school,
		mine
	};
});
var saveMyNotices_createServerFn_handler = createServerRpc({
	id: "1e7e841977d2a6d474d89ca0f668a61d38377ca8aae9b80ea42e2130fa0a9b02",
	name: "saveMyNotices",
	filename: "src/features/profile/notice-desk.ts"
}, (opts) => saveMyNotices.__executeServer(opts));
var saveMyNotices = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => cleanChoice(input, schoolDefault)).handler(saveMyNotices_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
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
var saveSchoolNotices_createServerFn_handler = createServerRpc({
	id: "3653ed6b11aa4bdd5299233106212c63970270d729c84a549f6b514cfd206b4e",
	name: "saveSchoolNotices",
	filename: "src/features/profile/notice-desk.ts"
}, (opts) => saveSchoolNotices.__executeServer(opts));
var saveSchoolNotices = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => cleanChoice(input, schoolDefault)).handler(saveSchoolNotices_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-CWZ04Xxs.mjs").then((n) => n.t).then((n) => n.t);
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
//#endregion
export { getNoticeDesk_createServerFn_handler, saveMyNotices_createServerFn_handler, saveSchoolNotices_createServerFn_handler };

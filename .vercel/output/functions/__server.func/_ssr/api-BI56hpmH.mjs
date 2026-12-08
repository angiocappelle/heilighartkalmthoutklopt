import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { requireAdmin } from "./access-jvvvPtOg.mjs";
import { t as ensureSchoolSchema } from "./schema-DW3vYcTN.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { rebuildMailGroups } from "./groups-build-CMYzqPKl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-BI56hpmH.js
function num(value) {
	return typeof value === "number" ? value : Number(value);
}
function cleanName(value, label) {
	if (typeof value !== "string") throw new Error(`${label} ontbreekt.`);
	const name = value.trim().replace(/\s+/g, " ");
	if (name.length < 1 || name.length > 80) throw new Error(`${label} is ongeldig.`);
	return name;
}
function cleanClassName(value) {
	if (typeof value !== "string") throw new Error("Klasnaam ontbreekt.");
	const name = value.trim().replace(/\s+/g, " ");
	if (name.length < 1 || name.length > 20) throw new Error("Klasnaam is ongeldig.");
	return name;
}
function cleanEmail(value) {
	if (typeof value !== "string" || !value.trim()) return "";
	const email = value.trim().toLowerCase();
	if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("E-mail is ongeldig.");
	return email;
}
function mailOf(value) {
	if (typeof value !== "string") return "";
	const email = value.trim().toLowerCase();
	if (!email.includes("@") || email.length > 120) return "";
	return email;
}
function cleanNumber(value) {
	if (typeof value !== "string") return "";
	const number = value.trim();
	if (number.length > 32) throw new Error("Leerlingnummer is te lang.");
	return number;
}
async function readRoster(sql) {
	const [classRows, studentRows, parentRows] = await Promise.all([
		sql`
      select c.id, c.name, count(s.id) as student_count
      from school_classes c
      left join students s on s.class_id = c.id
      where c.closed_on = ''
      group by c.id, c.name
      order by c.name
    `,
		sql`
      select s.id, s.first_name, s.last_name, s.student_number, s.class_id, s.email, s.leaves_on, c.name as class_name,
        coalesce((
          select count(distinct r.occurs_on)
          from attendance_marks m
          join attendance_rolls r on r.id = m.roll_id
          where m.student_id = s.id and m.status in ('absent', 'excused')
            and r.occurs_on >= coalesce((select starts_on from school_years where phase = 'open' order by starts_on desc limit 1), case when extract(month from current_date) >= 9 then make_date(extract(year from current_date)::int, 9, 1) else make_date(extract(year from current_date)::int - 1, 9, 1) end)
            and r.occurs_on <= coalesce((select ends_on from school_years where phase = 'open' order by starts_on desc limit 1), case when extract(month from current_date) >= 9 then make_date(extract(year from current_date)::int + 1, 6, 30) else make_date(extract(year from current_date)::int, 6, 30) end)
        ), 0) as absent_days
      from students s
      left join school_classes c on c.id = s.class_id
      where coalesce(c.closed_on, '') = ''
         or (s.leaves_on is not null and s.leaves_on >= current_date)
      order by s.last_name, s.first_name
    `,
		sql`
      select student_id, slot, name, email from guardians order by slot
    `
	]);
	const parents = /* @__PURE__ */ new Map();
	for (const row of parentRows) {
		const list = parents.get(row.student_id) ?? [];
		list.push({
			slot: num(row.slot),
			name: row.name,
			email: row.email
		});
		parents.set(row.student_id, list);
	}
	return {
		classes: classRows.map((row) => ({
			id: row.id,
			name: row.name,
			studentCount: num(row.student_count)
		})).sort((a, b) => a.name.localeCompare(b.name, "nl", { numeric: true })),
		students: studentRows.map((row) => ({
			id: row.id,
			firstName: row.first_name,
			lastName: row.last_name,
			studentNumber: row.student_number,
			classId: row.class_id,
			className: row.class_name,
			email: row.email ?? "",
			absentDays: num(row.absent_days),
			leavesOn: row.leaves_on ? String(row.leaves_on).slice(0, 10) : "",
			parents: parents.get(row.id) ?? []
		}))
	};
}
async function findClass(sql, name) {
	return (await sql`select id from school_classes where lower(name) = lower(${name}) and closed_on = '' limit 1`)[0]?.id ?? null;
}
var getRoster_createServerFn_handler = createServerRpc({
	id: "4e494221af899834e202ecde8ad4e9cec11741c3c4bbea00d5b777dcc7e4af0c",
	name: "getRoster",
	filename: "src/features/students/api.ts"
}, (opts) => getRoster.__executeServer(opts));
var getRoster = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getRoster_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	return readRoster(await requireAdmin(context.userId));
});
var createClass_createServerFn_handler = createServerRpc({
	id: "78b559db890fb14e72a8eac42e4639deb99191b6a84cde7cebca2244be772ad4",
	name: "createClass",
	filename: "src/features/students/api.ts"
}, (opts) => createClass.__executeServer(opts));
var createClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((name) => cleanClassName(name)).handler(createClass_createServerFn_handler, async ({ context, data }) => {
	const sql = await requireAdmin(context.userId);
	if (await findClass(sql, data)) throw new Error("Die klas bestaat al.");
	const id = crypto.randomUUID();
	await sql`insert into school_classes (id, name) values (${id}, ${data})`;
	return { id };
});
var deleteClass_createServerFn_handler = createServerRpc({
	id: "67faade5164e38e066ff04d25609d66c85596db016ab19c8fa35e8a8ce099d6f",
	name: "deleteClass",
	filename: "src/features/students/api.ts"
}, (opts) => deleteClass.__executeServer(opts));
var deleteClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Klas ontbreekt.");
	return id;
}).handler(deleteClass_createServerFn_handler, async ({ context, data }) => {
	await (await requireAdmin(context.userId))`delete from school_classes where id = ${data}`;
});
var saveStudent_createServerFn_handler = createServerRpc({
	id: "b8883e4a524f1e6f90d3617d2101855b3dc3f98f4d958d497e43b027c698089f",
	name: "saveStudent",
	filename: "src/features/students/api.ts"
}, (opts) => saveStudent.__executeServer(opts));
var saveStudent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: input.id,
	firstName: cleanName(input.firstName, "Voornaam"),
	lastName: cleanName(input.lastName, "Achternaam"),
	studentNumber: cleanNumber(input.studentNumber),
	classId: input.classId,
	email: cleanEmail(input.email)
})).handler(saveStudent_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const sql = await requireAdmin(context.userId);
	if (data.classId) {
		if (!(await sql`select id from school_classes where id = ${data.classId}`)[0]) throw new Error("Die klas bestaat niet.");
	}
	if (data.studentNumber) {
		if ((await sql`
        select id from students where student_number = ${data.studentNumber} and id <> ${data.id ?? ""} limit 1
      `)[0]) throw new Error("Dat leerlingnummer is al in gebruik.");
	}
	if (data.email) {
		if ((await sql`
        select id from students where lower(email) = ${data.email} and id <> ${data.id ?? ""} limit 1
      `)[0]) throw new Error("Dat e-mailadres hoort al bij een leerling.");
	}
	if (data.id) {
		await sql`
        update students
        set first_name = ${data.firstName},
            last_name = ${data.lastName},
            student_number = ${data.studentNumber},
            class_id = ${data.classId},
            email = ${data.email},
            leaves_on = case when ${data.classId}::text is not null then null else leaves_on end
        where id = ${data.id}
      `;
		return { id: data.id };
	}
	const id = crypto.randomUUID();
	await sql`
      insert into students (id, first_name, last_name, student_number, class_id, email)
      values (${id}, ${data.firstName}, ${data.lastName}, ${data.studentNumber}, ${data.classId}, ${data.email})
    `;
	return { id };
});
var deleteStudent_createServerFn_handler = createServerRpc({
	id: "dac5f6c805a30de06b40cefee01f8ef8e20d3cdce7e641ba82040a1a81f92a09",
	name: "deleteStudent",
	filename: "src/features/students/api.ts"
}, (opts) => deleteStudent.__executeServer(opts));
var deleteStudent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	if (typeof id !== "string" || id.length < 8) throw new Error("Leerling ontbreekt.");
	return id;
}).handler(deleteStudent_createServerFn_handler, async ({ context, data }) => {
	await (await requireAdmin(context.userId))`delete from students where id = ${data}`;
});
var assignStudent_createServerFn_handler = createServerRpc({
	id: "d7eeabcdb375514999e13ce86d6c2f277e5779caa010ed4f02ffa485c4d022b2",
	name: "assignStudent",
	filename: "src/features/students/api.ts"
}, (opts) => assignStudent.__executeServer(opts));
var assignStudent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!input.studentId) throw new Error("Leerling ontbreekt.");
	return {
		studentId: input.studentId,
		classId: input.classId
	};
}).handler(assignStudent_createServerFn_handler, async ({ context, data }) => {
	const sql = await requireAdmin(context.userId);
	if (data.classId) {
		if (!(await sql`select id from school_classes where id = ${data.classId}`)[0]) throw new Error("Die klas bestaat niet.");
	}
	await sql`update students set class_id = ${data.classId}, leaves_on = case when ${data.classId}::text is not null then null else leaves_on end where id = ${data.studentId}`;
});
var importStudents_createServerFn_handler = createServerRpc({
	id: "b8bf57d03802314b39cfdfe54c13692d715402df5d140b51585eef6fb614f87f",
	name: "importStudents",
	filename: "src/features/students/api.ts"
}, (opts) => importStudents.__executeServer(opts));
var importStudents = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((rows) => {
	if (!Array.isArray(rows) || rows.length === 0 || rows.length > 2e3) throw new Error("Geen leerlingen om te importeren.");
	return rows.map((row) => ({
		firstName: cleanName(row.firstName, "Voornaam"),
		lastName: cleanName(row.lastName, "Achternaam"),
		className: typeof row.className === "string" ? row.className.trim() : "",
		studentNumber: cleanNumber(row.studentNumber ?? ""),
		email: mailOf(row.email)
	}));
}).handler(importStudents_createServerFn_handler, async ({ context, data }) => {
	const sql = await requireAdmin(context.userId);
	const result = {
		created: 0,
		updated: 0,
		classesCreated: 0
	};
	const classIds = /* @__PURE__ */ new Map();
	for (const row of data) {
		let classId = null;
		if (row.className) {
			if (row.className.length > 20) throw new Error("Een klasnaam is te lang.");
			const key = row.className.toLowerCase();
			const cached = classIds.get(key);
			if (cached) classId = cached;
			else {
				const existing = await findClass(sql, row.className);
				if (existing) classId = existing;
				else {
					classId = crypto.randomUUID();
					await sql`insert into school_classes (id, name) values (${classId}, ${row.className})`;
					result.classesCreated += 1;
				}
				classIds.set(key, classId);
			}
		}
		let existingId = null;
		if (row.studentNumber) existingId = (await sql`select id from students where student_number = ${row.studentNumber} limit 1`)[0]?.id ?? null;
		if (!existingId) existingId = (await sql`
          select id from students
          where lower(first_name) = lower(${row.firstName})
            and lower(last_name) = lower(${row.lastName})
            and student_number = ''
          limit 1
        `)[0]?.id ?? null;
		if (existingId) {
			await sql`
          update students
          set first_name = ${row.firstName},
              last_name = ${row.lastName},
              student_number = ${row.studentNumber},
              class_id = coalesce(${classId}, class_id),
              email = case when ${row.email} = '' then email else ${row.email} end
          where id = ${existingId}
        `;
			result.updated += 1;
		} else {
			await sql`
          insert into students (id, first_name, last_name, student_number, class_id, email)
          values (${crypto.randomUUID()}, ${row.firstName}, ${row.lastName}, ${row.studentNumber}, ${classId}, ${row.email})
        `;
			result.created += 1;
		}
	}
	await rebuildMailGroups(sql);
	return result;
});
//#endregion
export { assignStudent_createServerFn_handler, createClass_createServerFn_handler, deleteClass_createServerFn_handler, deleteStudent_createServerFn_handler, getRoster_createServerFn_handler, importStudents_createServerFn_handler, saveStudent_createServerFn_handler };

import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { r as readLens } from "./lens-C9vCe8Yd.mjs";
import { n as assertSafeUpload } from "./safe-file-UZEZ05e-.mjs";
import { t as ensureSchoolSchema } from "./schema-DW3vYcTN.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-DYIFrEa1.js
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().slice(0, max);
}
function nowStamp() {
	return new Intl.DateTimeFormat("sv-SE", {
		timeZone: "Europe/Brussels",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23"
	}).format(/* @__PURE__ */ new Date()).replace(" ", "T");
}
function todayIso() {
	return nowStamp().slice(0, 10);
}
function day(value) {
	if (!value) return "";
	if (value instanceof Date) return value.toISOString().slice(0, 10);
	return String(value).slice(0, 10);
}
function fileOpen(file, today) {
	if (file.visible === false || file.visible === "f" || file.visible === 0) return false;
	const from = day(file.visible_from);
	const until = day(file.visible_until);
	if (from && from > today) return false;
	if (until && until < today) return false;
	return true;
}
function num(value) {
	if (value === null || value === void 0 || value === "") return null;
	const parsed = typeof value === "number" ? value : Number(value);
	return Number.isFinite(parsed) ? parsed : null;
}
function fold(value) {
	return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
function yearLabel(grade) {
	const value = grade.trim();
	if (!value) return "Zonder jaar";
	if (value === "1") return "1ste jaar";
	if (/^\d+$/.test(value)) return `${value}de jaar`;
	return value;
}
function splitCourse(id) {
	if (id.startsWith("gedeeld~")) {
		const parts = id.slice(8).split("~");
		if (parts.length < 2 || !parts[0] || !parts[1]) return null;
		const token = parts.slice(2).join("~");
		const grade = !token || token === "-" ? "" : decodeURIComponent(token);
		return {
			kind: "shared",
			teacherId: parts[0],
			subjectId: parts[1],
			grade
		};
	}
	const cut = id.indexOf("~");
	if (cut < 1 || cut === id.length - 1) return null;
	return {
		kind: "class",
		classId: id.slice(0, cut),
		subjectId: id.slice(cut + 1)
	};
}
function courseKey(id) {
	const key = splitCourse(id);
	if (!key) throw new Error("Dit vak bestaat niet.");
	return key;
}
function fileOf(name, mime, content) {
	if (typeof content !== "string" || !content) return null;
	const raw = content.includes(",") ? content.slice(content.indexOf(",") + 1) : content;
	const cleanName = plain(name, 140) || "bestand";
	const cleanMime = plain(mime, 120);
	return assertSafeUpload(cleanName, cleanMime, raw);
}
async function viewerOf(sql, userId) {
	const lens = await readLens(sql, userId);
	if (lens?.kind === "student") return {
		userId,
		isAdmin: false,
		teacherId: null,
		studentId: lens.personId
	};
	if (lens?.kind === "parent") return {
		userId,
		isAdmin: false,
		teacherId: null,
		studentId: lens.studentId || null
	};
	if (lens?.kind === "teacher") return {
		userId,
		isAdmin: false,
		teacherId: lens.personId,
		studentId: null
	};
	const admin = await sql`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
	const teachers = await sql`select id from teachers where user_id = ${userId} limit 1`;
	const students = await sql`select id from students where user_id = ${userId} limit 1`;
	return {
		userId,
		isAdmin: Boolean(admin[0]),
		teacherId: teachers[0]?.id ?? null,
		studentId: students[0]?.id ?? null
	};
}
async function teaches(sql, teacherId, classId, subjectId) {
	const rows = await sql`
    select ts.id from teacher_subjects ts
    join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
    where ts.teacher_id = ${teacherId} and ts.subject_id = ${subjectId} and tsc.class_id = ${classId}
    limit 1
  `;
	return Boolean(rows[0]);
}
async function inClass(sql, viewer, classId) {
	if (viewer.studentId) {
		if ((await sql`select id from students where id = ${viewer.studentId} and class_id = ${classId} limit 1`)[0]) return true;
	}
	const kids = await sql`
    select s.id from students s
    join guardians g on g.student_id = s.id
    where g.user_id = ${viewer.userId} and s.class_id = ${classId}
    limit 1
  `;
	return Boolean(kids[0]);
}
async function access(sql, viewer, classId, subjectId) {
	if (viewer.isAdmin || viewer.teacherId && await teaches(sql, viewer.teacherId, classId, subjectId)) return "edit";
	if (await inClass(sql, viewer, classId)) return "read";
	return null;
}
async function classesOf(sql, teacherId, subjectId, grade) {
	if (!teacherId) return [];
	if (grade === void 0) return sql`
      select distinct c.id, c.name
      from teacher_subject_classes tsc
      join teacher_subjects ts on ts.id = tsc.teacher_subject_id
      join school_classes c on c.id = tsc.class_id and c.closed_on = ''
      where ts.teacher_id = ${teacherId} and ts.subject_id = ${subjectId}
      order by c.name
    `;
	return sql`
    select distinct c.id, c.name
    from teacher_subject_classes tsc
    join teacher_subjects ts on ts.id = tsc.teacher_subject_id
    join school_classes c on c.id = tsc.class_id and c.closed_on = ''
    where ts.teacher_id = ${teacherId} and ts.subject_id = ${subjectId} and coalesce(c.grade, '') = ${grade}
    order by c.name
  `;
}
async function teachersOf(sql, classId, subjectId) {
	return (await sql`
    select distinct ts.teacher_id
    from teacher_subjects ts
    join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
    where ts.subject_id = ${subjectId} and tsc.class_id = ${classId}
  `).map((row) => row.teacher_id);
}
async function canEditRow(sql, viewer, row) {
	if (viewer.isAdmin) return true;
	if (!viewer.teacherId) return false;
	if (row.owner_teacher_id && row.owner_teacher_id === viewer.teacherId) return true;
	if (row.audience === "shared") {
		const mine = await classesOf(sql, viewer.teacherId, row.subject_id, row.grade || "");
		const owned = await classesOf(sql, row.owner_teacher_id, row.subject_id, row.grade || "");
		return mine.some((klas) => owned.some((other) => other.id === klas.id));
	}
	if (!row.class_id) return false;
	return teaches(sql, viewer.teacherId, row.class_id, row.subject_id);
}
async function canReadRow(sql, viewer, row) {
	if (await canEditRow(sql, viewer, row)) return true;
	if (row.audience === "shared") {
		const classes = await classesOf(sql, row.owner_teacher_id, row.subject_id, row.grade || "");
		for (const klas of classes) if (await inClass(sql, viewer, klas.id)) return true;
		return false;
	}
	if (!row.class_id) return false;
	return inClass(sql, viewer, row.class_id);
}
async function placeOf(sql, viewer, key, share) {
	if (key.kind === "shared") {
		if (!viewer.isAdmin && viewer.teacherId !== key.teacherId) throw new Error("Dit gedeelde vak is niet van jou.");
		if ((await classesOf(sql, key.teacherId, key.subjectId, key.grade)).length === 0) throw new Error("Dit vak hangt nog aan geen enkele klas in dit jaar.");
		return {
			classId: null,
			subjectId: key.subjectId,
			ownerId: key.teacherId,
			audience: "shared",
			grade: key.grade
		};
	}
	if (await access(sql, viewer, key.classId, key.subjectId) !== "edit") throw new Error("Enkel de leerkracht van dit vak kan dit wijzigen.");
	const ownerId = viewer.teacherId ?? "";
	const grade = (await sql`select coalesce(grade, '') as grade from school_classes where id = ${key.classId} limit 1`)[0]?.grade ?? "";
	if (share && ownerId) return {
		classId: null,
		subjectId: key.subjectId,
		ownerId,
		audience: "shared",
		grade
	};
	return {
		classId: key.classId,
		subjectId: key.subjectId,
		ownerId,
		audience: "class",
		grade
	};
}
var getMyCourses_createServerFn_handler = createServerRpc({
	id: "143457112bc93ed08282333825cc03c7bd34dff3dde7bd1da2364a3c2dc64320",
	name: "getMyCourses",
	filename: "src/features/courses/api.ts"
}, (opts) => getMyCourses.__executeServer(opts));
var getMyCourses = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMyCourses_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await viewerOf(sql, context.userId);
	const rows = await sql`
      select distinct s.id as subject_id, s.name as subject, c.id as class_id, c.name as class_name, coalesce(c.grade, '') as grade, ts.teacher_id,
        trim(t.first_name || ' ' || t.last_name) as teacher_name
      from teacher_subject_classes tsc
      join teacher_subjects ts on ts.id = tsc.teacher_subject_id
      join teachers t on t.id = ts.teacher_id
      join subjects s on s.id = ts.subject_id
      join school_classes c on c.id = tsc.class_id and c.closed_on = ''
      where ${viewer.isAdmin}
         or (${viewer.teacherId}::text is not null and ts.teacher_id = ${viewer.teacherId})
         or c.id in (
           select class_id from students
           where (${viewer.studentId}::text is not null and id = ${viewer.studentId})
              or id in (select student_id from guardians where user_id = ${viewer.userId})
         )
      order by s.name, c.name
    `;
	const cards = [];
	const overview = viewer.isAdmin && !viewer.studentId;
	const grouped = !overview && viewer.teacherId && !viewer.studentId;
	if (overview || grouped && viewer.teacherId) {
		const bySubject = /* @__PURE__ */ new Map();
		for (const row of rows) {
			if (!overview && row.teacher_id !== viewer.teacherId) continue;
			const bucket = `${row.teacher_id}~${row.subject_id}~${row.grade}`;
			const list = bySubject.get(bucket) ?? [];
			list.push(row);
			bySubject.set(bucket, list);
		}
		for (const [, list] of bySubject) {
			const names = [...new Set(list.map((row) => row.class_name))].sort((a, b) => a.localeCompare(b, "nl"));
			const grade = list[0].grade;
			const teacher = overview ? list[0].teacher_name : "";
			cards.push({
				id: `gedeeld~${list[0].teacher_id}~${list[0].subject_id}~${encodeURIComponent(grade || "-")}`,
				name: list[0].subject,
				groupLabel: [
					yearLabel(grade),
					names.join(" · "),
					teacher
				].filter(Boolean).join(" · "),
				shared: true
			});
		}
	}
	const classCards = /* @__PURE__ */ new Map();
	for (const row of rows) {
		if ((overview || grouped) && (overview || row.teacher_id === viewer.teacherId)) continue;
		const id = `${row.class_id}~${row.subject_id}`;
		if (!classCards.has(id)) classCards.set(id, {
			id,
			name: row.subject,
			groupLabel: row.class_name,
			shared: false
		});
	}
	cards.push(...classCards.values());
	cards.sort((a, b) => a.name.localeCompare(b.name, "nl") || a.groupLabel.localeCompare(b.groupLabel, "nl"));
	return cards;
});
var getCourseRoom_createServerFn_handler = createServerRpc({
	id: "636688e1fdebdb67b5ae27b8ae1f1554e9bee626b644d4bc33865f54c7db97f8",
	name: "getCourseRoom",
	filename: "src/features/courses/api.ts"
}, (opts) => getCourseRoom.__executeServer(opts));
var getCourseRoom = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((courseId) => ({
	courseId,
	key: courseKey(courseId)
})).handler(getCourseRoom_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await viewerOf(sql, context.userId);
	const key = data.key;
	let classIds = [];
	let teacherIds = [];
	let subjectId = "";
	let title = "";
	let coverage = "";
	let canEdit = false;
	let shared = false;
	let multi = false;
	let grade = "";
	if (key.kind === "shared") {
		if (!viewer.isAdmin && viewer.teacherId !== key.teacherId) throw new Error("Je zit niet in dit vak.");
		const classes = await classesOf(sql, key.teacherId, key.subjectId, key.grade);
		if (classes.length === 0) throw new Error("Dit vak hangt nog aan geen enkele klas in dit jaar.");
		const subject = await sql`select name from subjects where id = ${key.subjectId} limit 1`;
		if (!subject[0]) throw new Error("Dit vak bestaat niet.");
		classIds = classes.map((klas) => klas.id);
		teacherIds = [key.teacherId];
		subjectId = key.subjectId;
		grade = key.grade;
		title = `${subject[0].name} · ${yearLabel(grade)}`;
		coverage = classes.map((klas) => klas.name).join(" · ");
		canEdit = true;
		shared = true;
		multi = classes.length > 1;
	} else {
		const level = await access(sql, viewer, key.classId, key.subjectId);
		if (!level) throw new Error("Je zit niet in dit vak.");
		const names = await sql`
        select s.name as subject, c.name as class_name, coalesce(c.grade, '') as grade
        from subjects s, school_classes c
        where s.id = ${key.subjectId} and c.id = ${key.classId}
      `;
		if (!names[0]) throw new Error("Dit vak bestaat niet.");
		classIds = [key.classId];
		teacherIds = await teachersOf(sql, key.classId, key.subjectId);
		subjectId = key.subjectId;
		grade = names[0].grade;
		title = `${names[0].subject} · ${names[0].class_name}`;
		coverage = `${yearLabel(grade)} · ${names[0].class_name}`;
		canEdit = level === "edit";
		shared = false;
		multi = viewer.teacherId ? (await classesOf(sql, viewer.teacherId, subjectId, grade)).length > 1 : false;
	}
	const today = todayIso();
	const focusId = (viewer.studentId ? [{ id: viewer.studentId }] : await sql`
          select s.id from students s
          join guardians g on g.student_id = s.id
          where g.user_id = ${viewer.userId} and s.class_id = any(${classIds}::text[])
          limit 1
        `)[0]?.id ?? "";
	const focusClass = (focusId ? await sql`select class_id from students where id = ${focusId} limit 1` : [])[0]?.class_id ?? "";
	const posts = await sql`
      select id, title, body, created_at from course_posts
      where subject_id = ${subjectId}
        and (
          (audience <> 'shared' and class_id = any(${classIds}::text[]))
          or (audience = 'shared' and owner_teacher_id = any(${teacherIds}::text[]) and grade = ${grade})
        )
      order by created_at desc limit 30
    `;
	const folders = await sql`
      select id, parent_id, name, visible_from from course_folders
      where subject_id = ${subjectId}
        and (
          (audience <> 'shared' and class_id = any(${classIds}::text[]) and (owner_teacher_id = '' or owner_teacher_id = any(${teacherIds}::text[])))
          or (audience = 'shared' and owner_teacher_id = any(${teacherIds}::text[]) and grade = ${grade})
        )
      order by name
    `;
	const visible = new Set(folders.filter((folder) => canEdit || !folder.visible_from || day(folder.visible_from) <= today).map((folder) => folder.id));
	const files = await sql`
      select f.id, f.folder_id, f.name, f.link_url, f.visible, f.visible_from, f.visible_until
      from course_files f
      join course_folders d on d.id = f.folder_id
      where d.subject_id = ${subjectId}
        and (
          (d.audience <> 'shared' and d.class_id = any(${classIds}::text[]) and (d.owner_teacher_id = '' or d.owner_teacher_id = any(${teacherIds}::text[])))
          or (d.audience = 'shared' and d.owner_teacher_id = any(${teacherIds}::text[]) and d.grade = ${grade})
        )
      order by f.name
    `;
	const linkRows = await sql`
      select id, title, url, note from course_links
      where subject_id = ${subjectId}
        and (
          (audience <> 'shared' and class_id = any(${classIds}::text[]))
          or (audience = 'shared' and owner_teacher_id = any(${teacherIds}::text[]) and grade = ${grade})
        )
      order by created_at desc
    `;
	const tasks = await sql`
      select id, title, instructions, due_at, group_work, max_score, file_name from course_tasks
      where subject_id = ${subjectId}
        and (
          (audience <> 'shared' and class_id = any(${classIds}::text[]) and (owner_teacher_id = '' or owner_teacher_id = any(${teacherIds}::text[])))
          or (audience = 'shared' and owner_teacher_id = any(${teacherIds}::text[]) and grade = ${grade})
        )
      order by due_at
    `;
	const submissions = await sql`
      select u.id, u.task_id, u.student_id, s.class_id, c.name as class_name, s.first_name, s.last_name, u.file_name, u.submitted_at, u.late, u.feedback, u.score, u.return_name
      from course_submissions u
      join students s on s.id = u.student_id
      join school_classes c on c.id = s.class_id
      join course_tasks t on t.id = u.task_id
      where t.subject_id = ${subjectId}
        and (
          (t.audience <> 'shared' and t.class_id = any(${classIds}::text[]) and (t.owner_teacher_id = '' or t.owner_teacher_id = any(${teacherIds}::text[])))
          or (t.audience = 'shared' and t.owner_teacher_id = any(${teacherIds}::text[]) and t.grade = ${grade})
        )
    `;
	const quizzes = await sql`
      select id, title, mode, minutes, questions from course_quizzes
      where subject_id = ${subjectId}
        and (
          (audience <> 'shared' and class_id = any(${classIds}::text[]) and (owner_teacher_id = '' or owner_teacher_id = any(${teacherIds}::text[])))
          or (audience = 'shared' and owner_teacher_id = any(${teacherIds}::text[]) and grade = ${grade})
        )
      order by title
    `;
	const attempts = await sql`
      select a.quiz_id, a.student_id, a.score, a.max_score
      from course_attempts a
      join course_quizzes q on q.id = a.quiz_id
      where q.subject_id = ${subjectId}
        and a.student_id = ${focusId}
        and (
          (q.audience <> 'shared' and q.class_id = any(${classIds}::text[]) and (q.owner_teacher_id = '' or q.owner_teacher_id = any(${teacherIds}::text[])))
          or (q.audience = 'shared' and q.owner_teacher_id = any(${teacherIds}::text[]) and q.grade = ${grade})
        )
    `;
	const teachers = await sql`
      select distinct t.first_name, t.last_name
      from teachers t
      join teacher_subjects ts on ts.teacher_id = t.id
      join teacher_subject_classes tsc on tsc.teacher_subject_id = ts.id
      where ts.subject_id = ${subjectId} and tsc.class_id = any(${classIds}::text[])
      order by t.last_name
    `;
	const students = await sql`
      select s.first_name, s.last_name, c.name as class_name
      from students s
      join school_classes c on c.id = s.class_id
      where s.class_id = any(${classIds}::text[])
      order by c.name, s.last_name, s.first_name
    `;
	const shownFiles = files.filter((file) => visible.has(file.folder_id) && (canEdit || fileOpen(file, today)));
	return {
		id: data.courseId,
		title,
		coverage,
		shared,
		multi,
		canEdit,
		canHandIn: Boolean(viewer.studentId),
		posts: posts.map((row) => ({
			id: row.id,
			title: row.title,
			body: row.body,
			at: String(row.created_at).slice(0, 16).replace("T", " ")
		})),
		folders: folders.filter((folder) => visible.has(folder.id)).map((folder) => ({
			id: folder.id,
			parentId: folder.parent_id,
			name: folder.name,
			visibleFrom: day(folder.visible_from),
			hidden: Boolean(folder.visible_from) && day(folder.visible_from) > today
		})),
		files: shownFiles.filter((file) => !file.link_url).map((file) => ({
			id: file.id,
			folderId: file.folder_id,
			name: file.name,
			link: "",
			visible: file.visible !== false,
			visibleFrom: day(file.visible_from),
			visibleUntil: day(file.visible_until),
			shown: fileOpen(file, today)
		})),
		links: [...linkRows.map((row) => ({
			id: row.id,
			title: row.title,
			url: row.url,
			note: row.note
		})), ...shownFiles.filter((file) => file.link_url).map((file) => ({
			id: file.id,
			title: file.name,
			url: file.link_url,
			note: ""
		}))],
		tasks: tasks.map((task) => {
			const rows = submissions.filter((item) => item.task_id === task.id);
			const mineRow = rows.find((item) => item.student_id === focusId) ?? (task.group_work && focusClass ? rows.find((item) => item.class_id === focusClass) : void 0);
			return {
				id: task.id,
				title: task.title,
				instructions: task.instructions,
				dueAt: task.due_at,
				groupWork: task.group_work,
				maxScore: num(task.max_score) ?? 20,
				hasFile: Boolean(task.file_name),
				mine: mineRow ? hand(mineRow) : null,
				inbox: canEdit ? rows.map((item) => ({
					id: item.id,
					studentId: item.student_id,
					name: `${item.first_name} ${item.last_name}`,
					className: item.class_name,
					at: item.submitted_at,
					late: item.late,
					fileName: item.file_name,
					feedback: item.feedback,
					score: num(item.score)
				})) : []
			};
		}),
		quizzes: quizzes.map((quiz) => {
			const attempt = attempts.find((item) => item.quiz_id === quiz.id);
			let count = 0;
			try {
				count = JSON.parse(quiz.questions).length;
			} catch {
				count = 0;
			}
			return {
				id: quiz.id,
				title: quiz.title,
				mode: quiz.mode === "exam" ? "exam" : "practice",
				minutes: quiz.minutes,
				questions: count,
				attempt: attempt ? {
					score: num(attempt.score) ?? 0,
					max: num(attempt.max_score) ?? 0
				} : null
			};
		}),
		people: [...teachers.map((row) => ({
			name: `${row.first_name} ${row.last_name}`,
			kind: "teacher",
			detail: "Leerkracht"
		})), ...students.map((row) => ({
			name: `${row.first_name} ${row.last_name}`,
			kind: "student",
			detail: row.class_name
		}))]
	};
});
function hand(row) {
	return {
		id: row.id,
		at: row.submitted_at,
		late: row.late,
		fileName: row.file_name,
		feedback: row.feedback,
		score: num(row.score),
		hasReturn: Boolean(row.return_name)
	};
}
async function openDb(userId) {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	return {
		sql,
		viewer: await viewerOf(sql, userId)
	};
}
var saveCoursePost_createServerFn_handler = createServerRpc({
	id: "bec026c6ef6b0db84718dda24ed6ceabcbf18e48e66bc0ec3eca5e598a9e57fe",
	name: "saveCoursePost",
	filename: "src/features/courses/api.ts"
}, (opts) => saveCoursePost.__executeServer(opts));
var saveCoursePost = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 120);
	if (title.length < 2) throw new Error("Geef het nieuws een titel.");
	return {
		key: courseKey(input.courseId),
		title,
		body: plain(input.body, 2e3),
		share: Boolean(input.share)
	};
}).handler(saveCoursePost_createServerFn_handler, async ({ context, data }) => {
	const { sql, viewer } = await openDb(context.userId);
	const place = await placeOf(sql, viewer, data.key, data.share);
	await sql`
      insert into course_posts (id, class_id, subject_id, title, body, owner_teacher_id, audience, grade)
      values (${crypto.randomUUID()}, ${place.classId}, ${place.subjectId}, ${data.title}, ${data.body}, ${place.ownerId}, ${place.audience}, ${place.grade})
    `;
});
var saveCourseFolder_createServerFn_handler = createServerRpc({
	id: "a5081bcf9f94871efd358bd07b2e4ee7c639e533efa1497c181b4a584b6aed0d",
	name: "saveCourseFolder",
	filename: "src/features/courses/api.ts"
}, (opts) => saveCourseFolder.__executeServer(opts));
var saveCourseFolder = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const name = plain(input.name, 80);
	if (name.length < 1) throw new Error("Geef de map een naam.");
	const visibleFrom = typeof input.visibleFrom === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.visibleFrom) ? input.visibleFrom : "";
	return {
		key: courseKey(input.courseId),
		parentId: plain(input.parentId, 80),
		name,
		visibleFrom,
		share: Boolean(input.share)
	};
}).handler(saveCourseFolder_createServerFn_handler, async ({ context, data }) => {
	const { sql, viewer } = await openDb(context.userId);
	let place = await placeOf(sql, viewer, data.key, data.share);
	if (data.parentId) {
		const parents = await sql`select class_id, subject_id, audience, owner_teacher_id, grade from course_folders where id = ${data.parentId} limit 1`;
		if (!parents[0] || !await canEditRow(sql, viewer, parents[0])) throw new Error("Die map bestaat niet.");
		place = {
			classId: parents[0].class_id,
			subjectId: parents[0].subject_id,
			ownerId: parents[0].owner_teacher_id,
			audience: parents[0].audience === "shared" ? "shared" : "class",
			grade: parents[0].grade || ""
		};
	}
	await sql`
      insert into course_folders (id, class_id, subject_id, parent_id, name, visible_from, owner_teacher_id, audience, grade)
      values (${crypto.randomUUID()}, ${place.classId}, ${place.subjectId}, ${data.parentId || null}, ${data.name}, ${data.visibleFrom || null}, ${place.ownerId}, ${place.audience}, ${place.grade})
    `;
});
async function folderFor(sql, place) {
	const existing = await sql`
    select id from course_folders
    where subject_id = ${place.subjectId}
      and name = 'Documenten'
      and parent_id is null
      and audience = ${place.audience}
      and owner_teacher_id = ${place.ownerId}
      and class_id is not distinct from ${place.classId}
      and grade = ${place.grade}
    limit 1
  `;
	if (existing[0]) return existing[0].id;
	const id = crypto.randomUUID();
	await sql`
    insert into course_folders (id, class_id, subject_id, parent_id, name, visible_from, owner_teacher_id, audience, grade)
    values (${id}, ${place.classId}, ${place.subjectId}, null, 'Documenten', null, ${place.ownerId}, ${place.audience}, ${place.grade})
  `;
	return id;
}
var saveCourseFile_createServerFn_handler = createServerRpc({
	id: "21eae7c464273c4271f51aeb4a995cf32141fdc399c4dea1cc7a2eeab0ddf571",
	name: "saveCourseFile",
	filename: "src/features/courses/api.ts"
}, (opts) => saveCourseFile.__executeServer(opts));
var saveCourseFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const file = fileOf(input.name, input.mime, input.content);
	if (!file) throw new Error("Kies een document om te uploaden.");
	const folderId = plain(input.folderId, 80);
	if (!folderId && !input.courseId) throw new Error("Kies eerst een vak.");
	return {
		key: input.courseId ? courseKey(input.courseId) : null,
		folderId,
		file,
		share: Boolean(input.share)
	};
}).handler(saveCourseFile_createServerFn_handler, async ({ context, data }) => {
	const { sql, viewer } = await openDb(context.userId);
	let folderId = data.folderId;
	if (folderId) {
		const folders = await sql`select class_id, subject_id, audience, owner_teacher_id, coalesce(grade, '') as grade from course_folders where id = ${folderId} limit 1`;
		if (!folders[0] || !await canEditRow(sql, viewer, folders[0])) throw new Error("Die map bestaat niet.");
	} else if (data.key) folderId = await folderFor(sql, await placeOf(sql, viewer, data.key, data.share));
	if (!folderId) throw new Error("Kies eerst een map.");
	await sql`
      insert into course_files (id, folder_id, name, mime, content, link_url, visible)
      values (${crypto.randomUUID()}, ${folderId}, ${data.file.name}, ${data.file.mime}, ${data.file.content}, '', true)
    `;
});
var setCourseFileVisible_createServerFn_handler = createServerRpc({
	id: "d791b5321f286ae2c415f977bcf9bbd64b7bba516b8a9c7e98e2e8d9c1bc4ad6",
	name: "setCourseFileVisible",
	filename: "src/features/courses/api.ts"
}, (opts) => setCourseFileVisible.__executeServer(opts));
var setCourseFileVisible = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input?.id, 80);
	if (!id) throw new Error("Kies een bestand.");
	return {
		id,
		visible: Boolean(input?.visible)
	};
}).handler(setCourseFileVisible_createServerFn_handler, async ({ context, data }) => {
	const { sql, viewer } = await openDb(context.userId);
	const row = (await sql`
      select d.class_id, d.subject_id, d.audience, d.owner_teacher_id, coalesce(d.grade, '') as grade
      from course_files f join course_folders d on d.id = f.folder_id
      where f.id = ${data.id} limit 1
    `)[0];
	if (!row || !await canEditRow(sql, viewer, row)) throw new Error("Je mag dit bestand niet aanpassen.");
	await sql`update course_files set visible = ${data.visible} where id = ${data.id}`;
});
var setCourseFileWindow_createServerFn_handler = createServerRpc({
	id: "65dd437d0698ef39f4e676183e4c8f5616d601c9b24fddaafb6ab60c67500ec1",
	name: "setCourseFileWindow",
	filename: "src/features/courses/api.ts"
}, (opts) => setCourseFileWindow.__executeServer(opts));
var setCourseFileWindow = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input?.id, 80);
	if (!id) throw new Error("Kies een bestand.");
	const from = input?.visibleFrom ? String(input.visibleFrom) : "";
	const until = input?.visibleUntil ? String(input.visibleUntil) : "";
	if (from && !/^\d{4}-\d{2}-\d{2}$/.test(from)) throw new Error("Kies een geldige begindatum.");
	if (until && !/^\d{4}-\d{2}-\d{2}$/.test(until)) throw new Error("Kies een geldige einddatum.");
	if (from && until && until < from) throw new Error("De einddatum ligt voor de begindatum.");
	return {
		id,
		from,
		until
	};
}).handler(setCourseFileWindow_createServerFn_handler, async ({ context, data }) => {
	const { sql, viewer } = await openDb(context.userId);
	const row = (await sql`
      select d.class_id, d.subject_id, d.audience, d.owner_teacher_id, coalesce(d.grade, '') as grade
      from course_files f join course_folders d on d.id = f.folder_id
      where f.id = ${data.id} limit 1
    `)[0];
	if (!row || !await canEditRow(sql, viewer, row)) throw new Error("Je mag dit bestand niet aanpassen.");
	await sql`update course_files set visible_from = ${data.from || null}, visible_until = ${data.until || null} where id = ${data.id}`;
});
var removeCourseFile_createServerFn_handler = createServerRpc({
	id: "95f5bcd6375dbbb1967c754071ae2090cd5ce445854129654c7c91c7526a0e32",
	name: "removeCourseFile",
	filename: "src/features/courses/api.ts"
}, (opts) => removeCourseFile.__executeServer(opts));
var removeCourseFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(typeof input === "string" ? input : input?.id, 80);
	if (!id) throw new Error("Kies een bestand.");
	return id;
}).handler(removeCourseFile_createServerFn_handler, async ({ context, data }) => {
	const { sql, viewer } = await openDb(context.userId);
	const row = (await sql`
      select d.class_id, d.subject_id, d.audience, d.owner_teacher_id, coalesce(d.grade, '') as grade
      from course_files f join course_folders d on d.id = f.folder_id
      where f.id = ${data} limit 1
    `)[0];
	if (!row || !await canEditRow(sql, viewer, row)) throw new Error("Je mag dit bestand niet verwijderen.");
	await sql`delete from course_files where id = ${data}`;
});
var saveCourseLink_createServerFn_handler = createServerRpc({
	id: "e9d7b4d1fb86b914804c34c3d53f78846e9a3dd921c770236625db811ceb4e27",
	name: "saveCourseLink",
	filename: "src/features/courses/api.ts"
}, (opts) => saveCourseLink.__executeServer(opts));
var saveCourseLink = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 140);
	const url = plain(input.url, 400);
	if (title.length < 2) throw new Error("Geef de link een naam.");
	if (!/^https?:\/\//.test(url)) throw new Error("De link moet met http:// of https:// beginnen.");
	return {
		key: courseKey(input.courseId),
		title,
		url,
		note: plain(input.note, 300),
		share: input.share !== false
	};
}).handler(saveCourseLink_createServerFn_handler, async ({ context, data }) => {
	const { sql, viewer } = await openDb(context.userId);
	const place = await placeOf(sql, viewer, data.key, data.share);
	await sql`
      insert into course_links (id, class_id, subject_id, owner_teacher_id, audience, title, url, note, grade)
      values (${crypto.randomUUID()}, ${place.classId}, ${place.subjectId}, ${place.ownerId}, ${place.audience}, ${data.title}, ${data.url}, ${data.note}, ${place.grade})
    `;
});
var saveCourseTask_createServerFn_handler = createServerRpc({
	id: "f868fe6ceeec65d5516e139d0a4208c188496c49a481edd824c587baaab28c35",
	name: "saveCourseTask",
	filename: "src/features/courses/api.ts"
}, (opts) => saveCourseTask.__executeServer(opts));
var saveCourseTask = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 140);
	if (title.length < 2) throw new Error("Geef de opdracht een titel.");
	if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(input.dueAt ?? "")) throw new Error("Kies een deadline met uur.");
	const maxScore = Number(input.maxScore ?? 20);
	if (!Number.isFinite(maxScore) || maxScore <= 0 || maxScore > 100) throw new Error("De maximumscore ligt tussen 1 en 100.");
	return {
		key: courseKey(input.courseId),
		title,
		instructions: plain(input.instructions, 2e3),
		dueAt: input.dueAt,
		groupWork: Boolean(input.groupWork),
		maxScore,
		file: fileOf(input.fileName, input.fileMime, input.fileBase64),
		share: input.share !== false
	};
}).handler(saveCourseTask_createServerFn_handler, async ({ context, data }) => {
	const { sql, viewer } = await openDb(context.userId);
	const place = await placeOf(sql, viewer, data.key, data.share);
	const classes = place.audience === "shared" ? await classesOf(sql, place.ownerId, place.subjectId, place.grade) : [{
		id: place.classId ?? "",
		name: ""
	}];
	const taskId = crypto.randomUUID();
	let planId = "";
	for (const klas of classes) {
		if (!klas.id) continue;
		const id = crypto.randomUUID();
		if (!planId) planId = id;
		await sql`
        insert into planner_items (id, class_id, title, body, due_on, created_by, kind, occurs_on, homework, link_url, teacher_id)
        values (${id}, ${klas.id}, ${data.title}, ${data.instructions}, ${data.dueAt.slice(0, 10)}, ${context.userId}, 'task', ${data.dueAt.slice(0, 10)}, ${data.instructions}, ${`/vak/${klas.id}~${place.subjectId}`}, ${place.ownerId || viewer.teacherId})
      `;
	}
	await sql`
      insert into course_tasks (id, class_id, subject_id, title, instructions, due_at, group_work, max_score, file_name, file_mime, file_content, planner_item_id, created_by, owner_teacher_id, audience, grade)
      values (${taskId}, ${place.classId}, ${place.subjectId}, ${data.title}, ${data.instructions}, ${data.dueAt}, ${data.groupWork}, ${data.maxScore}, ${data.file?.name ?? ""}, ${data.file?.mime ?? ""}, ${data.file?.content ?? ""}, ${planId || null}, ${context.userId}, ${place.ownerId}, ${place.audience}, ${place.grade})
    `;
});
var handInTask_createServerFn_handler = createServerRpc({
	id: "b60271fc0797f8c6b3e3bb0eea31279eddd686e272356a72ad13b862e1bbdc73",
	name: "handInTask",
	filename: "src/features/courses/api.ts"
}, (opts) => handInTask.__executeServer(opts));
var handInTask = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const file = fileOf(input.fileName, input.fileMime, input.fileBase64);
	if (!file || !plain(input.taskId, 80)) throw new Error("Kies het bestand dat je inlevert.");
	return {
		taskId: plain(input.taskId, 80),
		file
	};
}).handler(handInTask_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await viewerOf(sql, context.userId);
	if (!viewer.studentId) throw new Error("Enkel een leerling kan inleveren.");
	const task = (await sql`
      select id, class_id, subject_id, audience, owner_teacher_id, coalesce(grade, '') as grade, due_at, group_work from course_tasks where id = ${data.taskId} limit 1
    `)[0];
	if (!task || !await canReadRow(sql, viewer, task)) throw new Error("Deze opdracht is niet van jouw klas.");
	const pupil = await sql`select class_id from students where id = ${viewer.studentId} limit 1`;
	if (task.group_work && pupil[0]) {
		const existing = await sql`
        select u.student_id from course_submissions u
        join students s on s.id = u.student_id
        where u.task_id = ${task.id} and s.class_id = ${pupil[0].class_id}
        limit 1
      `;
		if (existing[0] && existing[0].student_id !== viewer.studentId) throw new Error("Een klasgenoot heeft de groepsopdracht al ingeleverd.");
	}
	const late = nowStamp() > task.due_at;
	await sql`
      insert into course_submissions (id, task_id, student_id, file_name, file_mime, file_content, submitted_at, late)
      values (${crypto.randomUUID()}, ${task.id}, ${viewer.studentId}, ${data.file.name}, ${data.file.mime}, ${data.file.content}, ${nowStamp()}, ${late})
      on conflict (task_id, student_id) do update
      set file_name = excluded.file_name, file_mime = excluded.file_mime, file_content = excluded.file_content, submitted_at = excluded.submitted_at, late = excluded.late
    `;
});
var reviewTask_createServerFn_handler = createServerRpc({
	id: "0bb0125b8237b28e15ae0816c07855d0d7e296e65228715dc8dec9f52b3940b3",
	name: "reviewTask",
	filename: "src/features/courses/api.ts"
}, (opts) => reviewTask.__executeServer(opts));
var reviewTask = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const score = input.score === null || input.score === void 0 || input.score === "" ? null : Number(input.score);
	if (score !== null && (!Number.isFinite(score) || score < 0 || score > 100)) throw new Error("Het cijfer klopt niet.");
	return {
		submissionId: plain(input.submissionId, 80),
		feedback: plain(input.feedback, 2e3),
		score,
		file: fileOf(input.fileName, input.fileMime, input.fileBase64)
	};
}).handler(reviewTask_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const row = (await sql`
      select u.id, t.class_id, t.subject_id, t.audience, t.owner_teacher_id, coalesce(t.grade, '') as grade, u.student_id, st.class_id as student_class, t.title, t.max_score, t.group_work, s.name as subject
      from course_submissions u
      join course_tasks t on t.id = u.task_id
      join subjects s on s.id = t.subject_id
      join students st on st.id = u.student_id
      where u.id = ${data.submissionId} limit 1
    `)[0];
	if (!row) throw new Error("Die inzending bestaat niet.");
	const viewer = await viewerOf(sql, context.userId);
	if (!await canEditRow(sql, viewer, row)) throw new Error("Enkel de leerkracht van dit vak kan dit wijzigen.");
	await sql`
      update course_submissions
      set feedback = ${data.feedback}, score = ${data.score}
      where id = ${row.id}
    `;
	if (data.file) await sql`
        update course_submissions
        set return_name = ${data.file.name}, return_mime = ${data.file.mime}, return_content = ${data.file.content}
        where id = ${row.id}
      `;
	if (data.score === null) return;
	const classId = row.student_class || row.class_id;
	const targets = row.group_work && classId ? await sql`select id from students where class_id = ${classId}` : [{ id: row.student_id }];
	const periodId = (await sql`
      select id from evaluation_periods
      where starts_on <= current_date and ends_on >= current_date
      order by starts_on desc limit 1
    `)[0]?.id ?? (await sql`select id from evaluation_periods order by starts_on desc limit 1`)[0]?.id ?? "";
	const assessmentId = `course-${row.id.slice(0, 24)}`;
	if (periodId) await sql`
        insert into assessments (id, class_id, subject_id, teacher_id, period_id, title, kind, max_score, weight, assessed_on)
        values (${assessmentId}, ${classId}, ${row.subject_id}, ${viewer.teacherId ?? row.owner_teacher_id}, ${periodId}, ${row.title}, 'task', ${num(row.max_score) ?? 20}, 1, ${todayIso()})
        on conflict (id) do update set title = excluded.title, max_score = excluded.max_score
      `;
	for (const target of targets) if (periodId) await sql`
          insert into score_entries (id, assessment_id, student_id, score, comment)
          values (${crypto.randomUUID()}, ${assessmentId}, ${target.id}, ${data.score}, ${data.feedback})
          on conflict (assessment_id, student_id) do update set score = excluded.score, comment = excluded.comment, status = '', letter = ''
        `;
	if (periodId) {
		const { recordAudit } = await import("./log-BGFVQZg7.mjs");
		await recordAudit(sql, {
			actorId: context.userId,
			area: "punten",
			action: "taak",
			target: row.subject,
			detail: `${row.title}: ${data.score}/${num(row.max_score) ?? 20}`
		});
	}
});
function questionsOf(value) {
	if (!Array.isArray(value) || value.length === 0 || value.length > 20) throw new Error("Voeg 1 tot 20 vragen toe.");
	return value.map((item, index) => {
		const row = item;
		const prompt = plain(row.prompt, 400);
		if (!prompt) throw new Error(`Vraag ${index + 1} is leeg.`);
		const id = plain(row.id, 40) || `q${index + 1}`;
		if (row.kind === "choice") {
			const choices = (row.choices ?? []).map((choice) => plain(choice, 160)).filter(Boolean).slice(0, 6);
			const correct = Number(row.correct);
			if (choices.length < 2 || !Number.isInteger(correct) || correct < 0 || correct >= choices.length) throw new Error(`Meerkeuzevraag ${index + 1} is onvolledig.`);
			return {
				id,
				kind: "choice",
				prompt,
				choices,
				correct
			};
		}
		if (row.kind === "gap") {
			const answer = plain(row.answer, 120);
			if (!answer) throw new Error(`Invulvraag ${index + 1} heeft geen antwoord.`);
			return {
				id,
				kind: "gap",
				prompt,
				answer
			};
		}
		if (row.kind === "match") {
			const pairs = (row.pairs ?? []).map((pair) => ({
				left: plain(pair.left, 80),
				right: plain(pair.right, 80)
			})).filter((pair) => pair.left && pair.right).slice(0, 6);
			if (pairs.length < 2) throw new Error(`Koppelvraag ${index + 1} heeft minstens twee paren nodig.`);
			return {
				id,
				kind: "match",
				prompt,
				pairs
			};
		}
		if (row.kind === "open") return {
			id,
			kind: "open",
			prompt
		};
		throw new Error(`Vraag ${index + 1} heeft een onbekend type.`);
	});
}
function publicQuestions(questions) {
	return questions.map((question) => {
		if (question.kind === "choice") return {
			...question,
			correct: -1
		};
		if (question.kind === "gap") return {
			...question,
			answer: ""
		};
		if (question.kind === "match") {
			const rights = question.pairs.map((pair) => pair.right).sort(() => Math.random() - .5);
			return {
				...question,
				pairs: question.pairs.map((pair, index) => ({
					left: pair.left,
					right: rights[index] ?? ""
				}))
			};
		}
		return question;
	});
}
function grade(questions, answers) {
	let score = 0;
	let max = 0;
	for (const question of questions) {
		if (question.kind === "open") continue;
		max += 1;
		const given = answers[question.id] ?? "";
		if (question.kind === "choice" && Number(given) === question.correct) score += 1;
		if (question.kind === "gap" && fold(given) === fold(question.answer)) score += 1;
		if (question.kind === "match") {
			const got = given.split("|");
			if (question.pairs.every((pair, index) => fold(got[index] ?? "") === fold(pair.right))) score += 1;
		}
	}
	return {
		score,
		max
	};
}
var saveQuiz_createServerFn_handler = createServerRpc({
	id: "0b93f6a777fbba974d7a0758e7398bcaee28249eab08ce1c7be93ba91c016c1f",
	name: "saveQuiz",
	filename: "src/features/courses/api.ts"
}, (opts) => saveQuiz.__executeServer(opts));
var saveQuiz = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 140);
	if (title.length < 2) throw new Error("Geef de oefening een titel.");
	const mode = input.mode === "exam" ? "exam" : "practice";
	const minutes = input.minutes ? Number(input.minutes) : null;
	if (minutes !== null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 180)) throw new Error("De tijdslimiet ligt tussen 1 en 180 minuten.");
	return {
		key: courseKey(input.courseId),
		title,
		mode,
		minutes,
		questions: questionsOf(input.questions),
		share: input.share !== false
	};
}).handler(saveQuiz_createServerFn_handler, async ({ context, data }) => {
	const { sql, viewer } = await openDb(context.userId);
	const place = await placeOf(sql, viewer, data.key, data.share);
	await sql`
      insert into course_quizzes (id, class_id, subject_id, title, mode, minutes, questions, created_by, owner_teacher_id, audience, grade)
      values (${crypto.randomUUID()}, ${place.classId}, ${place.subjectId}, ${data.title}, ${data.mode}, ${data.minutes}, ${JSON.stringify(data.questions)}, ${context.userId}, ${place.ownerId}, ${place.audience}, ${place.grade})
    `;
});
var getQuiz_createServerFn_handler = createServerRpc({
	id: "d9bcc03baed4c93436b0e5f8c5cc5321b0feebb472cdba6e8a82820bfcbebd52",
	name: "getQuiz",
	filename: "src/features/courses/api.ts"
}, (opts) => getQuiz.__executeServer(opts));
var getQuiz = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((quizId) => plain(quizId, 80)).handler(getQuiz_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const quiz = (await sql`
      select id, class_id, subject_id, audience, owner_teacher_id, coalesce(grade, '') as grade, title, mode, minutes, questions from course_quizzes where id = ${data} limit 1
    `)[0];
	if (!quiz) throw new Error("Deze oefening bestaat niet.");
	const viewer = await viewerOf(sql, context.userId);
	if (!await canReadRow(sql, viewer, quiz)) throw new Error("Je zit niet in dit vak.");
	const questions = questionsOf(JSON.parse(quiz.questions));
	const attempt = (viewer.studentId ? await sql`
          select score, max_score, answers from course_attempts where quiz_id = ${quiz.id} and student_id = ${viewer.studentId} limit 1
        ` : [])[0];
	const canEdit = await canEditRow(sql, viewer, quiz);
	return {
		id: quiz.id,
		title: quiz.title,
		mode: quiz.mode === "exam" ? "exam" : "practice",
		minutes: quiz.minutes,
		canEdit,
		locked: quiz.mode === "exam" && Boolean(attempt),
		questions: canEdit || attempt ? questions : publicQuestions(questions),
		attempt: attempt ? {
			score: num(attempt.score) ?? 0,
			max: num(attempt.max_score) ?? 0,
			answers: JSON.parse(attempt.answers)
		} : null
	};
});
var submitQuiz_createServerFn_handler = createServerRpc({
	id: "b45b01f793bf598fef0b00bbec00db749eac67f1c946f529e3142337cf627db9",
	name: "submitQuiz",
	filename: "src/features/courses/api.ts"
}, (opts) => submitQuiz.__executeServer(opts));
var submitQuiz = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (!plain(input.quizId, 80) || !input.answers || typeof input.answers !== "object") throw new Error("Antwoorden ontbreken.");
	const answers = {};
	for (const [key, value] of Object.entries(input.answers).slice(0, 30)) answers[plain(key, 40)] = plain(value, 500);
	return {
		quizId: plain(input.quizId, 80),
		answers
	};
}).handler(submitQuiz_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await viewerOf(sql, context.userId);
	if (!viewer.studentId) throw new Error("Enkel een leerling maakt de oefening.");
	const quiz = (await sql`
      select id, class_id, subject_id, audience, owner_teacher_id, coalesce(grade, '') as grade, mode, questions from course_quizzes where id = ${data.quizId} limit 1
    `)[0];
	if (!quiz || !await canReadRow(sql, viewer, quiz)) throw new Error("Deze oefening is niet van jouw klas.");
	const prior = await sql`select id from course_attempts where quiz_id = ${quiz.id} and student_id = ${viewer.studentId} limit 1`;
	if (quiz.mode === "exam" && prior[0]) throw new Error("Deze toets kan maar één keer gemaakt worden.");
	const result = grade(questionsOf(JSON.parse(quiz.questions)), data.answers);
	await sql`
      insert into course_attempts (id, quiz_id, student_id, answers, score, max_score)
      values (${crypto.randomUUID()}, ${quiz.id}, ${viewer.studentId}, ${JSON.stringify(data.answers)}, ${result.score}, ${result.max})
      on conflict (quiz_id, student_id) do update
      set answers = excluded.answers, score = excluded.score, max_score = excluded.max_score, finished_at = now()
    `;
	return result;
});
var downloadCourseBlob_createServerFn_handler = createServerRpc({
	id: "ef3fc59cc6da04b9e57c16a6af243ad289b9556d36a9ef02a70418ca1c593cad",
	name: "downloadCourseBlob",
	filename: "src/features/courses/api.ts"
}, (opts) => downloadCourseBlob.__executeServer(opts));
var downloadCourseBlob = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => {
	if (input.kind !== "file" && input.kind !== "task" && input.kind !== "handin" && input.kind !== "return") throw new Error("Onbekend bestand.");
	return {
		kind: input.kind,
		id: plain(input.id, 80)
	};
}).handler(downloadCourseBlob_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const viewer = await viewerOf(sql, context.userId);
	if (data.kind === "file") {
		const row = (await sql`
        select f.name, f.mime, f.content, f.visible, f.visible_from, f.visible_until, d.class_id, d.subject_id, d.audience, d.owner_teacher_id, coalesce(d.grade, '') as grade, d.visible_from as folder_from
        from course_files f join course_folders d on d.id = f.folder_id
        where f.id = ${data.id} limit 1
      `)[0];
		if (!row || !await canReadRow(sql, viewer, row)) throw new Error("Geen toegang.");
		if (Boolean(row.folder_from) && day(row.folder_from) > todayIso() && !await canEditRow(sql, viewer, row)) throw new Error("Deze map is nog verborgen.");
		if (!fileOpen(row, todayIso()) && !await canEditRow(sql, viewer, row)) throw new Error("Dit bestand is nog niet zichtbaar.");
		return {
			name: String(row.name),
			mime: String(row.mime ?? ""),
			content: String(row.content ?? "")
		};
	}
	if (data.kind === "task") {
		const row = (await sql`
        select file_name, file_mime, file_content, class_id, subject_id, audience, owner_teacher_id, coalesce(grade, '') as grade from course_tasks where id = ${data.id} limit 1
      `)[0];
		if (!row || !row.file_name || !await canReadRow(sql, viewer, row)) throw new Error("Geen toegang.");
		return {
			name: String(row.file_name),
			mime: String(row.file_mime ?? ""),
			content: String(row.file_content ?? "")
		};
	}
	const row = (data.kind === "return" ? await sql`
          select u.return_name as name, u.return_mime as mime, u.return_content as content, u.student_id, t.class_id, t.subject_id, t.audience, t.owner_teacher_id, coalesce(t.grade, '') as grade, t.group_work
          from course_submissions u join course_tasks t on t.id = u.task_id
          where u.id = ${data.id} limit 1
        ` : await sql`
          select u.file_name as name, u.file_mime as mime, u.file_content as content, u.student_id, t.class_id, t.subject_id, t.audience, t.owner_teacher_id, coalesce(t.grade, '') as grade, t.group_work
          from course_submissions u join course_tasks t on t.id = u.task_id
          where u.id = ${data.id} limit 1
        `)[0];
	if (!row || !row.name) throw new Error("Geen bestand.");
	const allowed = await canEditRow(sql, viewer, row);
	const classmate = row.group_work && row.class_id ? await inClass(sql, viewer, row.class_id) : false;
	const sameClassGroup = row.group_work && viewer.studentId ? (await sql`
          select s.id from students s
          join students me on me.class_id = s.class_id
          where s.id = ${row.student_id} and me.id = ${viewer.studentId}
          limit 1
        `)[0] : void 0;
	if (allowed || row.student_id === viewer.studentId || classmate || sameClassGroup) return {
		name: String(row.name),
		mime: String(row.mime ?? ""),
		content: String(row.content ?? "")
	};
	throw new Error("Geen toegang.");
});
//#endregion
export { downloadCourseBlob_createServerFn_handler, getCourseRoom_createServerFn_handler, getMyCourses_createServerFn_handler, getQuiz_createServerFn_handler, handInTask_createServerFn_handler, removeCourseFile_createServerFn_handler, reviewTask_createServerFn_handler, saveCourseFile_createServerFn_handler, saveCourseFolder_createServerFn_handler, saveCourseLink_createServerFn_handler, saveCoursePost_createServerFn_handler, saveCourseTask_createServerFn_handler, saveQuiz_createServerFn_handler, setCourseFileVisible_createServerFn_handler, setCourseFileWindow_createServerFn_handler, submitQuiz_createServerFn_handler };

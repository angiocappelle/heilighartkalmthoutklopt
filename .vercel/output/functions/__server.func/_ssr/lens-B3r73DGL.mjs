//#region node_modules/.nitro/vite/services/ssr/assets/lens-B3r73DGL.js
async function readLens(sql, userId) {
	if (!(await sql`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`)[0]) return null;
	const rows = await sql`
    select preview_kind, preview_id from user_settings where user_id = ${userId} limit 1
  `;
	const kind = rows[0]?.preview_kind;
	const personId = rows[0]?.preview_id ?? "";
	if (kind !== "student" && kind !== "teacher" && kind !== "parent" || !personId) return null;
	if (kind === "student") {
		const person = (await sql`
      select s.first_name, s.last_name, s.class_id, c.name as class_name
      from students s
      left join school_classes c on c.id = s.class_id
      where s.id = ${personId}
      limit 1
    `)[0];
		if (!person) {
			await clearLens(sql, userId);
			return null;
		}
		return {
			kind,
			personId,
			name: `${person.first_name} ${person.last_name}`,
			detail: person.class_name ?? "",
			studentId: personId,
			classId: person.class_id
		};
	}
	if (kind === "parent") {
		if (personId.startsWith("leerling:")) {
			const studentId = personId.slice(9);
			const person = (await sql`
        select s.first_name, s.last_name, s.class_id, c.name as class_name
        from students s
        left join school_classes c on c.id = s.class_id
        where s.id = ${studentId}
        limit 1
      `)[0];
			if (!person) {
				await clearLens(sql, userId);
				return null;
			}
			const child = `${person.first_name} ${person.last_name}`;
			return {
				kind,
				personId,
				name: `Ouder van ${child}`,
				detail: person.class_name ?? child,
				studentId,
				classId: person.class_id
			};
		}
		const person = (await sql`
      select g.name, s.first_name, s.last_name, s.class_id, c.name as class_name, s.id as student_id
      from guardians g
      join students s on s.id = g.student_id
      left join school_classes c on c.id = s.class_id
      where g.id = ${personId}
      limit 1
    `)[0];
		if (!person) {
			await clearLens(sql, userId);
			return null;
		}
		const child = `${person.first_name} ${person.last_name}`;
		return {
			kind,
			personId,
			name: person.name || `Ouder van ${child}`,
			detail: person.class_name ? `${child} · ${person.class_name}` : child,
			studentId: person.student_id,
			classId: person.class_id
		};
	}
	const teacher = (await sql`
    select first_name, last_name, code from teachers where id = ${personId} limit 1
  `)[0];
	if (!teacher) {
		await clearLens(sql, userId);
		return null;
	}
	return {
		kind,
		personId,
		name: `${teacher.first_name} ${teacher.last_name}`,
		detail: teacher.code,
		studentId: "",
		classId: null
	};
}
async function clearLens(sql, userId) {
	await sql`update user_settings set preview_kind = '', preview_id = '' where user_id = ${userId}`;
}
//#endregion
export { readLens as t };

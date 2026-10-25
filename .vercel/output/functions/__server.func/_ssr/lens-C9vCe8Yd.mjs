//#region node_modules/.nitro/vite/services/ssr/assets/lens-C9vCe8Yd.js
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
function packFamily(rows) {
	const seen = /* @__PURE__ */ new Map();
	for (const row of rows) if (!seen.has(row.id)) seen.set(row.id, row);
	return [...seen.values()];
}
/** Every child of this parent, including brothers and sisters with the same address. */
async function parentFamily(sql, lens) {
	if (lens.kind !== "parent") return [];
	if (!lens.personId.startsWith("leerling:")) {
		const mine = await sql`
      select email, user_id from guardians where id = ${lens.personId} limit 1
    `;
		const email = mine[0]?.email?.trim().toLowerCase() ?? "";
		const linked = mine[0]?.user_id ?? "";
		if (email || linked) {
			const packed = packFamily(await sql`
        select s.id, s.first_name, s.last_name, s.class_id, c.name as class_name, g.id as guardian_id
        from guardians g
        join students s on s.id = g.student_id
        left join school_classes c on c.id = s.class_id
        where (g.email <> '' and lower(g.email) = ${email})
           or (${linked} <> '' and g.user_id = ${linked})
        order by s.last_name, s.first_name, g.slot
      `);
			if (packed.length > 0) return packed;
		}
	}
	if (!lens.studentId) return [];
	return (await sql`
    select s.id, s.first_name, s.last_name, s.class_id, c.name as class_name
    from students s
    left join school_classes c on c.id = s.class_id
    where s.id = ${lens.studentId}
    limit 1
  `).map((row) => ({
		...row,
		guardian_id: lens.personId
	}));
}
/** Children linked to this login, by account or by the same e-mail. */
async function childrenOfUser(sql, userId) {
	const email = (await sql`select email from "user" where id = ${userId} limit 1`)[0]?.email?.trim().toLowerCase() ?? "";
	return packFamily(await sql`
    select s.id, s.first_name, s.last_name, s.class_id, c.name as class_name, g.id as guardian_id
    from guardians g
    join students s on s.id = g.student_id
    left join school_classes c on c.id = s.class_id
    where g.user_id = ${userId}
       or (${email} <> '' and g.email <> '' and lower(g.email) = ${email})
    order by s.last_name, s.first_name, g.slot
  `);
}
async function clearLens(sql, userId) {
	await sql`update user_settings set preview_kind = '', preview_id = '' where user_id = ${userId}`;
}
//#endregion
export { parentFamily as n, readLens as r, childrenOfUser as t };

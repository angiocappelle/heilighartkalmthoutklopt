import { n as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { t as assertStaffMfa } from "./api-xb0ZIJsp.mjs";
import { r as readLens } from "./lens-C9vCe8Yd.mjs";
import { t as ensureSchoolSchema } from "./schema-DW3vYcTN.mjs";
import { b as statusLabel, d as keepStamp, f as matchPlans, g as plansForSubject, i as contextLine, n as SCHOOL_SCOPE } from "./llinkid-ChelgitT.mjs";
import { o as loadCurriculumPlans } from "./plans-api-JZ90i1Ba.mjs";
import { t as createServerRpc } from "./createServerRpc-CN-evIEF.mjs";
import { contextForClass, contextForSlot, resolveGoalStamps } from "./plan-use-DmIYQA9P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-CJNocnw0.js
async function goalSnapshot(sql, goalId) {
	const row = (await sql`
    select g.id, coalesce(g.plan_id, '') as plan_id,
      coalesce(nullif(g.version_label, ''), nullif(p.version_label, ''), '') as version
    from curriculum_goals g
    left join curriculum_plans p on p.id = g.plan_id and p.school_id = ${SCHOOL_SCOPE}
    where g.id = ${goalId} and g.school_id = ${SCHOOL_SCOPE}
    limit 1
  `)[0];
	if (!row) return null;
	return {
		planId: row.plan_id ?? "",
		version: row.version ?? ""
	};
}
var linkKinds = /* @__PURE__ */ new Set([
	"bordboek",
	"bookwidgets",
	"youtube",
	"web",
	"presentatie",
	"geogebra",
	"andere"
]);
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}
function block(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().slice(0, max);
}
function iso(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
	return value;
}
function linkKind(value) {
	return linkKinds.has(value) ? value : "andere";
}
function audience(value) {
	return value === "staff" ? "staff" : "class";
}
function urlOf(value) {
	const raw = plain(value, 400);
	if (!raw) return "";
	if (/^https:\/\//i.test(raw)) return raw;
	return "";
}
async function whoOf(sql, userId) {
	const lens = await readLens(sql, userId);
	if (lens?.kind === "student" || lens?.kind === "parent") return {
		staff: false,
		family: true,
		admin: false,
		teacherId: null
	};
	const admin = await sql`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
	const teacher = await sql`select id from teachers where user_id = ${userId} limit 1`;
	if (lens?.kind === "teacher") return {
		staff: true,
		family: false,
		admin: false,
		teacherId: lens.personId
	};
	if (admin[0] || teacher[0]) return {
		staff: true,
		family: false,
		admin: Boolean(admin[0]),
		teacherId: teacher[0]?.id ?? null
	};
	return {
		staff: false,
		family: true,
		admin: false,
		teacherId: null
	};
}
var seedGoals = [
	[
		"LLK-1G-TEC-001",
		"1ste graad",
		"Techniek",
		"LD 1.1",
		"Een technisch systeem onderzoeken",
		"Leerlingen onderzoeken een eenvoudig technisch systeem en benoemen de onderdelen.",
		"Technisch proces",
		true
	],
	[
		"LLK-1G-TEC-014",
		"1ste graad",
		"Techniek",
		"LD 1.4",
		"Een probleem oplossen met een ontwerp",
		"Leerlingen doorlopen een beperkt technisch proces: behoefte, idee, uitvoering en test.",
		"Technisch proces",
		true
	],
	[
		"LLK-1G-TEC-022",
		"1ste graad",
		"Techniek",
		"WD 2.1",
		"Materialen kiezen en verantwoorden",
		"Leerlingen vergelijken materialen op sterkte, kost en hergebruik.",
		"Duurzaamheid",
		false
	],
	[
		"LLK-1G-AAR-003",
		"1ste graad",
		"Aardrijkskunde",
		"LD 1.1",
		"Kaart en schaal lezen",
		"Leerlingen situeren een plaats op een kaart van België en Europa.",
		"Ruimtelijk bewustzijn",
		true
	],
	[
		"LLK-1G-AAR-011",
		"1ste graad",
		"Aardrijkskunde",
		"LD 2.2",
		"Reliëf en landschap",
		"Leerlingen beschrijven reliëf, bodem en landgebruik in de eigen omgeving.",
		"Ruimtelijk bewustzijn",
		true
	],
	[
		"LLK-1G-MES-004",
		"1ste graad",
		"Mens en samenleving",
		"LD 1.2",
		"Afspraak en respect",
		"Leerlingen benoemen afspraken in de klas en waarom die er zijn.",
		"Samenleven",
		true
	],
	[
		"LLK-1G-MES-016",
		"1ste graad",
		"Mens en samenleving",
		"LD 3.1",
		"Media en bronnen",
		"Leerlingen onderscheiden een betrouwbare bron van een mening.",
		"Mediawijsheid",
		true
	],
	[
		"LLK-1G-WIS-002",
		"1ste graad",
		"Wiskunde",
		"LD 1.1",
		"Getallen en bewerkingen",
		"Leerlingen rekenen vlot met natuurlijke getallen, breuken en procenten in contexten.",
		"Getallen",
		true
	],
	[
		"LLK-1G-WIS-018",
		"1ste graad",
		"Wiskunde",
		"LD 4.2",
		"Meetkunde in het vlak",
		"Leerlingen tekenen en meten hoeken, driehoeken en cirkels.",
		"Meetkunde",
		true
	],
	[
		"LLK-1G-NED-006",
		"1ste graad",
		"Nederlands",
		"LD 1.3",
		"Een tekst begrijpen",
		"Leerlingen halen de hoofdgedachte en belangrijke details uit een informatieve tekst.",
		"Lezen",
		true
	],
	[
		"LLK-1G-NED-019",
		"1ste graad",
		"Nederlands",
		"LD 3.1",
		"Schrijven voor een lezer",
		"Leerlingen schrijven een korte tekst met een duidelijke opbouw.",
		"Schrijven",
		true
	],
	[
		"LLK-1G-FRA-005",
		"1ste graad",
		"Frans",
		"LD 1.1",
		"Korte boodschap begrijpen",
		"Leerlingen begrijpen een korte, duidelijke Franse boodschap over de klas en het gezin.",
		"Luisteren",
		true
	],
	[
		"LLK-1G-FRA-013",
		"1ste graad",
		"Frans",
		"LD 2.2",
		"Zich voorstellen",
		"Leerlingen stellen zichzelf en hun omgeving voor in eenvoudige zinnen.",
		"Spreken",
		true
	],
	[
		"LLK-1G-ENG-007",
		"1ste graad",
		"Engels",
		"LD 1.2",
		"Everyday listening",
		"Leerlingen begrijpen korte, langzaam gesproken boodschappen over school en vrije tijd.",
		"Luisteren",
		true
	],
	[
		"LLK-1G-ENG-015",
		"1ste graad",
		"Engels",
		"LD 3.1",
		"A short message",
		"Leerlingen schrijven een kort bericht of e-mail met een begroeting en een vraag.",
		"Schrijven",
		true
	],
	[
		"LLK-1G-NAT-008",
		"1ste graad",
		"Natuurwetenschappen",
		"LD 1.1",
		"Waarnemen en meten",
		"Leerlingen doen een eenvoudige waarneming en noteren een meting met eenheid.",
		"Onderzoeken",
		true
	],
	[
		"LLK-1G-NAT-021",
		"1ste graad",
		"Natuurwetenschappen",
		"LD 4.1",
		"Stoffen en mengsels",
		"Leerlingen onderscheiden een zuivere stof en een mengsel in de leefwereld.",
		"Materie",
		true
	],
	[
		"LLK-2G-TEC-009",
		"2de graad",
		"Techniek",
		"LD 2.3",
		"Energie in een systeem",
		"Leerlingen volgen een energieomzetting in een technisch systeem.",
		"Energie",
		true
	],
	[
		"LLK-2G-TEC-027",
		"2de graad",
		"Techniek",
		"WD 3.2",
		"Realiseren en bijsturen",
		"Leerlingen maken een prototype en sturen het bij na een test.",
		"Technisch proces",
		false
	],
	[
		"LLK-2G-AAR-010",
		"2de graad",
		"Aardrijkskunde",
		"LD 2.1",
		"Klimaat en weer",
		"Leerlingen verklaren een klimaatgrafiek en het verschil tussen weer en klimaat.",
		"Ruimtelijk bewustzijn",
		true
	],
	[
		"LLK-2G-AAR-024",
		"2de graad",
		"Aardrijkskunde",
		"LD 5.1",
		"Duurzaam ruimtegebruik",
		"Leerlingen wegen een ingreep in de ruimte af tegen leefbaarheid.",
		"Duurzaamheid",
		true
	],
	[
		"LLK-2G-MES-012",
		"2de graad",
		"Mens en samenleving",
		"LD 2.4",
		"Rechten en plichten",
		"Leerlingen linken een situatie op school aan rechten en plichten.",
		"Samenleven",
		true
	],
	[
		"LLK-2G-WIS-011",
		"2de graad",
		"Wiskunde",
		"LD 3.2",
		"Eerstegraadsvergelijkingen",
		"Leerlingen lossen een eerstegraadsvergelijking op en controleren de oplossing.",
		"Algebra",
		true
	],
	[
		"LLK-2G-WIS-026",
		"2de graad",
		"Wiskunde",
		"WD 6.1",
		"Statistiek in context",
		"Leerlingen lezen een grafiek en benoemen een uitschieter.",
		"Data",
		false
	],
	[
		"LLK-2G-NED-014",
		"2de graad",
		"Nederlands",
		"LD 4.2",
		"Argumenteren",
		"Leerlingen herkennen een standpunt en een argument in een betoog.",
		"Lezen",
		true
	],
	[
		"LLK-2G-FRA-017",
		"2de graad",
		"Frans",
		"LD 3.3",
		"Een gesprek verderzetten",
		"Leerlingen stellen een vervolgvraag en reageren op een antwoord.",
		"Spreken",
		true
	],
	[
		"LLK-2G-ENG-016",
		"2de graad",
		"Engels",
		"LD 4.1",
		"Read for detail",
		"Leerlingen halen concrete informatie uit een langere Engelse tekst.",
		"Lezen",
		true
	],
	[
		"LLK-2G-NAT-020",
		"2de graad",
		"Natuurwetenschappen",
		"LD 3.2",
		"Kracht en beweging",
		"Leerlingen beschrijven een kracht en het effect op een voorwerp.",
		"Fysica",
		true
	],
	[
		"LLK-3G-TEC-023",
		"3de graad",
		"Techniek",
		"LD 4.1",
		"Sturing en automatisatie",
		"Leerlingen leggen een eenvoudige sturing uit met sensor, processor en actuator.",
		"Technisch proces",
		true
	],
	[
		"LLK-3G-TEC-031",
		"3de graad",
		"Techniek",
		"WD 5.2",
		"Keuze en impact",
		"Leerlingen verantwoorden een technische keuze tegenover milieu en gebruiker.",
		"Duurzaamheid",
		false
	],
	[
		"LLK-3G-AAR-025",
		"3de graad",
		"Aardrijkskunde",
		"LD 6.1",
		"Globalisering",
		"Leerlingen tonen hoe een product van grondstof tot consument reist.",
		"Ruimtelijk bewustzijn",
		true
	],
	[
		"LLK-3G-MES-028",
		"3de graad",
		"Mens en samenleving",
		"LD 5.3",
		"Democratie en participatie",
		"Leerlingen beschrijven hoe een besluit in een groep tot stand komt.",
		"Samenleven",
		true
	],
	[
		"LLK-3G-WIS-029",
		"3de graad",
		"Wiskunde",
		"LD 7.1",
		"Functies en grafieken",
		"Leerlingen lezen een functievoorschrift en de bijhorende grafiek.",
		"Algebra",
		true
	],
	[
		"LLK-3G-NED-030",
		"3de graad",
		"Nederlands",
		"LD 6.2",
		"Bronnen verwerken",
		"Leerlingen verwerken twee bronnen in een eigen tekst en vermelden ze.",
		"Schrijven",
		true
	],
	[
		"LLK-3G-FRA-032",
		"3de graad",
		"Frans",
		"LD 5.1",
		"Een standpunt formuleren",
		"Leerlingen geven in het Frans een mening met een korte reden.",
		"Spreken",
		true
	],
	[
		"LLK-3G-ENG-033",
		"3de graad",
		"Engels",
		"LD 6.2",
		"Present a topic",
		"Leerlingen presenteren een vertrouwd onderwerp in het Engels met steekwoorden.",
		"Spreken",
		true
	],
	[
		"LLK-3G-NAT-034",
		"3de graad",
		"Natuurwetenschappen",
		"LD 6.3",
		"Ecosysteem en evenwicht",
		"Leerlingen leggen een verstoring in een ecosysteem uit met een voorbeeld.",
		"Duurzaamheid",
		true
	]
];
async function seedCurriculum(sql) {
	const rows = await sql`select count(*)::int as n from curriculum_goals`;
	if (Number(rows[0]?.n ?? 0) > 0) return;
	for (const [llinkid, graad, vak, doel, titel, omschrijving, rubriek, minimum] of seedGoals) await sql`
      insert into curriculum_goals (
        id, llinkid, leerplan_code, doel_code, titel, omschrijving, vak, graad, sleutelcompetentie, is_minimumdoel,
        source_kind, review_state, school_id
      )
      values (
        ${crypto.randomUUID()}, ${llinkid}, ${"startset, niet officieel"}, ${doel}, ${titel}, ${omschrijving}, ${vak}, ${graad}, ${rubriek}, ${minimum},
        'onbevestigd', 'controle', 'school'
      )
      on conflict (school_id, plan_id, llinkid) do nothing
    `;
}
function chip(row) {
	const flag = row.is_minimumdoel;
	return {
		id: row.id,
		llinkid: row.llinkid,
		doelCode: row.doel_code,
		titel: row.titel,
		omschrijving: row.omschrijving,
		vak: row.vak,
		graad: row.graad,
		rubriek: row.sleutelcompetentie,
		minimum: flag === true || flag === "t" || flag === "true" || flag === 1,
		leerplanCode: row.leerplan_code,
		reviewState: row.review_state === "gecontroleerd" || row.review_state === "vervallen" ? row.review_state : "controle"
	};
}
async function requireStaff(sql, userId) {
	await assertStaffMfa(sql, userId);
	const who = await whoOf(sql, userId);
	if (!who.staff) throw new Error("Enkel leerkrachten en beheerders passen dit aan.");
	return who;
}
async function canTouchSlot(sql, who, slotId) {
	const slot = (await sql`
    select teacher_id, subject_label, class_id, day_of_week, period from schedule_slots where id = ${slotId} limit 1
  `)[0];
	if (!slot) throw new Error("Dit lesuur bestaat niet.");
	if (!who.admin && slot.teacher_id !== who.teacherId) throw new Error("Enkel de leerkracht van dit uur kan dit invullen.");
	return slot;
}
function linksOf(value) {
	if (!Array.isArray(value)) return [];
	return value.slice(0, 30).map((item, index) => {
		const row = item;
		return {
			id: `new-${index}`,
			kind: linkKind(row.kind),
			title: plain(row.title, 140),
			url: urlOf(row.url),
			code: plain(row.code, 40),
			audience: audience(row.audience)
		};
	}).filter((item) => item.title || item.url || item.code);
}
var getLessonPack_createServerFn_handler = createServerRpc({
	id: "bbaf795861e531e3bcf8d1af67c485acc6455f90c49b85cbc904a0d475a102db",
	name: "getLessonPack",
	filename: "src/features/lessons/api.ts"
}, (opts) => getLessonPack.__executeServer(opts));
var getLessonPack = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input?.slotId, 80),
	occursOn: iso(input?.occursOn)
})).handler(getLessonPack_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await seedCurriculum(sql);
	const who = await whoOf(sql, context.userId);
	if (!data.slotId || !data.occursOn) return emptyPack(who.staff);
	const brief = await sql`
      select pupil_text, teacher_note, sheet_id from lesson_briefs where slot_id = ${data.slotId} and occurs_on = ${data.occursOn} limit 1
    `;
	const links = await sql`
      select id, kind, title, url, code, audience from lesson_links
      where slot_id = ${data.slotId} and occurs_on = ${data.occursOn}
      order by sort, title
    `;
	const goals = await sql`
      select g.id, g.llinkid, g.doel_code, g.titel, g.omschrijving, g.vak, g.graad, g.sleutelcompetentie, g.is_minimumdoel, g.leerplan_code
      from lesson_goals lg join curriculum_goals g on g.id = lg.goal_id
      where lg.slot_id = ${data.slotId} and lg.occurs_on = ${data.occursOn}
      order by g.vak, g.doel_code
    `;
	const visibleLinks = links.filter((row) => who.staff || row.audience !== "staff").map((row) => ({
		id: row.id,
		kind: linkKind(row.kind),
		title: row.title,
		url: row.url,
		code: row.code,
		audience: audience(row.audience)
	}));
	return {
		staff: who.staff,
		pupilText: brief[0]?.pupil_text ?? "",
		teacherNote: who.staff ? brief[0]?.teacher_note ?? "" : null,
		sheetId: who.staff ? brief[0]?.sheet_id ?? "" : "",
		links: visibleLinks,
		goals: goals.map(chip)
	};
});
function emptyPack(staff) {
	return {
		staff,
		pupilText: "",
		teacherNote: staff ? "" : null,
		sheetId: "",
		links: [],
		goals: []
	};
}
var saveLessonPack_createServerFn_handler = createServerRpc({
	id: "77a12a05363c3ca63ccca5440fb6764f80d8db321306b053bff4cb800368b00b",
	name: "saveLessonPack",
	filename: "src/features/lessons/api.ts"
}, (opts) => saveLessonPack.__executeServer(opts));
var saveLessonPack = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input.slotId, 80),
	occursOn: iso(input.occursOn),
	pupilText: block(input.pupilText, 4e3),
	teacherNote: block(input.teacherNote, 4e3),
	links: linksOf(input.links),
	goalIds: Array.isArray(input.goalIds) ? input.goalIds.filter((id) => typeof id === "string").slice(0, 24) : []
})).handler(saveLessonPack_createServerFn_handler, async ({ context, data }) => {
	if (!data.slotId || !data.occursOn) throw new Error("Lesuur ontbreekt.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await canTouchSlot(sql, await requireStaff(sql, context.userId), data.slotId);
	await sql`
      insert into lesson_briefs (slot_id, occurs_on, pupil_text, teacher_note)
      values (${data.slotId}, ${data.occursOn}, ${data.pupilText}, ${data.teacherNote})
      on conflict (slot_id, occurs_on) do update set pupil_text = excluded.pupil_text, teacher_note = excluded.teacher_note
    `;
	await sql`delete from lesson_links where slot_id = ${data.slotId} and occurs_on = ${data.occursOn}`;
	let sort = 0;
	for (const link of data.links) {
		await sql`
        insert into lesson_links (id, slot_id, occurs_on, kind, title, url, code, audience, sort)
        values (${crypto.randomUUID()}, ${data.slotId}, ${data.occursOn}, ${link.kind}, ${link.title}, ${link.url}, ${link.code}, ${link.audience}, ${sort})
      `;
		sort += 1;
	}
	const previousGoals = await sql`
      select goal_id, plan_id, plan_version from lesson_goals where slot_id = ${data.slotId} and occurs_on = ${data.occursOn}
    `;
	const kept = new Map(previousGoals.map((row) => [row.goal_id, {
		planId: row.plan_id,
		version: row.plan_version
	}]));
	const slotContext = await contextForSlot(sql, data.slotId);
	if (!slotContext) throw new Error("Dit lesuur hoort niet bij een klas.");
	const freshGoals = await resolveGoalStamps(sql, slotContext, data.goalIds, "throw", [...kept.keys()]);
	await sql`delete from lesson_goals where slot_id = ${data.slotId} and occurs_on = ${data.occursOn}`;
	for (const goal of freshGoals) {
		const stamp = keepStamp(kept.get(goal.id), goal);
		await sql`
        insert into lesson_goals (slot_id, occurs_on, goal_id, plan_id, plan_version)
        values (${data.slotId}, ${data.occursOn}, ${goal.id}, ${stamp.planId}, ${stamp.version})
        on conflict do nothing
      `;
	}
	const line = data.pupilText.split("\n").map((part) => part.trim()).find(Boolean)?.slice(0, 200) ?? "";
	const visible = data.links.find((link) => link.audience === "class" && link.url);
	if (line || visible) {
		const lesson = await sql`
        select id, topic, link_url, class_id from planner_items
        where slot_id = ${data.slotId} and occurs_on = ${data.occursOn} and kind = 'lesson' limit 1
      `;
		if (!lesson[0] && line) {
			const slot = await sql`
          select class_id, teacher_id, subject_label from schedule_slots where id = ${data.slotId} limit 1
        `;
			if (slot[0]) await sql`
            insert into planner_items (id, class_id, title, body, due_on, created_by, kind, slot_id, occurs_on, topic, homework, link_url, teacher_id)
            values (${crypto.randomUUID()}, ${slot[0].class_id}, ${line}, '', ${data.occursOn}, ${context.userId}, 'lesson', ${data.slotId}, ${data.occursOn}, ${line}, '', ${visible?.url ?? ""}, ${slot[0].teacher_id})
          `;
		} else if (lesson[0]) {
			if (!lesson[0].topic.trim() && line) await sql`update planner_items set topic = ${line}, title = ${line} where id = ${lesson[0].id}`;
			if (!lesson[0].link_url.trim() && visible) await sql`update planner_items set link_url = ${visible.url} where id = ${lesson[0].id}`;
		}
	}
});
var searchGoals_createServerFn_handler = createServerRpc({
	id: "5d9c15538a8cf418ef65475bd1c0fcb26db66d35b71d9ff3154ab25447bf1ba5",
	name: "searchGoals",
	filename: "src/features/lessons/api.ts"
}, (opts) => searchGoals.__executeServer(opts));
var searchGoals = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	query: plain(input?.query, 80).toLowerCase(),
	vak: plain(input?.vak, 80),
	graad: plain(input?.graad, 40),
	planId: plain(input?.planId, 80)
})).handler(searchGoals_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await seedCurriculum(sql);
	await requireStaff(sql, context.userId);
	const needle = data.query ? `%${data.query.replace(/[%_\\]/g, "")}%` : "";
	if (data.planId) {
		if (!(await sql`
        select id from curriculum_plans where id = ${data.planId} and school_id = 'school' limit 1
      `)[0]) return [];
	}
	return (await sql`
      select id, llinkid, doel_code, titel, omschrijving, vak, graad, sleutelcompetentie, is_minimumdoel, leerplan_code, review_state
      from curriculum_goals
      where school_id = 'school'
        and (
          (${data.planId} <> '' and plan_id = ${data.planId})
          or (${data.planId} = '' and plan_id = '')
        )
        and (${data.vak} = '' or lower(vak) = lower(${data.vak}))
        and (${data.graad} = '' or lower(graad) = lower(${data.graad}))
        and (
          ${needle} = ''
          or lower(llinkid) like ${needle}
          or lower(doel_code) like ${needle}
          or lower(titel) like ${needle}
          or lower(omschrijving) like ${needle}
          or lower(sleutelcompetentie) like ${needle}
        )
      order by graad, vak, doel_code
      limit 40
    `).map(chip);
});
var goalFilters_createServerFn_handler = createServerRpc({
	id: "49a95bcfb7e2afccf5a939e87e82b6a34ce115526e8659f0f8e966bd14dd1003",
	name: "goalFilters",
	filename: "src/features/lessons/api.ts"
}, (opts) => goalFilters.__executeServer(opts));
var goalFilters = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(goalFilters_createServerFn_handler, async ({ context }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await seedCurriculum(sql);
	const who = await whoOf(sql, context.userId);
	if (!who.staff) return {
		admin: false,
		vakken: [],
		graden: []
	};
	const vakken = await sql`select distinct vak from curriculum_goals where vak <> '' order by vak`;
	const graden = await sql`select distinct graad from curriculum_goals where graad <> '' order by graad`;
	return {
		admin: who.admin,
		vakken: vakken.map((row) => row.vak),
		graden: graden.map((row) => row.graad)
	};
});
var importGoals_createServerFn_handler = createServerRpc({
	id: "43c4a5a5d49d8a9ea2b88ed1dd7e4075b6960eb374ea65e949bff6419caf3e7a",
	name: "importGoals",
	filename: "src/features/lessons/api.ts"
}, (opts) => importGoals.__executeServer(opts));
var importGoals = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ text: typeof input.text === "string" ? input.text.slice(0, 2e5) : "" })).handler(importGoals_createServerFn_handler, async () => {
	throw new Error("Kies een bevestigd leerplan en neem het bestand pas over na het voorbeeld.");
});
var listSheets_createServerFn_handler = createServerRpc({
	id: "335bd359516eeeea50d7c7c24e3f0cefcdc53dce3cd94655b01f6dc3b297faca",
	name: "listSheets",
	filename: "src/features/lessons/api.ts"
}, (opts) => listSheets.__executeServer(opts));
var listSheets = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({ subject: plain(input?.subject, 80) })).handler(listSheets_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const who = await requireStaff(sql, context.userId);
	const rows = await sql`
      select id, subject_label, title, theme, duration from lesson_sheets
      order by subject_label, title
    `;
	const needle = data.subject.toLowerCase();
	return rows.filter((row) => !needle || row.subject_label.toLowerCase().includes(needle) || who.admin).filter((row) => !needle || row.subject_label.toLowerCase() === needle || row.subject_label.toLowerCase().includes(needle)).slice(0, 40);
});
var getSheet_createServerFn_handler = createServerRpc({
	id: "6fe7ddeeaee599f6ec769b6a81c4249c87dac1a0d919cd9da8054265bf660db9",
	name: "getSheet",
	filename: "src/features/lessons/api.ts"
}, (opts) => getSheet.__executeServer(opts));
var getSheet = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(getSheet_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await requireStaff(sql, context.userId);
	return readSheet(sql, data);
});
async function readSheet(sql, id) {
	const sheet = (await sql`
    select id, subject_label, title, theme, duration, start_note, material, instap, instap_min, kern, kern_min, slot_text, slot_min, differentiation, pupil_text, teacher_note, attachments
    from lesson_sheets where id = ${id} limit 1
  `)[0];
	if (!sheet) return null;
	const links = await sql`
    select id, kind, title, url, code, audience from sheet_links where sheet_id = ${id} order by sort
  `;
	const goals = await sql`
    select g.id, g.llinkid, g.doel_code, g.titel, g.omschrijving, g.vak, g.graad, g.sleutelcompetentie, g.is_minimumdoel, g.leerplan_code,
      coalesce(sg.plan_id, '') as plan_id, coalesce(sg.plan_version, '') as plan_version
    from sheet_goals sg join curriculum_goals g on g.id = sg.goal_id
    where sg.sheet_id = ${id}
  `;
	return {
		...sheet,
		links: links.map((row) => ({
			id: row.id,
			kind: linkKind(row.kind),
			title: row.title,
			url: row.url,
			code: row.code,
			audience: audience(row.audience)
		})),
		goals: goals.map((row) => ({
			...chip(row),
			planId: row.plan_id,
			planVersion: row.plan_version
		}))
	};
}
var saveSheet_createServerFn_handler = createServerRpc({
	id: "41acceaaebcfa127f88db03973be9b597a858eecf055f3b6477d6b3a01dfd386",
	name: "saveSheet",
	filename: "src/features/lessons/api.ts"
}, (opts) => saveSheet.__executeServer(opts));
var saveSheet = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: plain(input.id, 80),
	subject: plain(input.subject, 80),
	title: plain(input.title, 160),
	theme: plain(input.theme, 160),
	duration: input.duration === "2" ? "2" : "1",
	startNote: block(input.startNote, 1e3),
	material: block(input.material, 1e3),
	instap: block(input.instap, 2e3),
	instapMin: clampMin(input.instapMin),
	kern: block(input.kern, 4e3),
	kernMin: clampMin(input.kernMin),
	slotText: block(input.slotText, 2e3),
	slotMin: clampMin(input.slotMin),
	differentiation: block(input.differentiation, 2e3),
	pupilText: block(input.pupilText, 4e3),
	teacherNote: block(input.teacherNote, 4e3),
	attachments: block(input.attachments, 2e3),
	links: linksOf(input.links),
	goalIds: Array.isArray(input.goalIds) ? input.goalIds.filter((id) => typeof id === "string").slice(0, 24) : []
})).handler(saveSheet_createServerFn_handler, async ({ context, data }) => {
	if (data.title.length < 2) throw new Error("Geef de lesfiche een titel.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await requireStaff(sql, context.userId);
	const id = data.id || crypto.randomUUID();
	await sql`
      insert into lesson_sheets (
        id, subject_label, title, theme, duration, start_note, material, instap, instap_min, kern, kern_min, slot_text, slot_min,
        differentiation, pupil_text, teacher_note, attachments, owner_id
      ) values (
        ${id}, ${data.subject}, ${data.title}, ${data.theme}, ${data.duration}, ${data.startNote}, ${data.material},
        ${data.instap}, ${data.instapMin}, ${data.kern}, ${data.kernMin}, ${data.slotText}, ${data.slotMin},
        ${data.differentiation}, ${data.pupilText}, ${data.teacherNote}, ${data.attachments}, ${context.userId}
      )
      on conflict (id) do update set
        subject_label = excluded.subject_label, title = excluded.title, theme = excluded.theme, duration = excluded.duration,
        start_note = excluded.start_note, material = excluded.material, instap = excluded.instap, instap_min = excluded.instap_min,
        kern = excluded.kern, kern_min = excluded.kern_min, slot_text = excluded.slot_text, slot_min = excluded.slot_min,
        differentiation = excluded.differentiation, pupil_text = excluded.pupil_text, teacher_note = excluded.teacher_note,
        attachments = excluded.attachments
    `;
	await sql`delete from sheet_links where sheet_id = ${id}`;
	let sort = 0;
	for (const link of data.links) {
		await sql`
        insert into sheet_links (id, sheet_id, kind, title, url, code, audience, sort)
        values (${crypto.randomUUID()}, ${id}, ${link.kind}, ${link.title}, ${link.url}, ${link.code}, ${link.audience}, ${sort})
      `;
		sort += 1;
	}
	const previousSheetGoals = await sql`
      select goal_id, plan_id, plan_version from sheet_goals where sheet_id = ${id}
    `;
	const keptSheet = new Map(previousSheetGoals.map((row) => [row.goal_id, {
		planId: row.plan_id,
		version: row.plan_version
	}]));
	await sql`delete from sheet_goals where sheet_id = ${id}`;
	for (const goalId of data.goalIds) {
		const snap = await goalSnapshot(sql, goalId);
		if (!snap) continue;
		const stamp = keepStamp(keptSheet.get(goalId), snap);
		await sql`insert into sheet_goals (sheet_id, goal_id, plan_id, plan_version) values (${id}, ${goalId}, ${stamp.planId}, ${stamp.version}) on conflict do nothing`;
	}
	return id;
});
function clampMin(value) {
	const n = Math.round(Number(value));
	if (!Number.isFinite(n) || n < 0) return 0;
	return Math.min(n, 120);
}
var attachSheet_createServerFn_handler = createServerRpc({
	id: "871ef2955935352fd57958525bd04d4614bef0e5ef870666fea3fd91d15644ed",
	name: "attachSheet",
	filename: "src/features/lessons/api.ts"
}, (opts) => attachSheet.__executeServer(opts));
var attachSheet = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input.slotId, 80),
	occursOn: iso(input.occursOn),
	sheetId: plain(input.sheetId, 80)
})).handler(attachSheet_createServerFn_handler, async ({ context, data }) => {
	if (!data.slotId || !data.occursOn || !data.sheetId) throw new Error("Kies een lesfiche en een lesuur.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await canTouchSlot(sql, await requireStaff(sql, context.userId), data.slotId);
	const sheet = await readSheet(sql, data.sheetId);
	if (!sheet) throw new Error("Die lesfiche bestaat niet.");
	await sql`
      insert into lesson_briefs (slot_id, occurs_on, pupil_text, teacher_note, sheet_id)
      values (${data.slotId}, ${data.occursOn}, ${sheet.pupil_text}, ${sheet.teacher_note}, ${sheet.id})
      on conflict (slot_id, occurs_on) do update set
        pupil_text = excluded.pupil_text, teacher_note = excluded.teacher_note, sheet_id = excluded.sheet_id
    `;
	await sql`delete from lesson_links where slot_id = ${data.slotId} and occurs_on = ${data.occursOn}`;
	let sort = 0;
	for (const link of sheet.links) {
		await sql`
        insert into lesson_links (id, slot_id, occurs_on, kind, title, url, code, audience, sort)
        values (${crypto.randomUUID()}, ${data.slotId}, ${data.occursOn}, ${link.kind}, ${link.title}, ${link.url}, ${link.code}, ${link.audience}, ${sort})
      `;
		sort += 1;
	}
	const slotContext = await contextForSlot(sql, data.slotId);
	await sql`delete from lesson_goals where slot_id = ${data.slotId} and occurs_on = ${data.occursOn}`;
	if (slotContext) {
		const allowed = new Set((await resolveGoalStamps(sql, slotContext, sheet.goals.map((goal) => goal.id), "skip")).map((goal) => goal.id));
		for (const goal of sheet.goals) {
			if (!allowed.has(goal.id)) continue;
			await sql`insert into lesson_goals (slot_id, occurs_on, goal_id, plan_id, plan_version) values (${data.slotId}, ${data.occursOn}, ${goal.id}, ${goal.planId}, ${goal.planVersion}) on conflict do nothing`;
		}
	}
	const topic = sheet.title.slice(0, 200);
	const found = await sql`select id from planner_items where slot_id = ${data.slotId} and occurs_on = ${data.occursOn} and kind = 'lesson' limit 1`;
	if (found[0]) await sql`update planner_items set topic = ${topic}, title = ${topic} where id = ${found[0].id} and topic = ''`;
});
var copyChoices_createServerFn_handler = createServerRpc({
	id: "b7ab89a22f69f156c95c03d85001f9947986a27d816eb16c21755febb679bd60",
	name: "copyChoices",
	filename: "src/features/lessons/api.ts"
}, (opts) => copyChoices.__executeServer(opts));
var copyChoices = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input?.slotId, 80),
	occursOn: iso(input?.occursOn)
})).handler(copyChoices_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const who = await requireStaff(sql, context.userId);
	if (!data.slotId || !data.occursOn) return {
		className: "",
		subject: "",
		day: 0,
		period: 0,
		targets: []
	};
	const slot = await canTouchSlot(sql, who, data.slotId);
	const peers = await sql`
      select s.id, s.class_id, c.name as class_name, s.subject_label, s.day_of_week, s.period
      from schedule_slots s
      join school_classes c on c.id = s.class_id
      where lower(s.subject_label) = lower(${slot.subject_label})
        and (${who.admin} or s.teacher_id = ${who.teacherId})
        and c.closed_on = ''
      order by c.name, s.day_of_week, s.period
    `;
	const classIds = [...new Set(peers.map((peer) => peer.class_id))];
	const extras = who.teacherId && classIds.length > 0 ? await sql`
          select s.id, s.class_id, c.name as class_name, s.subject_label, s.day_of_week, s.period
          from schedule_slots s
          join school_classes c on c.id = s.class_id
          where s.teacher_id = ${who.teacherId}
            and s.class_id = any(${classIds})
            and lower(s.subject_label) <> lower(${slot.subject_label})
            and c.closed_on = ''
          order by c.name, s.subject_label, s.day_of_week, s.period
        ` : [];
	const seen = new Set(peers.map((peer) => peer.id));
	const slots = [...peers, ...extras.filter((peer) => !seen.has(peer.id))];
	const monday = weekMondayIso(data.occursOn);
	const last = addDaysIso(monday, 46);
	const briefs = slots.length === 0 ? [] : await sql`
      select slot_id, occurs_on::text as occurs_on
      from lesson_briefs
      where slot_id = any(${slots.map((peer) => peer.id)})
        and occurs_on between ${data.occursOn} and ${last}
        and pupil_text <> ''
    `;
	const filled = new Set(briefs.map((row) => `${row.slot_id}|${String(row.occurs_on).slice(0, 10)}`));
	const targets = [];
	for (let week = 0; week < 6; week += 1) {
		const weekStart = addDaysIso(monday, week * 7);
		const weekLabel = week === 0 ? "Deze week" : week === 1 ? "Volgende week" : `Week van ${nlDate(weekStart)}`;
		for (const peer of slots) {
			const day = Number(peer.day_of_week);
			const occursOn = addDaysIso(weekStart, day - 1);
			const self = peer.id === data.slotId && occursOn === data.occursOn;
			const past = !self && occursOn < data.occursOn;
			const sameSubject = peer.subject_label.trim().toLowerCase() === slot.subject_label.trim().toLowerCase();
			const kind = peer.id === data.slotId ? "same" : !sameSubject ? "other" : peer.class_id === slot.class_id ? "hour" : "parallel";
			targets.push({
				slotId: peer.id,
				occursOn,
				label: `${peer.class_name} · ${peer.subject_label} · ${dayName(day)} uur ${Number(peer.period)} · ${nlDate(occursOn)}`,
				week: weekLabel,
				weekStart,
				kind,
				filled: filled.has(`${peer.id}|${occursOn}`),
				day,
				period: Number(peer.period),
				className: peer.class_name,
				subject: peer.subject_label,
				self,
				past
			});
		}
	}
	return {
		className: peers.find((peer) => peer.id === data.slotId)?.class_name ?? "",
		subject: slot.subject_label,
		day: Number(slot.day_of_week),
		period: Number(slot.period),
		targets
	};
});
function addDaysIso(isoDate, count) {
	const [year, month, day] = isoDate.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, day + count)).toISOString().slice(0, 10);
}
function weekMondayIso(isoDate) {
	const [year, month, day] = isoDate.split("-").map(Number);
	const date = new Date(Date.UTC(year, month - 1, day));
	const dow = date.getUTCDay() || 7;
	date.setUTCDate(date.getUTCDate() - (dow - 1));
	return date.toISOString().slice(0, 10);
}
function nlDate(isoDate) {
	const [year, month, day] = isoDate.split("-").map(Number);
	return new Intl.DateTimeFormat("nl-BE", {
		day: "numeric",
		month: "short",
		timeZone: "UTC"
	}).format(new Date(Date.UTC(year, month - 1, day)));
}
function dayName(day) {
	return [
		"",
		"ma",
		"di",
		"wo",
		"do",
		"vr"
	][day] ?? "";
}
var copyLesson_createServerFn_handler = createServerRpc({
	id: "a086a9d32bfe24daa2c85a574d6952b5cac430d5b6031389fd849bec882b80b4",
	name: "copyLesson",
	filename: "src/features/lessons/api.ts"
}, (opts) => copyLesson.__executeServer(opts));
var copyLesson = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	slotId: plain(input.slotId, 80),
	occursOn: iso(input.occursOn),
	targets: (Array.isArray(input.targets) ? input.targets : []).slice(0, 48).map((item) => ({
		slotId: plain(item.slotId, 80),
		occursOn: iso(item.occursOn)
	})).filter((item) => item.slotId && item.occursOn),
	onlyEmpty: input.onlyEmpty === true,
	parts: {
		pupil: input.parts?.pupil !== false,
		teacher: input.parts?.teacher !== false,
		links: input.parts?.links !== false,
		goals: input.parts?.goals !== false,
		sheet: input.parts?.sheet !== false,
		files: input.parts?.files !== false,
		agenda: input.parts?.agenda !== false,
		marks: input.parts?.marks !== false
	}
})).handler(copyLesson_createServerFn_handler, async ({ context, data }) => {
	if (!data.slotId || !data.occursOn || data.targets.length === 0) throw new Error("Kies minstens één lesblok.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	const who = await requireStaff(sql, context.userId);
	await canTouchSlot(sql, who, data.slotId);
	const brief = await sql`
      select pupil_text, teacher_note, sheet_id from lesson_briefs where slot_id = ${data.slotId} and occurs_on = ${data.occursOn} limit 1
    `;
	const links = data.parts.links ? await sql`
          select kind, title, url, code, audience from lesson_links where slot_id = ${data.slotId} and occurs_on = ${data.occursOn} order by sort
        ` : [];
	const goals = data.parts.goals ? await sql`select goal_id, plan_id, plan_version from lesson_goals where slot_id = ${data.slotId} and occurs_on = ${data.occursOn}` : [];
	const lesson = await sql`
      select id, topic, homework, class_id, teacher_id, title from planner_items
      where slot_id = ${data.slotId} and occurs_on = ${data.occursOn} and kind = 'lesson' limit 1
    `;
	const files = data.parts.files && lesson[0] ? await sql`select name, mime, content from planner_files where item_id = ${lesson[0].id}` : [];
	const topic = lesson[0]?.topic || (brief[0]?.pupil_text.split("\n").map((part) => part.trim()).find(Boolean)?.slice(0, 200) ?? "");
	const homework = lesson[0]?.homework ?? "";
	const marks = data.parts.marks ? await sql`
          select id, title, body, kind, scale, link_url from planner_items
          where slot_id = ${data.slotId} and occurs_on = ${data.occursOn} and kind in ('task', 'test')
        ` : [];
	const markGoals = marks.length === 0 ? [] : await sql`
          select item_id, goal_id, plan_id, plan_version from item_goals where item_id = any(${marks.map((mark) => mark.id)}::text[])
        `;
	let saved = 0;
	let dropped = 0;
	for (const target of data.targets) {
		if (target.slotId === data.slotId && target.occursOn === data.occursOn) continue;
		await canTouchSlot(sql, who, target.slotId);
		const current = await sql`
        select pupil_text, teacher_note, sheet_id from lesson_briefs where slot_id = ${target.slotId} and occurs_on = ${target.occursOn} limit 1
      `;
		if (data.onlyEmpty && (current[0]?.pupil_text ?? "").trim()) continue;
		const pupil = data.parts.pupil ? brief[0]?.pupil_text ?? "" : current[0]?.pupil_text ?? "";
		const teacher = data.parts.teacher ? brief[0]?.teacher_note ?? "" : current[0]?.teacher_note ?? "";
		const sheetId = data.parts.sheet ? brief[0]?.sheet_id ?? "" : current[0]?.sheet_id ?? "";
		await sql`
        insert into lesson_briefs (slot_id, occurs_on, pupil_text, teacher_note, sheet_id)
        values (${target.slotId}, ${target.occursOn}, ${pupil}, ${teacher}, ${sheetId})
        on conflict (slot_id, occurs_on) do update set pupil_text = excluded.pupil_text, teacher_note = excluded.teacher_note, sheet_id = excluded.sheet_id
      `;
		if (data.parts.links) {
			await sql`delete from lesson_links where slot_id = ${target.slotId} and occurs_on = ${target.occursOn}`;
			let sort = 0;
			for (const link of links) {
				await sql`
            insert into lesson_links (id, slot_id, occurs_on, kind, title, url, code, audience, sort)
            values (${crypto.randomUUID()}, ${target.slotId}, ${target.occursOn}, ${link.kind}, ${link.title}, ${link.url}, ${link.code}, ${link.audience}, ${sort})
          `;
				sort += 1;
			}
		}
		if (data.parts.goals) {
			const targetContext = await contextForSlot(sql, target.slotId);
			const allowed = targetContext ? new Set((await resolveGoalStamps(sql, targetContext, goals.map((goal) => goal.goal_id), "skip")).map((goal) => goal.id)) : /* @__PURE__ */ new Set();
			await sql`delete from lesson_goals where slot_id = ${target.slotId} and occurs_on = ${target.occursOn}`;
			for (const goal of goals) {
				if (!allowed.has(goal.goal_id)) {
					dropped += 1;
					continue;
				}
				await sql`insert into lesson_goals (slot_id, occurs_on, goal_id, plan_id, plan_version) values (${target.slotId}, ${target.occursOn}, ${goal.goal_id}, ${goal.plan_id}, ${goal.plan_version}) on conflict do nothing`;
			}
		}
		if (data.parts.agenda || data.parts.files) {
			const slotRow = await sql`
          select class_id, teacher_id, subject_label from schedule_slots where id = ${target.slotId} limit 1
        `;
			const found = await sql`select id from planner_items where slot_id = ${target.slotId} and occurs_on = ${target.occursOn} and kind = 'lesson' limit 1`;
			const itemId = found[0]?.id ?? crypto.randomUUID();
			if (!found[0] && slotRow[0] && (data.parts.agenda ? topic || homework : files.length > 0)) await sql`
            insert into planner_items (id, class_id, title, body, due_on, created_by, kind, slot_id, occurs_on, topic, homework, teacher_id)
            values (${itemId}, ${slotRow[0].class_id}, ${topic || slotRow[0].subject_label}, ${homework}, ${target.occursOn}, ${context.userId}, 'lesson', ${target.slotId}, ${target.occursOn}, ${data.parts.agenda ? topic : ""}, ${data.parts.agenda ? homework : ""}, ${slotRow[0].teacher_id})
          `;
			else if (found[0] && data.parts.agenda) await sql`update planner_items set topic = ${topic}, homework = ${homework}, title = ${topic || lesson[0]?.title || ""} where id = ${itemId}`;
			if (data.parts.files && (found[0] || files.length > 0)) {
				await sql`delete from planner_files where item_id = ${itemId}`;
				for (const file of files) await sql`insert into planner_files (id, item_id, name, mime, content) values (${crypto.randomUUID()}, ${itemId}, ${file.name}, ${file.mime}, ${file.content})`;
			}
		}
		if (marks.length > 0) {
			const slotRow = await sql`
          select class_id, teacher_id from schedule_slots where id = ${target.slotId} limit 1
        `;
			for (const mark of marks) {
				if ((await sql`
            select id from planner_items
            where slot_id = ${target.slotId} and occurs_on = ${target.occursOn} and kind = ${mark.kind} and title = ${mark.title}
            limit 1
          `)[0] || !slotRow[0]) continue;
				const itemId = crypto.randomUUID();
				await sql`
            insert into planner_items (id, class_id, title, body, due_on, created_by, kind, scale, slot_id, occurs_on, link_url, teacher_id)
            values (${itemId}, ${slotRow[0].class_id}, ${mark.title}, ${mark.body}, ${target.occursOn}, ${context.userId}, ${mark.kind}, ${mark.scale}, ${target.slotId}, ${target.occursOn}, ${mark.link_url}, ${slotRow[0].teacher_id})
          `;
				const targetContext = await contextForSlot(sql, target.slotId);
				const markIds = markGoals.filter((row) => row.item_id === mark.id).map((row) => row.goal_id);
				const allowed = targetContext ? new Set((await resolveGoalStamps(sql, targetContext, markIds, "skip")).map((goal) => goal.id)) : /* @__PURE__ */ new Set();
				for (const goal of markGoals.filter((row) => row.item_id === mark.id)) {
					if (!allowed.has(goal.goal_id)) {
						dropped += 1;
						continue;
					}
					await sql`insert into item_goals (item_id, goal_id, plan_id, plan_version) values (${itemId}, ${goal.goal_id}, ${goal.plan_id}, ${goal.plan_version}) on conflict do nothing`;
				}
			}
		}
		saved += 1;
	}
	const skipped = data.targets.length - saved;
	const base = skipped > 0 ? `${saved} lesmomenten ingevuld. ${skipped} al ingevuld en overgeslagen.` : `${saved} lesmomenten ingevuld.`;
	return dropped > 0 ? `${base} ${dropped} doelen niet gekopieerd: het leerplan past niet bij die klas.` : base;
});
var getItemGoals_createServerFn_handler = createServerRpc({
	id: "50fdafd432bc0ad42647be068f904217fb891b6af0297c725b817a798a96616e",
	name: "getItemGoals",
	filename: "src/features/lessons/api.ts"
}, (opts) => getItemGoals.__executeServer(opts));
var getItemGoals = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((itemId) => plain(itemId, 80)).handler(getItemGoals_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await requireStaff(sql, context.userId);
	if (!data) return [];
	return (await sql`select goal_id from item_goals where item_id = ${data}`).map((row) => row.goal_id);
});
var setItemGoals_createServerFn_handler = createServerRpc({
	id: "1a8af6c1095992ba2195ac66c2c888ee90aece4ea5124af8e393ab5a20cf1b26",
	name: "setItemGoals",
	filename: "src/features/lessons/api.ts"
}, (opts) => setItemGoals.__executeServer(opts));
var setItemGoals = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	itemId: plain(input.itemId, 80),
	goalIds: Array.isArray(input.goalIds) ? input.goalIds.filter((id) => typeof id === "string").slice(0, 24) : []
})).handler(setItemGoals_createServerFn_handler, async ({ context, data }) => {
	if (!data.itemId) throw new Error("Evaluatie ontbreekt.");
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await requireStaff(sql, context.userId);
	const planner = await sql`
      select class_id, slot_id from planner_items where id = ${data.itemId} limit 1
    `;
	const assessment = planner[0] ? [] : await sql`select class_id, subject_id from assessments where id = ${data.itemId} limit 1`;
	const lesson = planner[0]?.slot_id ? await contextForSlot(sql, planner[0].slot_id) : planner[0] ? await contextForClass(sql, planner[0].class_id, "", "") : assessment[0] ? await contextForClass(sql, assessment[0].class_id, assessment[0].subject_id, "") : null;
	if (!lesson) throw new Error("Die evaluatie hoort niet bij een klas.");
	const previous = await sql`
      select goal_id, plan_id, plan_version from item_goals where item_id = ${data.itemId}
    `;
	const kept = new Map(previous.map((row) => [row.goal_id, {
		planId: row.plan_id,
		version: row.plan_version
	}]));
	const fresh = await resolveGoalStamps(sql, lesson, data.goalIds, "throw", [...kept.keys()]);
	await sql`delete from item_goals where item_id = ${data.itemId}`;
	for (const goal of fresh) {
		const stamp = keepStamp(kept.get(goal.id), goal);
		await sql`insert into item_goals (item_id, goal_id, plan_id, plan_version) values (${data.itemId}, ${goal.id}, ${stamp.planId}, ${stamp.version}) on conflict do nothing`;
	}
});
var getCoverage_createServerFn_handler = createServerRpc({
	id: "36c5135c3476c23fc90a7937ac7cdfcf5e37a7d4e8e19a3b238adbdbb43c7277",
	name: "getCoverage",
	filename: "src/features/lessons/api.ts"
}, (opts) => getCoverage.__executeServer(opts));
var getCoverage = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	subject: plain(input?.subject, 80),
	className: plain(input?.className, 40),
	planId: plain(input?.planId, 80)
})).handler(getCoverage_createServerFn_handler, async ({ context, data }) => {
	await ensureSchoolSchema();
	const { getSql } = await import("./db-gHEWrOfd.mjs").then((n) => n.t).then((n) => n.t);
	const sql = await getSql();
	await seedCurriculum(sql);
	await requireStaff(sql, context.userId);
	const subjects = await sql`select id from subjects where lower(name) = lower(${data.subject}) limit 1`;
	const plans = await loadCurriculumPlans(sql);
	const subjectPlans = plansForSubject(plans, {
		schoolId: SCHOOL_SCOPE,
		subjectId: subjects[0]?.id ?? "",
		subjectName: data.subject
	});
	let chosenIds = [];
	let needsChoice = false;
	let menu = subjectPlans;
	let note = "Deze doelen zijn een startset. Ze zijn niet officieel gecontroleerd.";
	const labelOf = (plan) => statusLabel(plan.goalCount === 0 ? "bron" : plan.status === "gecontroleerd" ? "gecontroleerd" : "controle", plan.versionLabel);
	if (data.className) {
		const classes = await sql`select id from school_classes where name = ${data.className} and closed_on = '' limit 1`;
		const lesson = classes[0] ? await contextForClass(sql, classes[0].id, subjects[0]?.id ?? "", data.subject) : null;
		if (!lesson) note = "Die klas staat niet in de administratie. Onderstaande startset is niet officieel gecontroleerd.";
		else {
			const hit = matchPlans(plans, lesson);
			if (hit.kind === "one") {
				chosenIds = [hit.plan.id];
				menu = [hit.plan];
				note = `${hit.plan.title}. ${labelOf(hit.plan)}`;
			} else if (hit.kind === "many") {
				needsChoice = true;
				menu = hit.plans;
				const chosen = hit.plans.find((plan) => plan.id === data.planId);
				chosenIds = chosen ? [chosen.id] : [];
				note = chosen ? `${chosen.title}. ${labelOf(chosen)}` : "Meerdere leerplannen passen bij deze klas. Kies er één. Klopt gokt niet.";
			} else {
				menu = [];
				note = "Geen leerplan voor deze klas. De startset hieronder is niet officieel gecontroleerd.";
			}
		}
	} else if (subjectPlans.length > 1) {
		needsChoice = true;
		menu = subjectPlans;
		const chosen = subjectPlans.find((plan) => plan.id === data.planId);
		chosenIds = chosen ? [chosen.id] : [];
		note = chosen ? `${chosen.title}. ${labelOf(chosen)}` : "Meerdere leerplannen voor dit vak. Kies er één, of kies eerst een klas.";
	} else if (subjectPlans.length === 1) {
		chosenIds = [subjectPlans[0].id];
		menu = subjectPlans;
		note = `${subjectPlans[0].title}. ${labelOf(subjectPlans[0])} Kies een klas als de graad of richting uitmaakt.`;
	}
	const goals = needsChoice && chosenIds.length === 0 ? [] : await sql`
          select id, llinkid, doel_code, titel, graad, is_minimumdoel from curriculum_goals
          where school_id = ${SCHOOL_SCOPE}
            and lower(vak) = lower(${data.subject})
            and (${chosenIds.length} = 0 or plan_id = any(${chosenIds}::text[]))
            and (${chosenIds.length} > 0 or plan_id = '')
          order by graad, doel_code
        `;
	const lessonRows = await sql`
      select lg.goal_id, count(distinct lg.slot_id || lg.occurs_on::text)::int as n
      from lesson_goals lg
      join schedule_slots s on s.id = lg.slot_id
      join school_classes c on c.id = s.class_id
      where lower(s.subject_label) = lower(${data.subject})
        and (${data.className} = '' or c.name = ${data.className})
      group by lg.goal_id
    `;
	const testRows = await sql`
      select ig.goal_id, count(distinct ig.item_id)::int as n
      from item_goals ig
      left join planner_items p on p.id = ig.item_id
      left join assessments a on a.id = ig.item_id
      left join school_classes c on c.id = coalesce(p.class_id, a.class_id)
      where (${data.className} = '' or c.name = ${data.className})
      group by ig.goal_id
    `;
	const lessons = new Map(lessonRows.map((row) => [row.goal_id, Number(row.n)]));
	const tests = new Map(testRows.map((row) => [row.goal_id, Number(row.n)]));
	return {
		note,
		needsChoice,
		plans: menu.map((plan) => ({
			id: plan.id,
			title: plan.title,
			context: contextLine(plan)
		})),
		rows: goals.map((goal) => {
			const planned = lessons.get(goal.id) ?? 0;
			const evaluated = tests.get(goal.id) ?? 0;
			const tone = planned > 0 && evaluated > 0 ? "groen" : planned > 0 ? "oranje" : "grijs";
			return {
				id: goal.id,
				llinkid: goal.llinkid,
				doelCode: goal.doel_code,
				titel: goal.titel,
				graad: goal.graad,
				minimum: goal.is_minimumdoel === true || goal.is_minimumdoel === "t",
				planned,
				evaluated,
				tone
			};
		})
	};
});
//#endregion
export { attachSheet_createServerFn_handler, copyChoices_createServerFn_handler, copyLesson_createServerFn_handler, getCoverage_createServerFn_handler, getItemGoals_createServerFn_handler, getLessonPack_createServerFn_handler, getSheet_createServerFn_handler, goalFilters_createServerFn_handler, importGoals_createServerFn_handler, listSheets_createServerFn_handler, saveLessonPack_createServerFn_handler, saveSheet_createServerFn_handler, searchGoals_createServerFn_handler, setItemGoals_createServerFn_handler };

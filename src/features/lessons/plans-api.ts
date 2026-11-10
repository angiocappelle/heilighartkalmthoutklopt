import { createServerFn } from "@tanstack/react-start";
import { requireAdmin } from "@/features/admin/access";
import { ensureSchoolSchema } from "@/features/profile/schema";
import { readLens } from "@/features/preview/lens";
import type { Sql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import {
  SCHOOL_SCOPE,
  OFFICIAL_SYNC,
  contextLine,
  decidePlan,
  finaliteitKey,
  foldText,
  graadKey,
  graadLabel,
  matchPlans,
  officialSourceUrl,
  parseGoalFile,
  plansForSchool,
  plansForSubject,
  previewGoalImport,
  acceptedDrafts,
  shown,
  statusAfterImport,
  statusLabel,
  stroomKey,
  subjectStatusText,
  suggestPlans,
  type PlanStatus,
  type ReviewState,
  type StoredPlan,
} from "@/features/lessons/llinkid";

function plain(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

function day(value: unknown, label: string): string {
  const text = plain(value, 10);
  if (!text) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) throw new Error(`${label} is geen datum. Laat leeg als die onbekend is.`);
  return text;
}

function flag(value: unknown): boolean {
  return value === true || value === "t" || value === "true" || value === 1;
}

function statusOf(value: string): PlanStatus {
  if (value === "gecontroleerd" || value === "controle") return value;
  return "bron";
}

type PlanRow = {
  id: string;
  school_id: string;
  subject_id: string;
  subject_name: string;
  graad: string;
  stroom: string;
  finaliteit: string;
  richting: string;
  title: string;
  plan_code: string;
  version_label: string;
  valid_from: string;
  valid_until: string;
  source_url: string;
  status: string;
  confirmed_by: string;
  confirmed_name: string;
  confirmed_at: string | Date;
  superseded_by: string;
  active: unknown;
  goal_count?: number | string;
};

function toPlan(row: PlanRow): StoredPlan {
  return {
    id: row.id,
    schoolId: row.school_id,
    subjectId: row.subject_id,
    subjectName: row.subject_name,
    graad: row.graad,
    stroom: row.stroom,
    finaliteit: row.finaliteit,
    richting: row.richting,
    title: row.title,
    planCode: row.plan_code,
    versionLabel: row.version_label,
    validFrom: row.valid_from,
    validUntil: row.valid_until,
    sourceUrl: row.source_url,
    status: statusOf(row.status),
    active: flag(row.active),
    supersededBy: row.superseded_by,
    goalCount: Number(row.goal_count ?? 0),
  };
}

export async function loadCurriculumPlans(sql: Sql): Promise<StoredPlan[]> {
  const rows = await sql<PlanRow>`
    select p.id, p.school_id, p.subject_id, p.subject_name, p.graad, p.stroom, p.finaliteit, p.richting,
      p.title, p.plan_code, p.version_label, p.valid_from, p.valid_until, p.source_url, p.status,
      p.confirmed_by, p.confirmed_name, p.confirmed_at, p.superseded_by, p.active,
      (select count(*) from curriculum_goals g where g.plan_id = p.id and g.school_id = p.school_id) as goal_count
    from curriculum_plans p
    where p.school_id = ${SCHOOL_SCOPE}
    order by p.subject_name, p.graad, p.confirmed_at
  `;
  return plansForSchool(rows.map(toPlan), SCHOOL_SCOPE);
}

async function assertStaff(sql: Sql, userId: string) {
  const lens = await readLens(sql, userId);
  if (lens?.kind === "student" || lens?.kind === "parent") throw new Error("Enkel leerkrachten en beheerders zien dit.");
  const admin = await sql<{ user_id: string }>`select user_id from staff_roles where user_id = ${userId} and role = 'admin' limit 1`;
  const teacher = await sql<{ id: string }>`select id from teachers where user_id = ${userId} limit 1`;
  if (lens?.kind === "teacher" || admin[0] || teacher[0]) return;
  throw new Error("Enkel leerkrachten en beheerders zien dit.");
}

export type PlanCard = {
  id: string;
  subjectId: string;
  subjectName: string;
  title: string;
  planCode: string;
  versionLabel: string;
  validFrom: string;
  validUntil: string;
  sourceUrl: string;
  status: PlanStatus;
  statusText: string;
  context: string;
  active: boolean;
  goalCount: number;
  confirmedName: string;
  confirmedAt: string;
  versionKnown: boolean;
  periodKnown: boolean;
  graad: string;
  stroom: string;
  finaliteit: string;
  richting: string;
};

function card(plan: StoredPlan, confirmedName: string, confirmedAt: string): PlanCard {
  const linkStatus = plan.goalCount === 0 ? "bron" : plan.status === "gecontroleerd" ? "gecontroleerd" : "controle";
  return {
    id: plan.id,
    subjectId: plan.subjectId,
    subjectName: plan.subjectName,
    title: plan.title,
    planCode: plan.planCode,
    versionLabel: plan.versionLabel,
    validFrom: plan.validFrom,
    validUntil: plan.validUntil,
    sourceUrl: plan.sourceUrl,
    status: plan.active ? linkStatus : plan.status,
    statusText: plan.active ? statusLabel(linkStatus, plan.versionLabel) : "Vervangen door een nieuwere versie",
    context: contextLine(plan),
    active: plan.active,
    goalCount: plan.goalCount,
    confirmedName: confirmedName || "onbekend",
    confirmedAt,
    versionKnown: Boolean(plan.versionLabel.trim()),
    periodKnown: Boolean(plan.validFrom || plan.validUntil),
    graad: plan.graad,
    stroom: plan.stroom,
    finaliteit: plan.finaliteit,
    richting: plan.richting,
  };
}

export type CurriculumDesk = {
  subjects: { id: string; name: string; statusText: string }[];
  classes: { id: string; name: string; graad: string; stroom: string; finaliteit: string; richting: string }[];
  plans: PlanCard[];
  sync: string;
};

export const getCurriculumDesk = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<CurriculumDesk> => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const subjects = await sql<{ id: string; name: string }>`select id, name from subjects order by name`;
    const classes = await sql<{ id: string; name: string; grade: string; stroom: string; finaliteit: string; richting: string }>`
      select id, name, grade, stroom, finaliteit, richting from school_classes where coalesce(closed_on, '') = '' order by name
    `;
    const plans = await loadCurriculumPlans(sql);
    const names = await sql<{ id: string; confirmed_name: string; confirmed_at: string | Date }>`
      select id, confirmed_name, confirmed_at from curriculum_plans where school_id = ${SCHOOL_SCOPE}
    `;
    const meta = new Map(names.map((row) => [row.id, row]));
    return {
      subjects: subjects.map((subject) => {
        const mine = plans.filter((plan) => plan.subjectId === subject.id || foldText(plan.subjectName) === foldText(subject.name));
        return { id: subject.id, name: subject.name, statusText: subjectStatusText(mine) };
      }),
      classes: classes.map((row) => ({
        id: row.id,
        name: row.name,
        graad: graadLabel(graadKey(row.grade) || graadKey(row.name)),
        stroom: row.stroom,
        finaliteit: row.finaliteit,
        richting: row.richting,
      })),
      plans: plans.map((plan) => {
        const row = meta.get(plan.id);
        const when = row?.confirmed_at ? new Date(row.confirmed_at).toISOString() : "";
        return card(plan, row?.confirmed_name ?? "", when);
      }),
      sync: OFFICIAL_SYNC.missing,
    };
  });

export const saveClassTrack = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { classId?: string; stroom?: string; finaliteit?: string; richting?: string }) => ({
    classId: plain(input.classId, 80),
    stroom: stroomKey(plain(input.stroom, 20)),
    finaliteit: finaliteitKey(plain(input.finaliteit, 20)),
    richting: plain(input.richting, 80),
  }))
  .handler(async ({ context, data }) => {
    if (!data.classId) throw new Error("Kies een klas.");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const found = await sql<{ id: string }>`select id from school_classes where id = ${data.classId} limit 1`;
    if (!found[0]) throw new Error("Die klas bestaat niet.");
    await sql`
      update school_classes
      set stroom = ${data.stroom}, finaliteit = ${data.finaliteit}, richting = ${data.richting}
      where id = ${data.classId}
    `;
  });

type ConfirmInput = {
  subjectId?: string;
  graad?: string;
  stroom?: string;
  finaliteit?: string;
  richting?: string;
  title?: string;
  planCode?: string;
  versionLabel?: string;
  validFrom?: string;
  validUntil?: string;
  sourceUrl?: string;
  acceptVersion?: boolean;
};

export const confirmCurriculumPlan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: ConfirmInput) => ({
    subjectId: plain(input.subjectId, 80),
    graad: graadKey(plain(input.graad, 40)),
    stroom: stroomKey(plain(input.stroom, 20)),
    finaliteit: finaliteitKey(plain(input.finaliteit, 20)),
    richting: plain(input.richting, 80),
    title: plain(input.title, 160),
    planCode: plain(input.planCode, 40),
    versionLabel: plain(input.versionLabel, 40),
    validFrom: day(input.validFrom, "Geldig van"),
    validUntil: day(input.validUntil, "Geldig tot"),
    sourceUrl: plain(input.sourceUrl, 400),
    acceptVersion: input.acceptVersion === true,
  }))
  .handler(async ({ context, data }): Promise<{ ok: true; id: string; placed: "create" | "alongside" | "version" } | { ok: false; needsVersion: true; previousTitle: string; previousVersion: string; lessonLinks: number; itemLinks: number; sheetLinks: number }> => {
    if (!data.subjectId) throw new Error("Kies het schoolvak.");
    if (data.title.length < 2) throw new Error("Geef het leerplan een titel.");
    const source = officialSourceUrl(data.sourceUrl);
    if (!source.ok) throw new Error(source.reason);
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const subjects = await sql<{ id: string; name: string }>`select id, name from subjects where id = ${data.subjectId} limit 1`;
    const subject = subjects[0];
    if (!subject) throw new Error("Dat schoolvak bestaat niet.");
    const plans = await loadCurriculumPlans(sql);
    const decision = decidePlan(plans, {
      subjectId: subject.id,
      graad: data.graad,
      stroom: data.stroom,
      finaliteit: data.finaliteit,
      richting: data.richting,
      planCode: data.planCode,
      title: data.title,
      versionLabel: data.versionLabel,
      sourceUrl: source.url,
    });
    if (decision.kind === "duplicate") throw new Error("Die koppeling is al bevestigd.");
    if (decision.kind === "version" && !data.acceptVersion) {
      const previous = decision.previous;
      const lessons = await sql<{ n: number }>`select count(*)::int as n from lesson_goals where plan_id = ${previous.id}`;
      const items = await sql<{ n: number }>`select count(*)::int as n from item_goals where plan_id = ${previous.id}`;
      const sheets = await sql<{ n: number }>`select count(*)::int as n from sheet_goals where plan_id = ${previous.id}`;
      return {
        ok: false,
        needsVersion: true,
        previousTitle: previous.title,
        previousVersion: previous.versionLabel,
        lessonLinks: Number(lessons[0]?.n ?? 0),
        itemLinks: Number(items[0]?.n ?? 0),
        sheetLinks: Number(sheets[0]?.n ?? 0),
      };
    }
    const user = await sql<{ name: string }>`select name from "user" where id = ${context.userId} limit 1`;
    const id = crypto.randomUUID();
    await sql`
      insert into curriculum_plans (
        id, school_id, subject_id, subject_name, graad, stroom, finaliteit, richting, title, plan_code,
        version_label, valid_from, valid_until, source_url, status, confirmed_by, confirmed_name
      ) values (
        ${id}, ${SCHOOL_SCOPE}, ${subject.id}, ${subject.name}, ${data.graad}, ${data.stroom}, ${data.finaliteit}, ${data.richting},
        ${data.title}, ${data.planCode}, ${data.versionLabel}, ${data.validFrom}, ${data.validUntil}, ${source.url},
        'bron', ${context.userId}, ${user[0]?.name || "Beheerder"}
      )
    `;
    if (decision.kind === "version" && data.acceptVersion) {
      await sql`
        update curriculum_plans
        set active = false, superseded_by = ${id}
        where id = ${decision.previous.id} and school_id = ${SCHOOL_SCOPE}
      `;
      return { ok: true, id, placed: "version" };
    }
    return { ok: true, id, placed: decision.kind === "alongside" ? "alongside" : "create" };
  });

export const previewCurriculumImport = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { planId?: string; text?: string }) => ({
    planId: plain(input.planId, 80),
    text: typeof input.text === "string" ? input.text.slice(0, 200_000) : "",
  }))
  .handler(async ({ context, data }) => {
    if (!data.planId) throw new Error("Kies eerst een bevestigd leerplan.");
    if (!data.text.trim()) throw new Error("Plak een CSV of JSON.");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const plans = await loadCurriculumPlans(sql);
    const plan = plans.find((item) => item.id === data.planId && item.active);
    if (!plan) throw new Error("Dat leerplan hoort niet bij deze school, of het is vervangen.");
    const parsed = parseGoalFile(data.text);
    const existing = await sql<{ id: string; llinkid: string; doel_code: string; titel: string; omschrijving: string; sleutelcompetentie: string; is_minimumdoel: unknown; review_state: string }>`
      select id, llinkid, doel_code, titel, omschrijving, sleutelcompetentie, is_minimumdoel, review_state
      from curriculum_goals
      where plan_id = ${plan.id} and school_id = ${SCHOOL_SCOPE}
    `;
    const preview = previewGoalImport(parsed.rows, existing.map((row) => ({
      id: row.id,
      code: row.llinkid,
      doelCode: row.doel_code,
      titel: row.titel,
      omschrijving: row.omschrijving,
      rubriek: row.sleutelcompetentie,
      minimum: flag(row.is_minimumdoel),
      reviewState: row.review_state === "gecontroleerd" || row.review_state === "vervallen" ? row.review_state : "controle",
    })));
    return {
      subject: plan.subjectName,
      plan: plan.title,
      context: contextLine(plan),
      version: shown(plan.versionLabel, "Versie"),
      blocked: [...parsed.blocked, ...preview.blocked].slice(0, 12),
      duplicates: preview.duplicates.slice(0, 12),
      created: preview.created.slice(0, 12).map((row) => `${row.doelCode} · ${row.omschrijving}`),
      createdCount: preview.created.length,
      changed: preview.changed.slice(0, 12).map((row) => `${row.code}: ${row.before} → ${row.after}`),
      changedCount: preview.changed.length,
      unchangedCount: preview.unchanged.length,
      missing: preview.missing.slice(0, 12).map((row) => `${row.code} · ${row.titel}`),
      missingCount: preview.missing.length,
    };
  });

export const commitCurriculumImport = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { planId?: string; text?: string; markMissing?: boolean }) => ({
    planId: plain(input.planId, 80),
    text: typeof input.text === "string" ? input.text.slice(0, 200_000) : "",
    markMissing: input.markMissing === true,
  }))
  .handler(async ({ context, data }) => {
    if (!data.planId || !data.text.trim()) throw new Error("Er is niets om over te nemen.");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const plans = await loadCurriculumPlans(sql);
    const plan = plans.find((item) => item.id === data.planId && item.active);
    if (!plan) throw new Error("Dat leerplan hoort niet bij deze school, of het is vervangen.");
    const parsed = parseGoalFile(data.text);
    const existing = await sql<{ id: string; llinkid: string; doel_code: string; titel: string; omschrijving: string; sleutelcompetentie: string; is_minimumdoel: unknown; review_state: string }>`
      select id, llinkid, doel_code, titel, omschrijving, sleutelcompetentie, is_minimumdoel, review_state
      from curriculum_goals
      where plan_id = ${plan.id} and school_id = ${SCHOOL_SCOPE}
    `;
    const known = existing.map((row) => ({
      id: row.id,
      code: row.llinkid,
      doelCode: row.doel_code,
      titel: row.titel,
      omschrijving: row.omschrijving,
      rubriek: row.sleutelcompetentie,
      minimum: flag(row.is_minimumdoel),
      reviewState: row.review_state === "gecontroleerd" || row.review_state === "vervallen" ? row.review_state as "gecontroleerd" | "vervallen" : "controle" as const,
    }));
    const preview = previewGoalImport(parsed.rows, known);
    const usable = acceptedDrafts(parsed.rows).unique;
    if (usable.length === 0) throw new Error(parsed.blocked[0]?.reason ?? preview.blocked[0]?.reason ?? "Geen doelen gevonden.");
    let saved = 0;
    for (const row of usable) {
      const id = crypto.randomUUID();
      await sql`
        insert into curriculum_goals (
          id, llinkid, leerplan_code, doel_code, titel, omschrijving, vak, graad, sleutelcompetentie, is_minimumdoel,
          plan_id, source_kind, review_state, version_label, source_url, school_id
        ) values (
          ${id}, ${row.code}, ${plan.planCode || plan.title}, ${row.doelCode}, ${row.titel}, ${row.omschrijving},
          ${plan.subjectName}, ${graadLabel(plan.graad)}, ${row.rubriek}, ${row.minimum},
          ${plan.id}, 'import', 'controle', ${plan.versionLabel}, ${plan.sourceUrl}, ${SCHOOL_SCOPE}
        )
        on conflict (school_id, plan_id, llinkid) do update set
          doel_code = excluded.doel_code,
          titel = excluded.titel,
          omschrijving = excluded.omschrijving,
          sleutelcompetentie = excluded.sleutelcompetentie,
          is_minimumdoel = excluded.is_minimumdoel,
          leerplan_code = excluded.leerplan_code,
          version_label = excluded.version_label,
          source_url = excluded.source_url,
          source_kind = 'import',
          review_state = case
            when curriculum_goals.omschrijving is distinct from excluded.omschrijving
              or curriculum_goals.titel is distinct from excluded.titel
              or curriculum_goals.doel_code is distinct from excluded.doel_code
            then 'controle'
            else curriculum_goals.review_state
          end
      `;
      saved += 1;
    }
    let lapsed = 0;
    if (data.markMissing) {
      for (const row of preview.missing) {
        await sql`update curriculum_goals set review_state = 'vervallen' where id = ${row.id} and school_id = ${SCHOOL_SCOPE} and plan_id = ${plan.id}`;
        lapsed += 1;
      }
    }
    const next = statusAfterImport({
      created: preview.created.length,
      changed: preview.changed.length,
      lapsed,
      unchanged: preview.unchanged.length,
      previous: plan.status,
    });
    await sql`
      update curriculum_plans
      set status = ${next}
      where id = ${plan.id} and school_id = ${SCHOOL_SCOPE}
    `;
    if (next === "gecontroleerd") return `${saved} doelen nagekeken bij ${plan.title}. Niets is gewijzigd, de controle blijft gelden.`;
    return `${saved} doelen overgenomen bij ${plan.title}. Nieuwe en gewijzigde doelen staan op controle nodig. Een bronlink maakt ze niet officieel.`;
  });

export const reviewCurriculumPlan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((planId: unknown) => plain(planId, 80))
  .handler(async ({ context, data }) => {
    if (!data) throw new Error("Kies een leerplan.");
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    const plans = await loadCurriculumPlans(sql);
    const plan = plans.find((item) => item.id === data && item.active);
    if (!plan) throw new Error("Dat leerplan hoort niet bij deze school.");
    if (plan.goalCount < 1) throw new Error("Er zijn nog geen doelen om na te kijken.");
    const pending = await sql<{ n: number }>`
      select count(*)::int as n from curriculum_goals
      where plan_id = ${plan.id} and school_id = ${SCHOOL_SCOPE} and review_state = 'controle'
    `;
    const verified = await sql<{ n: number }>`
      select count(*)::int as n from curriculum_goals
      where plan_id = ${plan.id} and school_id = ${SCHOOL_SCOPE} and review_state = 'gecontroleerd'
    `;
    if (Number(pending[0]?.n ?? 0) === 0 && Number(verified[0]?.n ?? 0) === 0) {
      throw new Error("Er zijn nog geen doelen om na te kijken. Vervallen doelen tellen niet als gecontroleerd.");
    }
    await sql`
      update curriculum_goals
      set review_state = 'gecontroleerd'
      where plan_id = ${plan.id} and school_id = ${SCHOOL_SCOPE} and review_state = 'controle'
    `;
    await sql`update curriculum_plans set status = 'gecontroleerd' where id = ${plan.id} and school_id = ${SCHOOL_SCOPE}`;
    return plan.versionLabel
      ? `Gecontroleerd voor versie ${plan.versionLabel}.`
      : "Gecontroleerd voor de aangegeven versie. Het versienummer zelf is onbekend.";
  });

export type LessonPlanChoice = {
  kind: "none" | "one" | "many";
  plans: { id: string; title: string; context: string; statusText: string }[];
};

export const lessonPlanChoice = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { slotId?: string; classId?: string; subjectId?: string; subject?: string } | undefined) => ({
    slotId: plain(input?.slotId, 80),
    classId: plain(input?.classId, 80),
    subjectId: plain(input?.subjectId, 80),
    subject: plain(input?.subject, 80),
  }))
  .handler(async ({ context, data }): Promise<LessonPlanChoice> => {
    await ensureSchoolSchema();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await assertStaff(sql, context.userId);
    let classId = data.classId;
    let subjectId = data.subjectId;
    let subjectName = data.subject.split("·")[0]?.trim() ?? data.subject;
    if (data.slotId) {
      const slots = await sql<{ class_id: string; subject_id: string | null; subject_label: string }>`
        select class_id, subject_id, subject_label from schedule_slots where id = ${data.slotId} limit 1
      `;
      if (slots[0]) {
        classId = slots[0].class_id;
        subjectId = subjectId || slots[0].subject_id || "";
        subjectName = subjectName || slots[0].subject_label;
      }
    }
    const classes = classId
      ? await sql<{ name: string; grade: string; stroom: string; finaliteit: string; richting: string }>`
          select name, grade, stroom, finaliteit, richting from school_classes where id = ${classId} limit 1
        `
      : [];
    const klas = classes[0];
    if (subjectId) {
      const named = await sql<{ name: string }>`select name from subjects where id = ${subjectId} limit 1`;
      if (named[0]) subjectName = named[0].name;
    }
    const plans = await loadCurriculumPlans(sql);
    const sought = { schoolId: SCHOOL_SCOPE, subjectId, subjectName };
    const hit = classId && !klas
      ? { kind: "none" as const }
      : klas
        ? matchPlans(plans, {
            ...sought,
            graad: graadKey(klas.grade || klas.name || ""),
            stroom: stroomKey(klas.stroom || ""),
            finaliteit: finaliteitKey(klas.finaliteit || ""),
            richting: klas.richting || "",
          })
        : (() => {
            const mine = plansForSubject(plans, sought);
            if (mine.length === 1) return { kind: "one" as const, plan: mine[0] };
            if (mine.length > 1) return { kind: "many" as const, plans: mine };
            return { kind: "none" as const };
          })();
    const list = hit.kind === "none" ? [] : hit.kind === "one" ? [hit.plan] : hit.plans;
    return {
      kind: hit.kind,
      plans: list.map((plan) => ({
        id: plan.id,
        title: plan.title,
        context: contextLine(plan),
        statusText: statusLabel(plan.goalCount === 0 ? "bron" : plan.status === "gecontroleerd" ? "gecontroleerd" : "controle", plan.versionLabel),
      })),
    };
  });

export const listPlanHints = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { subjectName?: string; graad?: string; stroom?: string; finaliteit?: string } | undefined) => ({
    subjectName: plain(input?.subjectName, 80),
    graad: graadKey(plain(input?.graad, 40)),
    stroom: stroomKey(plain(input?.stroom, 20)),
    finaliteit: finaliteitKey(plain(input?.finaliteit, 20)),
  }))
  .handler(async ({ context, data }) => {
    await ensureSchoolSchema();
    const sql = await requireAdmin(context.userId);
    void sql;
    return suggestPlans(data).map((hint) => ({
      code: hint.code,
      title: hint.title,
      number: hint.number,
      version: hint.version,
      graad: hint.graad,
      stroom: hint.stroom,
      finaliteit: hint.finaliteit,
      note: hint.note,
    }));
  });

export type { ReviewState };

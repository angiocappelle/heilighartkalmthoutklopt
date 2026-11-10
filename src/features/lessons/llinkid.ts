/** Zuivere regels voor leerplankoppelingen. Geen netwerk, geen database. */

export const SCHOOL_SCOPE = "school";

export const OFFICIAL_SYNC = {
  available: false as const,
  missing:
    "Automatische doeleninvoer uit LLinkid is niet beschikbaar. Er is geen openbare, gedocumenteerde API of export waarvan hergebruik is toegestaan. LLinkid werkt met een schoolaccount. Een opgeslagen bronlink is geen synchronisatie en bewijst niet dat de doelen kloppen. Nog nodig van Katholiek Onderwijs Vlaanderen: schriftelijke toestemming om leerplandoelen te hergebruiken, en een gedocumenteerde export of partner-API (adres, authenticatie, velden en versie). Geen gedeeld wachtwoord. De onderwijsdoelen-API van de Vlaamse overheid is een andere bron en vervangt LLinkid niet. Klopt haalt bronpagina's niet zelf op.",
};

const HOSTS = new Set([
  "llinkid.be",
  "www.llinkid.be",
  "llinkid.katholiekonderwijs.vlaanderen",
  "pro.katholiekonderwijs.vlaanderen",
  "www.katholiekonderwijs.vlaanderen",
  "katholiekonderwijs.vlaanderen",
]);

export type PlanStatus = "bron" | "controle" | "gecontroleerd";
export type ReviewState = "controle" | "gecontroleerd" | "vervallen";
export type SubjectLinkStatus = "open" | "bron" | "controle" | "gecontroleerd";

export type PlanContext = {
  schoolId: string;
  subjectId: string;
  subjectName: string;
  graad: string;
  stroom: string;
  finaliteit: string;
  richting: string;
};

export type StoredPlan = PlanContext & {
  id: string;
  title: string;
  planCode: string;
  versionLabel: string;
  validFrom: string;
  validUntil: string;
  sourceUrl: string;
  status: PlanStatus;
  active: boolean;
  supersededBy: string;
  goalCount: number;
};

export type PlanHint = {
  code: string;
  title: string;
  number: string;
  version: string;
  graad: string;
  grades: string[];
  stroom: string;
  finaliteit: string;
  subjectNames: string[];
  note: string;
};

/** Enkel codes uit openbare publicaties. Geen doelteksten, geen volledige catalogus. */
const HINTS: PlanHint[] = [
  {
    code: "I-II-III-LiOp",
    title: "Lichamelijke opvoeding",
    number: "D/2024/13.758/020",
    version: "oktober 2024",
    graad: "",
    grades: [],
    stroom: "",
    finaliteit: "",
    subjectNames: ["lichamelijke opvoeding"],
    note: "Voorstel uit het openbare leerplan, versie oktober 2024, nummer D/2024/13.758/020. Nog niet bewaard. Geen doelteksten.",
  },
  {
    code: "II-III-ArVo-ddaa",
    title: "Artistieke vorming",
    number: "D/2024/13.758/021",
    version: "",
    graad: "",
    grades: ["2", "3"],
    stroom: "",
    finaliteit: "",
    subjectNames: ["artistieke vorming"],
    note: "Voorstel uit het openbare overzicht leerplannen van 31 oktober 2024. Code II-III-ArVo-ddaa, nummer D/2024/13.758/021, 2de en 3de graad. De versie is hier niet apart afgeleid. Nog niet bewaard.",
  },
];

export type GoalDraft = {
  code: string;
  doelCode: string;
  titel: string;
  omschrijving: string;
  rubriek: string;
  minimum: boolean;
};

export type ExistingGoal = GoalDraft & { id: string; reviewState: ReviewState };

export type ImportPreview = {
  blocked: { code: string; reason: string }[];
  duplicates: string[];
  created: (GoalDraft & { reviewState: "controle" })[];
  changed: { code: string; before: string; after: string; reviewState: "controle" }[];
  unchanged: string[];
  missing: { id: string; code: string; titel: string }[];
};

export function foldText(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
}

export function yearToGraad(year: number): string {
  if (year === 1 || year === 2) return "1";
  if (year === 3 || year === 4) return "2";
  if (year === 5 || year === 6) return "3";
  return "";
}

export function graadKey(value: string): string {
  const fold = foldText(value);
  if (!fold) return "";
  if (fold.includes("graad")) {
    if (/eerste|(^|[^0-9])1([^0-9]|$)/.test(fold)) return "1";
    if (/tweede|(^|[^0-9])2([^0-9]|$)/.test(fold)) return "2";
    if (/derde|(^|[^0-9])3([^0-9]|$)/.test(fold)) return "3";
    return "";
  }
  const year = fold.match(/^([1-6])(?!\d)/);
  if (year) return yearToGraad(Number(year[1]));
  return "";
}

export function graadLabel(key: string): string {
  if (key === "1") return "1ste graad";
  if (key === "2") return "2de graad";
  if (key === "3") return "3de graad";
  return "";
}

export function stroomKey(value: string): string {
  const fold = foldText(value);
  if (!fold) return "";
  if (/^b\b|b-stroom|bstroom/.test(fold)) return "B";
  if (/^a\b|a-stroom|astroom/.test(fold)) return "A";
  return "";
}

export function finaliteitKey(value: string): string {
  const fold = foldText(value);
  if (!fold) return "";
  if (fold === "d/a" || fold === "da" || fold.includes("dubbel")) return "DA";
  if (fold === "d" || fold.startsWith("doorstroom")) return "D";
  if (fold === "a" || fold.startsWith("arbeids")) return "A";
  return "";
}

export function shown(value: string, label: string): string {
  return value.trim() ? value.trim() : `${label}: onbekend`;
}

export function contextLine(plan: Pick<PlanContext, "graad" | "stroom" | "finaliteit" | "richting">): string {
  const parts = [
    graadLabel(plan.graad) || "alle graden",
    plan.stroom ? `${plan.stroom}-stroom` : "",
    plan.finaliteit ? `finaliteit ${plan.finaliteit}` : "",
    plan.richting ? plan.richting : "",
  ].filter(Boolean);
  return parts.join(" · ");
}

export function officialSourceUrl(raw: string): { ok: true; url: string } | { ok: false; reason: string } {
  const text = raw.trim();
  if (!text) return { ok: false, reason: "De bronlink ontbreekt." };
  if (text.length > 400) return { ok: false, reason: "De bronlink is te lang." };
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return { ok: false, reason: "Dit is geen geldige link." };
  }
  if (url.protocol !== "https:") return { ok: false, reason: "Alleen een https-link van LLinkid of Katholiek Onderwijs Vlaanderen." };
  if (url.username || url.password) return { ok: false, reason: "Zet geen wachtwoord in de link." };
  if (url.port && url.port !== "443") return { ok: false, reason: "Die poort hoort niet bij een officiële bron." };
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!HOSTS.has(host)) return { ok: false, reason: "Alleen een officiële link van LLinkid of Katholiek Onderwijs Vlaanderen." };
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return { ok: false, reason: "Die link wijst niet naar een officiële bron." };
  return { ok: true, url: url.toString() };
}

export function canSyncOfficialGoals(): { ok: false; reason: string } {
  return { ok: false, reason: OFFICIAL_SYNC.missing };
}

export function plansForSchool<T extends { schoolId: string }>(rows: T[], schoolId: string): T[] {
  return rows.filter((row) => row.schoolId === schoolId);
}

function sameName(a: string, b: string): boolean {
  const left = foldText(a);
  const right = foldText(b);
  return left.length > 0 && left === right;
}

function subjectMatches(plan: Pick<PlanContext, "subjectId" | "subjectName">, lesson: Pick<PlanContext, "subjectId" | "subjectName">): boolean {
  if (plan.subjectId && lesson.subjectId) return plan.subjectId === lesson.subjectId;
  return sameName(plan.subjectName, lesson.subjectName);
}

function fieldOk(planValue: string, lessonValue: string): boolean {
  if (!planValue) return true;
  if (!lessonValue) return false;
  return foldText(planValue) === foldText(lessonValue);
}

export type PlanMatch =
  | { kind: "none" }
  | { kind: "one"; plan: StoredPlan }
  | { kind: "many"; plans: StoredPlan[] };

export function matchPlans(plans: StoredPlan[], lesson: PlanContext): PlanMatch {
  const hits = plansForSchool(plans, lesson.schoolId).filter((plan) => {
    if (!plan.active || plan.supersededBy) return false;
    if (!subjectMatches(plan, lesson)) return false;
    if (!fieldOk(plan.graad, lesson.graad)) return false;
    if (!fieldOk(plan.stroom, lesson.stroom)) return false;
    if (!fieldOk(plan.finaliteit, lesson.finaliteit)) return false;
    if (!fieldOk(plan.richting, lesson.richting)) return false;
    return true;
  });
  if (hits.length === 0) return { kind: "none" };
  if (hits.length === 1) return { kind: "one", plan: hits[0] };
  return { kind: "many", plans: hits };
}

export function plansForSubject(plans: StoredPlan[], lesson: Pick<PlanContext, "schoolId" | "subjectId" | "subjectName">): StoredPlan[] {
  return plansForSchool(plans, lesson.schoolId).filter((plan) => plan.active && !plan.supersededBy && subjectMatches(plan, lesson));
}

export function planIdentity(plan: { planCode: string; title: string }): string {
  const code = foldText(plan.planCode);
  if (code) return `code:${code}`;
  return `titel:${foldText(plan.title)}`;
}

export type PlanDraft = {
  subjectId: string;
  graad: string;
  stroom: string;
  finaliteit: string;
  richting: string;
  planCode: string;
  title: string;
  versionLabel: string;
  sourceUrl: string;
};

export type PlanDecision =
  | { kind: "create" }
  | { kind: "duplicate" }
  | { kind: "alongside"; others: StoredPlan[] }
  | { kind: "version"; previous: StoredPlan };

function sameContext(plan: StoredPlan, draft: PlanDraft): boolean {
  return plan.active
    && !plan.supersededBy
    && plan.subjectId === draft.subjectId
    && plan.graad === draft.graad
    && plan.stroom === draft.stroom
    && plan.finaliteit === draft.finaliteit
    && foldText(plan.richting) === foldText(draft.richting);
}

/** Een ander leerplan in dezelfde context blijft naast het eerste. Enkel dezelfde code krijgt een versiewissel. */
export function decidePlan(plans: StoredPlan[], draft: PlanDraft): PlanDecision {
  const same = plans.filter((plan) => sameContext(plan, draft));
  const identity = planIdentity(draft);
  const twins = same.filter((plan) => planIdentity(plan) === identity);
  if (twins.some((plan) => foldText(plan.versionLabel) === foldText(draft.versionLabel) && plan.sourceUrl === draft.sourceUrl)) {
    return { kind: "duplicate" };
  }
  const previous = twins.find((plan) => foldText(plan.versionLabel) !== foldText(draft.versionLabel) || plan.sourceUrl !== draft.sourceUrl);
  if (previous) return { kind: "version", previous };
  if (same.length > 0) return { kind: "alongside", others: same };
  return { kind: "create" };
}

export function goalFitsPlan(choice: PlanMatch, goalPlanId: string): { ok: true } | { ok: false; reason: string } {
  const planId = goalPlanId.trim();
  if (choice.kind === "none") {
    if (!planId) return { ok: true };
    return { ok: false, reason: "Dit doel hoort bij een leerplan dat niet bij deze klas past." };
  }
  const allowed = choice.kind === "one" ? [choice.plan.id] : choice.plans.map((plan) => plan.id);
  if (!planId) return { ok: false, reason: "Dit doel heeft geen bevestigd leerplan. Gebruik de doelen van de koppeling." };
  if (allowed.includes(planId)) return { ok: true };
  return { ok: false, reason: "Dit doel hoort niet bij het leerplan van deze klas." };
}

export function keepStamp(
  previous: { planId: string; version: string } | undefined,
  fresh: { planId: string; version: string },
): { planId: string; version: string } {
  if (previous) return { planId: previous.planId, version: previous.version };
  return { planId: fresh.planId, version: fresh.version };
}

export function statusAfterImport(input: { created: number; changed: number; lapsed: number; unchanged: number; previous: PlanStatus }): PlanStatus {
  if (input.created + input.changed + input.lapsed > 0) return "controle";
  if (input.unchanged > 0 && input.previous === "gecontroleerd") return "gecontroleerd";
  if (input.unchanged > 0) return "controle";
  return input.previous;
}

export function subjectLinkStatus(plans: { active: boolean; status: PlanStatus; goalCount: number }[]): SubjectLinkStatus {
  const live = plans.filter((plan) => plan.active);
  if (live.length === 0) return "open";
  if (live.every((plan) => plan.status === "gecontroleerd" && plan.goalCount > 0)) return "gecontroleerd";
  if (live.some((plan) => plan.goalCount > 0 && plan.status !== "gecontroleerd")) return "controle";
  if (live.some((plan) => plan.goalCount > 0)) return "controle";
  return "bron";
}

export function statusLabel(status: SubjectLinkStatus, version = ""): string {
  if (status === "open") return "Nog niet gekoppeld";
  if (status === "bron") return "Bron gekoppeld, doelen nog niet geïmporteerd";
  if (status === "controle") return "Doelen geïmporteerd, controle nodig";
  const known = version.trim();
  return known ? `Gecontroleerd voor versie ${known}` : "Gecontroleerd voor de aangegeven versie";
}

export function subjectStatusText(plans: { active: boolean; status: PlanStatus; goalCount: number; versionLabel: string }[]): string {
  const live = plans.filter((plan) => plan.active);
  if (live.length === 0) return statusLabel("open");
  const labels = new Set(live.map((plan) => subjectLinkStatus([plan])));
  if (labels.size > 1) return "Meerdere leerplannen, met een verschillende status";
  const only = [...labels][0] ?? "open";
  if (only !== "gecontroleerd") return statusLabel(only);
  const versions = [...new Set(live.map((plan) => plan.versionLabel.trim()).filter(Boolean))];
  if (versions.length === 1) return statusLabel("gecontroleerd", versions[0]);
  return "Gecontroleerd voor de aangegeven versies";
}

export function suggestPlans(input: { subjectName: string; graad: string; stroom: string; finaliteit: string }): PlanHint[] {
  const name = foldText(input.subjectName);
  if (name.length < 2) return [];
  return HINTS.filter((hint) => {
    const subjectOk = hint.subjectNames.some((item) => {
      const needle = foldText(item);
      if (needle.length < 4) return name === needle;
      return name === needle || name.includes(needle);
    });
    if (!subjectOk) return false;
    if (hint.grades.length > 0 && input.graad && !hint.grades.includes(input.graad)) return false;
    if (hint.graad && input.graad && hint.graad !== input.graad) return false;
    if (hint.stroom && input.stroom && hint.stroom !== input.stroom) return false;
    if (hint.finaliteit && input.finaliteit && hint.finaliteit !== input.finaliteit) return false;
    return true;
  });
}

export function openPlanVersion<T extends { goalId: string; planVersion: string }>(current: StoredPlan, next: StoredPlan, links: T[]): {
  previous: StoredPlan;
  next: StoredPlan;
  links: T[];
} {
  return {
    previous: { ...current, active: false, supersededBy: next.id },
    next: { ...next, active: true, status: "bron", goalCount: 0 },
    links: links.map((link) => ({ ...link })),
  };
}

function clean(value: string, max: number): string {
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}

function draftFrom(cells: Record<string, string>): GoalDraft | { blocked: string } {
  const code = clean(cells.llinkid || cells.code || "", 80);
  const doelCode = clean(cells.doelcode || cells.doel || cells.code || "", 40);
  const titel = clean(cells.titel || "", 160);
  const omschrijving = clean(cells.omschrijving || cells.titel || "", 1000);
  const rubriek = clean(cells.rubriek || cells.sleutelcompetentie || "", 80);
  const flag = cells.minimum || cells.isminimumdoel || cells.minimumdoel || "";
  if (!code && !doelCode) return { blocked: "Doelcode ontbreekt." };
  if (!omschrijving) return { blocked: `${code || doelCode}: omschrijving ontbreekt.` };
  return {
    code: code || doelCode,
    doelCode: doelCode || code,
    titel: titel || omschrijving.slice(0, 80),
    omschrijving,
    rubriek,
    minimum: flag ? !/^nee|false|0|verdiep/i.test(flag) : true,
  };
}

function headerKey(value: string): string {
  return foldText(value).replace(/[^a-z0-9]/g, "");
}

export function parseGoalFile(text: string): { rows: GoalDraft[]; blocked: { code: string; reason: string }[] } {
  const source = text.replace(/^\uFEFF/, "").trim();
  if (!source) return { rows: [], blocked: [{ code: "", reason: "Het bestand is leeg." }] };
  if (source.startsWith("[")) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(source);
    } catch {
      return { rows: [], blocked: [{ code: "", reason: "De JSON is niet leesbaar." }] };
    }
    if (!Array.isArray(parsed)) return { rows: [], blocked: [{ code: "", reason: "JSON moet een lijst zijn." }] };
    const rows: GoalDraft[] = [];
    const blocked: { code: string; reason: string }[] = [];
    for (const item of parsed.slice(0, 2000)) {
      const row = item as Record<string, unknown>;
      const cells: Record<string, string> = {};
      for (const [key, value] of Object.entries(row)) cells[headerKey(key)] = typeof value === "string" ? value : value == null ? "" : String(value);
      const draft = draftFrom(cells);
      if ("blocked" in draft) blocked.push({ code: "", reason: draft.blocked });
      else rows.push(draft);
    }
    return { rows, blocked };
  }
  const lines = source.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const first = lines[0] ?? "";
  const delimiter = (first.match(/;/g)?.length ?? 0) >= (first.match(/,/g)?.length ?? 0) ? ";" : ",";
  const split = (line: string) => line.split(delimiter).map((cell) => cell.trim().replace(/^"|"$/g, ""));
  const head = split(first).map(headerKey);
  const named = head.includes("llinkid") || head.includes("doelcode");
  const rows: GoalDraft[] = [];
  const blocked: { code: string; reason: string }[] = [];
  const body = named ? lines.slice(1) : lines;
  for (const line of body.slice(0, 2000)) {
    const cell = split(line);
    let mapped: Record<string, string>;
    if (named) {
      mapped = {};
      head.forEach((key, index) => {
        mapped[key] = cell[index] ?? "";
      });
    } else if (cell.length >= 7) {
      mapped = { llinkid: cell[0] ?? "", vak: cell[1] ?? "", graad: cell[2] ?? "", doelcode: cell[3] ?? "", omschrijving: cell[4] ?? "", rubriek: cell[5] ?? "", minimum: cell[6] ?? "" };
    } else {
      mapped = { llinkid: cell[0] ?? "", doelcode: cell[1] ?? "", titel: cell[2] ?? "", omschrijving: cell[3] ?? "", rubriek: cell[4] ?? "", minimum: cell[5] ?? "" };
    }
    const draft = draftFrom(mapped);
    if ("blocked" in draft) blocked.push({ code: mapped.llinkid || mapped.doelcode || "", reason: draft.blocked });
    else rows.push(draft);
  }
  return { rows, blocked };
}

export function acceptedDrafts(fileRows: GoalDraft[]): { unique: GoalDraft[]; duplicates: string[]; blocked: { code: string; reason: string }[] } {
  const blocked: { code: string; reason: string }[] = [];
  const duplicates: string[] = [];
  const unique: GoalDraft[] = [];
  const seen = new Set<string>();
  for (const row of fileRows) {
    const key = foldText(row.code);
    if (!key) {
      blocked.push({ code: "", reason: "Doelcode ontbreekt." });
      continue;
    }
    if (seen.has(key)) {
      duplicates.push(row.code);
      continue;
    }
    seen.add(key);
    unique.push(row);
  }
  return { unique, duplicates, blocked };
}

export function previewGoalImport(fileRows: GoalDraft[], existing: ExistingGoal[]): ImportPreview {
  const accepted = acceptedDrafts(fileRows);
  const byCode = new Map(existing.map((row) => [foldText(row.code), row]));
  const created: ImportPreview["created"] = [];
  const changed: ImportPreview["changed"] = [];
  const unchanged: string[] = [];
  const seen = new Set(accepted.unique.map((row) => foldText(row.code)));
  for (const row of accepted.unique) {
    const current = byCode.get(foldText(row.code));
    if (!current) {
      created.push({ ...row, reviewState: "controle" });
      continue;
    }
    if (current.omschrijving !== row.omschrijving || current.titel !== row.titel || current.doelCode !== row.doelCode) {
      changed.push({ code: row.code, before: current.omschrijving, after: row.omschrijving, reviewState: "controle" });
    } else unchanged.push(row.code);
  }
  const missing = existing
    .filter((row) => !seen.has(foldText(row.code)) && row.reviewState !== "vervallen")
    .map((row) => ({ id: row.id, code: row.code, titel: row.titel }));
  return { blocked: accepted.blocked, duplicates: accepted.duplicates, created, changed, unchanged, missing };
}

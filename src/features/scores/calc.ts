export type ScoreKind = "quiz" | "synthesis" | "task" | "practice" | "exam";

export type MarkStatus = "" | "WA" | "OA" | "VRIJ" | "NA";

export type MarkLetter = "" | "V" | "G" | "ONV";

export type RoundMode = "math" | "up" | "down";

export type RoundTo = "tenth" | "whole";

export type ScoreRule = {
  dwShare: number;
  noExam: boolean;
  reportBase: 20 | 100;
  roundMode: RoundMode;
  roundTo: RoundTo;
};

export type MarkItem = {
  kind: string;
  score: number | null;
  max: number;
  weight: number;
  status?: string;
  letter?: string;
};

export type SubjectResult = {
  dw: number | null;
  exam: number | null;
  total: number | null;
  provisional: boolean;
};

export const defaultRule: ScoreRule = {
  dwShare: 50,
  noExam: false,
  reportBase: 20,
  roundMode: "math",
  roundTo: "tenth",
};

const letterShare: Record<Exclude<MarkLetter, "">, number> = { G: 0.8, V: 0.6, ONV: 0.4 };

export function normalizeKind(kind: string): ScoreKind {
  if (kind === "exam") return "exam";
  if (kind === "task") return "task";
  if (kind === "synthesis") return "synthesis";
  if (kind === "practice" || kind === "permanent") return "practice";
  return "quiz";
}

export function isExamKind(kind: string): boolean {
  return normalizeKind(kind) === "exam";
}

export function flag(value: unknown): boolean {
  return value === true || value === 1 || value === "t" || value === "true" || value === "1";
}

export function ruleFrom(row: {
  dw_share?: number | string | null;
  no_exam?: unknown;
  report_base?: number | string | null;
  round_mode?: string | null;
  round_to?: string | null;
} | null | undefined): ScoreRule {
  if (!row) return defaultRule;
  const share = Math.round(Number(row.dw_share));
  const mode: RoundMode = row.round_mode === "up" || row.round_mode === "down" ? row.round_mode : "math";
  return {
    dwShare: Number.isFinite(share) ? Math.min(100, Math.max(0, share)) : defaultRule.dwShare,
    noExam: flag(row.no_exam),
    reportBase: Number(row.report_base) === 100 ? 100 : 20,
    roundMode: mode,
    roundTo: row.round_to === "whole" ? "whole" : "tenth",
  };
}

export function roundToRule(value: number, rule: ScoreRule): number {
  const factor = rule.roundTo === "whole" ? 1 : 10;
  const scaled = value * factor;
  const rounded = rule.roundMode === "up"
    ? Math.ceil(scaled - 1e-8)
    : rule.roundMode === "down"
      ? Math.floor(scaled + 1e-8)
      : Math.round(scaled);
  return rounded / factor;
}

export function parseMarkInput(raw: string): { score: number | null; status: MarkStatus; letter: MarkLetter; error?: string } {
  const clean = raw.trim().toUpperCase().replace(/\s+/g, "");
  if (!clean) return { score: null, status: "", letter: "" };
  if (clean === "WA" || clean === "OA" || clean === "VRIJ" || clean === "NA") return { score: null, status: clean, letter: "" };
  if (clean === "V" || clean === "G" || clean === "ONV") return { score: null, status: "", letter: clean };
  const value = Number(clean.replace(",", "."));
  if (!Number.isFinite(value)) return { score: null, status: "", letter: "", error: "Gebruik een cijfer, of V, G, ONV, WA, OA, VRIJ of NA." };
  return { score: Math.round(value * 10) / 10, status: "", letter: "" };
}

export function countedPoints(mark: { score: number | null; status?: string; letter?: string }, max: number): number | null {
  const status = (mark.status ?? "").toUpperCase();
  if (status === "WA" || status === "OA" || status === "VRIJ" || status === "NA") return null;
  const letter = (mark.letter ?? "").toUpperCase();
  if (letter === "G" || letter === "V" || letter === "ONV") {
    if (max <= 0) return null;
    return Math.round(letterShare[letter] * max * 10) / 10;
  }
  return mark.score;
}

function pool(items: MarkItem[]): number | null {
  let total = 0;
  let weight = 0;
  for (const item of items) {
    const points = countedPoints(item, item.max);
    if (points === null || item.max <= 0 || item.weight <= 0) continue;
    total += (points / item.max) * item.weight;
    weight += item.weight;
  }
  if (weight === 0) return null;
  return total / weight;
}

export function subjectResult(items: MarkItem[], rule: ScoreRule = defaultRule): SubjectResult {
  const dwPercent = pool(items.filter((item) => !isExamKind(item.kind)));
  const examPercent = rule.noExam ? null : pool(items.filter((item) => isExamKind(item.kind)));
  const onBase = (percent: number | null) => (percent === null ? null : roundToRule(percent * rule.reportBase, rule));
  let percent: number | null = null;
  let provisional = false;
  if (rule.noExam || rule.dwShare >= 100) percent = dwPercent;
  else if (rule.dwShare <= 0) percent = examPercent;
  else if (dwPercent !== null && examPercent !== null) percent = dwPercent * (rule.dwShare / 100) + examPercent * ((100 - rule.dwShare) / 100);
  else if (dwPercent !== null) {
    percent = dwPercent;
    provisional = true;
  } else if (examPercent !== null) {
    percent = examPercent;
    provisional = true;
  }
  return { dw: onBase(dwPercent), exam: onBase(examPercent), total: percent === null ? null : roundToRule(percent * rule.reportBase, rule), provisional };
}

export function reportFigure(result: SubjectResult, rule: ScoreRule, asPercent: boolean): number | null {
  if (result.total === null) return null;
  if (asPercent) return Math.round((result.total / rule.reportBase) * 100);
  if (rule.reportBase === 20) return result.total;
  return roundToRule((result.total / rule.reportBase) * 20, { ...rule, reportBase: 20 });
}

export type ReportKind = "tussentijds" | "trimester" | "jaar";

export function yearReport(rule: ScoreRule, carried: number | null, own: MarkItem[]): SubjectResult {
  if (carried === null) return subjectResult(own, rule);
  const examPercent = pool(own.filter((item) => isExamKind(item.kind)));
  const onBase = (percent: number | null) => (percent === null ? null : roundToRule(percent * rule.reportBase, rule));
  const dw = roundToRule(carried, rule);
  const exam = onBase(examPercent);
  if (rule.noExam || rule.dwShare >= 100 || examPercent === null) {
    return { dw, exam, total: dw, provisional: !rule.noExam && rule.dwShare > 0 && rule.dwShare < 100 && examPercent === null };
  }
  if (rule.dwShare <= 0) return { dw, exam, total: exam, provisional: false };
  const carriedPercent = rule.reportBase > 0 ? carried / rule.reportBase : 0;
  const percent = carriedPercent * (rule.dwShare / 100) + examPercent * ((100 - rule.dwShare) / 100);
  return { dw, exam, total: roundToRule(percent * rule.reportBase, rule), provisional: false };
}

export function yearTotal(parts: { value: number | null; weight: number }[], rule: ScoreRule): number | null {
  let sum = 0;
  let weight = 0;
  for (const part of parts) {
    if (part.value === null || part.weight <= 0) continue;
    sum += part.value * part.weight;
    weight += part.weight;
  }
  if (weight === 0) return null;
  return roundToRule(sum / weight, rule);
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const value = sorted.length % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
  return Math.round(value * 10) / 10;
}

export function spreadBuckets(percents: number[]): number[] {
  const buckets = [0, 0, 0, 0];
  for (const percent of percents) {
    const score = percent * 100;
    if (score < 50) buckets[0] += 1;
    else if (score < 70) buckets[1] += 1;
    else if (score < 85) buckets[2] += 1;
    else buckets[3] += 1;
  }
  return buckets;
}

export function weighted(items: { score: number | null; max: number; weight: number }[]): number | null {
  return subjectResult(
    items.map((item) => ({ kind: "quiz", score: item.score, max: item.max, weight: item.weight })),
    { ...defaultRule, dwShare: 100, noExam: true },
  ).total;
}

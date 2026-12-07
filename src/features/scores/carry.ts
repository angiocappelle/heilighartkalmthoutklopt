import type { Sql } from "@/lib/db";
import { subjectResult, yearTotal, type MarkItem, type ReportKind, type ScoreRule } from "@/features/scores/calc";

function num(value: number | string | null | undefined): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function asKind(value: string | null | undefined): ReportKind {
  if (value === "jaar" || value === "tussentijds") return value;
  return "trimester";
}

export async function sourcesOf(sql: Sql, periodId: string): Promise<{ kind: ReportKind; sources: { id: string; name: string; weight: number }[] }> {
  const row = await sql<{ year_label: string; report_kind: string | null }>`
    select year_label, report_kind from evaluation_periods where id = ${periodId} limit 1
  `;
  const kind = asKind(row[0]?.report_kind);
  if (kind !== "jaar" || !row[0]) return { kind, sources: [] };
  const linked = await sql<{ id: string; name: string; weight: number | string }>`
    select p.id, p.name, p.weight
    from period_sources s
    join evaluation_periods p on p.id = s.source_id
    where s.period_id = ${periodId}
    order by p.starts_on
  `;
  const rows = linked.length > 0
    ? linked
    : await sql<{ id: string; name: string; weight: number | string }>`
        select id, name, weight from evaluation_periods
        where id <> ${periodId} and report_kind <> 'jaar' and year_label = ${row[0].year_label}
        order by starts_on
      `;
  return {
    kind,
    sources: rows.map((item) => ({ id: item.id, name: item.name, weight: num(item.weight) || 1 })),
  };
}

export async function carriedTotals(
  sql: Sql,
  classId: string,
  subjectId: string,
  sources: { id: string; weight: number }[],
  rule: ScoreRule,
): Promise<Map<string, number | null>> {
  const out = new Map<string, number | null>();
  if (sources.length === 0) return out;
  const ids = sources.map((item) => item.id);
  const rows = await sql<{ period_id: string; student_id: string; kind: string; max_score: number | string; weight: number | string; score: number | string | null; status: string | null; letter: string | null }>`
    select a.period_id, e.student_id, a.kind, a.max_score, a.weight, e.score, e.status, e.letter
    from assessments a
    join score_entries e on e.assessment_id = a.id
    where a.class_id = ${classId} and a.subject_id = ${subjectId} and a.period_id = any(${ids}::text[])
  `;
  const byStudent = new Map<string, Map<string, MarkItem[]>>();
  for (const item of rows) {
    const periods = byStudent.get(item.student_id) ?? new Map<string, MarkItem[]>();
    const marks = periods.get(item.period_id) ?? [];
    marks.push({
      kind: item.kind,
      score: item.score === null || item.score === undefined ? null : num(item.score),
      max: num(item.max_score),
      weight: num(item.weight),
      status: item.status ?? "",
      letter: item.letter ?? "",
    });
    periods.set(item.period_id, marks);
    byStudent.set(item.student_id, periods);
  }
  for (const [studentId, periods] of byStudent) {
    const parts = sources.map((source) => ({
      value: subjectResult(periods.get(source.id) ?? [], rule).total,
      weight: source.weight,
    }));
    out.set(studentId, yearTotal(parts, rule));
  }
  return out;
}

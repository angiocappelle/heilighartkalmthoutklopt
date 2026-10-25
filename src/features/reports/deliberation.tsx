import { useEffect, useState } from "react";
import { getDeliberation, saveDeliberation } from "@/features/reports/api";
import type { Attest, DeliberationRow, DeliberationSheet } from "@/features/reports/types";
import { Button } from "@/components/ui/button";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

const attestLabel: Record<Attest, string> = { "": "Nog niet", A: "A-attest", B: "B-attest", C: "C-attest" };

export function Deliberation({ classId, periodId }: { classId: string; periodId: string }) {
  const [sheet, setSheet] = useState<DeliberationSheet | null>(null);
  const [rows, setRows] = useState<DeliberationRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState("");

  useEffect(() => {
    if (!classId || !periodId) return;
    getDeliberation({ data: { classId, periodId } })
      .then((next) => {
        setSheet(next);
        setRows(next.rows);
        setOpenId(next.rows.length === 1 ? next.rows[0].studentId : "");
      })
      .catch((caught) => setError(errorText(caught)));
  }, [classId, periodId]);

  if (!sheet?.visible) return null;
  const single = rows.length === 1 && !sheet.canEdit;

  function patch(studentId: string, next: Partial<DeliberationRow>) {
    setRows((current) => current.map((row) => row.studentId === studentId ? { ...row, ...next } : row));
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-semibold">Deliberatie en attesten</h2>
          <p className="mt-1 text-sm text-muted">
            {sheet.className} · {sheet.periodName}. Onder {sheet.failBelow} is een tekort. Het voorstel is automatisch. De klassenraad beslist A, B of C, een clausulering, een waarschuwing of een vakantietaak.
          </p>
        </div>
        <button type="button" className="text-sm font-medium text-ihh-blue" onClick={() => window.print()}>Fiche afdrukken</button>
      </div>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      {single ? <OwnResult row={rows[0]} /> : (
        <div className="mt-3 overflow-auto">
          <table className="w-full min-w-[42rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th className="py-2 pr-2 font-medium">Leerling</th>
                <th className="py-2 pr-2 font-medium">Gemiddelde</th>
                <th className="py-2 pr-2 font-medium">Tekorten</th>
                <th className="py-2 pr-2 font-medium">Voorstel</th>
                <th className="py-2 pr-2 font-medium">Attest</th>
                <th className="py-2 font-medium">Klassenraad</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.studentId} className="border-b border-line align-top">
                  <td className="py-2 pr-2 font-medium">{row.name}</td>
                  <td className="py-2 pr-2">{row.average ?? "–"}</td>
                  <td className="py-2 pr-2">{row.fails}</td>
                  <td className="py-2 pr-2">{row.suggestion}</td>
                  <td className="py-2 pr-2">{sheet.canEdit ? (
                    <select value={row.attest} onChange={(event) => patch(row.studentId, { attest: event.target.value as Attest })} className="h-9 rounded-lg border border-line bg-surface px-2">
                      <option value="">Nog niet</option>
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                    </select>
                  ) : attestLabel[row.attest]}</td>
                  <td className="py-2">
                    <button type="button" className="text-ihh-blue" onClick={() => setOpenId(openId === row.studentId ? "" : row.studentId)}>
                      {openId === row.studentId ? "Sluiten" : "Fiche"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.filter((row) => single || row.studentId === openId).map((row) => (
        <article key={`${row.studentId}-fiche`} className="mt-3 rounded-xl bg-page p-3">
          <h3 className="font-semibold">{row.name}</h3>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            {row.marks.map((mark) => (
              <li key={mark.name} className={mark.fail ? "text-sm text-danger" : "text-sm"}>
                {mark.name}: {mark.value ?? "–"}
              </li>
            ))}
          </ul>
          {sheet.canEdit ? (
            <div className="mt-3 grid gap-2">
              <Field label="Clausulering (bij een B-attest)" value={row.clause} onChange={(clause) => patch(row.studentId, { clause })} />
              <Field label="Waarschuwing" value={row.warning} onChange={(warning) => patch(row.studentId, { warning })} />
              <Field label="Vakantietaak" value={row.holidayTask} onChange={(holidayTask) => patch(row.studentId, { holidayTask })} />
            </div>
          ) : (
            <div className="mt-3 flex flex-col gap-1 text-sm">
              <p>Attest: {attestLabel[row.attest]}</p>
              {row.clause ? <p>Clausulering: {row.clause}</p> : null}
              {row.warning ? <p>Waarschuwing: {row.warning}</p> : null}
              {row.holidayTask ? <p>Vakantietaak: {row.holidayTask}</p> : null}
            </div>
          )}
        </article>
      ))}
      {sheet.canEdit ? (
        <div className="mt-3">
          <Button type="button" loading={busy} onClick={() => {
            setBusy(true);
            setError(null);
            saveDeliberation({ data: { periodId: sheet.periodId, classId: sheet.classId, rows } })
              .catch((caught) => setError(errorText(caught)))
              .finally(() => setBusy(false));
          }}>{busy ? "Bezig met controleren…" : "Beslissing bewaren"}</Button>
        </div>
      ) : null}
    </section>
  );
}

function OwnResult({ row }: { row: DeliberationRow }) {
  return (
    <div className="mt-3 text-sm">
      <p className="text-lg font-semibold">{attestLabel[row.attest]}</p>
      {row.clause ? <p className="mt-1">Clausulering: {row.clause}</p> : null}
      {row.warning ? <p className="mt-1">Waarschuwing: {row.warning}</p> : null}
      {row.holidayTask ? <p className="mt-1">Vakantietaak: {row.holidayTask}</p> : null}
      {!row.attest && !row.clause && !row.warning && !row.holidayTask ? <p className="text-muted">De klassenraad heeft nog niets genoteerd.</p> : null}
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">{label}
      <input value={value} onChange={(event) => onChange(event.target.value)} className="h-10 rounded-xl border border-line bg-surface px-3 font-normal" />
    </label>
  );
}

import { useState } from "react";
import { importUntis } from "@/features/planner/api";
import { importStudents } from "@/features/students/api";
import { parseRosterFile, rosterDuplicateWarnings } from "@/features/students/parse-roster";
import { importTeachers } from "@/features/teachers/api";
import { refreshClassGroups } from "@/features/messages/api";
import { Button } from "@/components/ui/button";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Het bestand kon niet gelezen worden.";
}

function kindOf(header: string): "rooster" | "leerkrachten" | "leerlingen" | "" {
  const fold = header.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/(dag|tag|day)/.test(fold) && /(lesuur|uur|stunde|period)/.test(fold) && /(klas|class)/.test(fold)) return "rooster";
  if (/(voornaam|firstname)/.test(fold) && /(vak|untis|afkorting)/.test(fold)) return "leerkrachten";
  if (/(voornaam|firstname)/.test(fold) && /(achternaam|familienaam|lastname)/.test(fold) && /(klas|class)/.test(fold)) return "leerlingen";
  return "";
}

function splitCsv(text: string): string[][] {
  const first = text.split(/\r?\n/).find((line) => line.trim()) ?? "";
  const delimiter = (first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0) ? ";" : ",";
  return text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(delimiter).map((cell) => cell.trim().replace(/^"|"$/g, "")));
}

type Preview = {
  title: string;
  summary: string;
  lines: string[];
  errors: string[];
  warnings: string[];
  run: () => Promise<string>;
};

export function SchoolFiles({ onDone }: { onDone?: () => void }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function read(file: File) {
    const lower = file.name.toLowerCase();
    if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) throw new Error("Excel wordt niet meer ingelezen. Sla het bestand op als CSV.");
    const text = await file.text();
    const header = text.split(/\r?\n/).find((line) => line.trim()) ?? "";
    const kind = lower.endsWith(".xml") ? "rooster" : kindOf(header);
    if (kind === "leerlingen") {
      const parsed = await parseRosterFile(file);
      const warnings = rosterDuplicateWarnings(parsed.rows);
      setPreview({
        title: "Leerlingen",
        summary: `${parsed.rows.length} leerlingen klaar om over te nemen. Nog niets is bewaard.`,
        lines: parsed.rows.slice(0, 8).map((row) => `${row.lastName} ${row.firstName} · ${row.className || "geen klas"}${row.studentNumber ? ` · ${row.studentNumber}` : ""}`),
        errors: parsed.errors,
        warnings,
        run: async () => {
          if (parsed.rows.length === 0) throw new Error(parsed.errors[0] ?? "Geen leerlingen om over te nemen.");
          const result = await importStudents({ data: parsed.rows });
          return `${result.created} nieuwe leerlingen, ${result.updated} bijgewerkt, ${result.classesCreated} nieuwe klassen.`;
        },
      });
      return;
    }
    if (kind === "leerkrachten") {
      const grid = splitCsv(text);
      const body = grid.slice(1);
      setPreview({
        title: "Leerkrachten",
        summary: `${body.length} lijnen klaar. Dezelfde persoon in twee klassen is normaal. Nog niets is bewaard.`,
        lines: body.slice(0, 8).map((row) => row.filter(Boolean).slice(0, 4).join(" · ")),
        errors: body.length === 0 ? ["Geen leerkrachten in dit bestand."] : [],
        warnings: teacherWarnings(body),
        run: async () => {
          const result = await importTeachers({ data: text });
          return `${result.teachers} lijnen verwerkt, ${result.links} vakken aan een klas gekoppeld.`;
        },
      });
      return;
    }
    if (kind === "rooster") {
      const grid = lower.endsWith(".xml") ? [] : splitCsv(text);
      const body = grid.slice(1);
      setPreview({
        title: "Rooster",
        summary: lower.endsWith(".xml") ? "Untis-bestand klaar. Nog niets is bewaard." : `${body.length} lesuren klaar. Nog niets is bewaard.`,
        lines: body.slice(0, 8).map((row) => row.filter(Boolean).slice(0, 5).join(" · ")),
        errors: [],
        warnings: slotWarnings(body),
        run: async () => {
          const result = await importUntis({ data: text });
          return `${result.imported} lesuren in ${result.classes} klassen.`;
        },
      });
      return;
    }
    throw new Error("Dit bestand herken ik niet. Gebruik de kolommen van leerlingen, leerkrachten of het rooster.");
  }

  return (
    <section className="rounded-2xl border border-dashed border-ihh-blue/40 bg-surface p-4">
      <h2 className="font-semibold">Bestand inlezen</h2>
      <p className="mt-1 text-sm text-muted">
        Kies een CSV. Je ziet eerst een voorbeeld, de fouten en de dubbels. Pas daarna neem je het over. Excel sla je eerst op als CSV.
      </p>
      <label className="mt-3 inline-flex h-10 cursor-pointer items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary">
        {busy ? "Bezig…" : "Bestand kiezen"}
        <input
          type="file"
          accept=".csv,.txt,.xml,text/csv,text/plain"
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            setError(null);
            setMessage(null);
            void read(file).catch((caught) => setError(errorText(caught)));
          }}
        />
      </label>
      {preview ? (
        <div className="mt-3 rounded-xl border border-line bg-page p-3">
          <p className="font-semibold">{preview.title}</p>
          <p className="mt-1 text-sm">{preview.summary}</p>
          {preview.lines.length > 0 ? (
            <ul className="mt-2 text-sm text-muted">{preview.lines.map((line) => <li key={line}>{line}</li>)}</ul>
          ) : null}
          {preview.errors.length > 0 ? (
            <ul className="mt-2 list-disc pl-5 text-sm text-danger">{preview.errors.slice(0, 8).map((item) => <li key={item}>{item}</li>)}</ul>
          ) : null}
          {preview.warnings.length > 0 ? (
            <ul className="mt-2 list-disc pl-5 text-sm text-ihh-orange-ink">{preview.warnings.slice(0, 8).map((item) => <li key={item}>{item}</li>)}</ul>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              loading={busy}
              disabled={preview.errors.length > 0 && preview.lines.length === 0}
              onClick={() => {
                setBusy(true);
                setError(null);
                void preview.run()
                  .then(async (done) => {
                    await refreshClassGroups({ data: "all" }).catch(() => undefined);
                    setMessage(done);
                    setPreview(null);
                    onDone?.();
                  })
                  .catch((caught) => setError(errorText(caught)))
                  .finally(() => setBusy(false));
              }}
            >
              Overnemen
            </Button>
            <Button type="button" variant="outline" onClick={() => setPreview(null)}>Annuleren</Button>
          </div>
        </div>
      ) : null}
      {message ? <p className="mt-2 text-sm">{message}</p> : null}
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
    </section>
  );
}

function teacherWarnings(rows: string[][]): string[] {
  const seen = new Map<string, string>();
  const warnings: string[] = [];
  for (const row of rows) {
    const email = (row[2] ?? "").trim().toLowerCase();
    const name = `${row[0] ?? ""} ${row[1] ?? ""}`.trim();
    if (!email) continue;
    const previous = seen.get(email);
    if (previous && previous !== name) warnings.push(`${email} hoort bij ${previous} en bij ${name}.`);
    if (!previous) seen.set(email, name);
  }
  return warnings;
}

function slotWarnings(rows: string[][]): string[] {
  const seen = new Map<string, number>();
  for (const row of rows) {
    const key = `${row[0] ?? ""}|${row[4] ?? ""}|${row[5] ?? ""}`.toLowerCase();
    if (!row[0] || !row[4] || !row[5]) continue;
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  const warnings: string[] = [];
  for (const [key, count] of seen) {
    if (count > 1) {
      const [className, day, period] = key.split("|");
      warnings.push(`${className} heeft ${count} keer ${day} uur ${period}.`);
    }
  }
  return warnings;
}
import { useState } from "react";
import { importUntis } from "@/features/planner/api";
import { importStudents } from "@/features/students/api";
import { parseRosterFile } from "@/features/students/parse-roster";
import { importTeachers } from "@/features/teachers/api";
import { refreshClassGroups } from "@/features/messages/api";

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

async function asText(file: File): Promise<string> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) {
    throw new Error("Excel wordt niet meer ingelezen. Sla het bestand op als CSV.");
  }
  return file.text();
}

export function SchoolFiles({ onDone }: { onDone?: () => void }) {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <section className="rounded-2xl border border-dashed border-ihh-blue/40 bg-surface p-4">
      <h2 className="font-semibold">Bestand inlezen</h2>
      <p className="mt-1 text-sm text-muted">
        Sleep of kies een CSV. Leerlingen, leerkrachten en het rooster worden meteen overgenomen. Excel sla je eerst op als CSV. De mailgroepen van klas, vak, jaar en graad volgen vanzelf.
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
            setBusy(true);
            setError(null);
            setMessage(null);
            void (async () => {
              const text = await asText(file);
              const header = text.split(/\r?\n/).find((line) => line.trim()) ?? "";
              const kind = file.name.toLowerCase().endsWith(".xml") ? "rooster" : kindOf(header);
              if (kind === "leerlingen") {
                const parsed = await parseRosterFile(file);
                if (parsed.errors.length > 0 && parsed.rows.length === 0) throw new Error(parsed.errors[0]);
                const result = await importStudents({ data: parsed.rows });
                setMessage(`${result.created} nieuwe leerlingen, ${result.updated} bijgewerkt, ${result.classesCreated} nieuwe klassen.`);
              } else if (kind === "leerkrachten") {
                const result = await importTeachers({ data: text });
                setMessage(`${result.teachers} lijnen verwerkt, ${result.links} vakken aan een klas gekoppeld.`);
              } else if (kind === "rooster") {
                const result = await importUntis({ data: text });
                setMessage(`${result.imported} lesuren in ${result.classes} klassen.`);
              } else {
                throw new Error("Dit bestand herken ik niet. Gebruik de kolommen van leerlingen, leerkrachten of het rooster.");
              }
              await refreshClassGroups({ data: "all" }).catch(() => undefined);
              onDone?.();
            })()
              .catch((caught) => setError(errorText(caught)))
              .finally(() => setBusy(false));
          }}
        />
      </label>
      {message ? <p className="mt-2 text-sm">{message}</p> : null}
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
    </section>
  );
}

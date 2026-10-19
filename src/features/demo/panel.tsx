import { useEffect, useState } from "react";
import { getDemoState, loadDemoSchool, wipeDemoSchool } from "@/features/demo/api";
import { Button } from "@/components/ui/button";

const files = [
  { href: "/voorbeelden/leerlingen.csv", label: "Leerlingen", note: "CSV voor de leerlingenimport" },
  { href: "/voorbeelden/leerkrachten.csv", label: "Leerkrachten", note: "Namen, Untis-code, vak en klas" },
  { href: "/voorbeelden/rooster.csv", label: "Rooster", note: "Untis-tabel voor de planner" },
];

export function DemoPanel({ onChanged }: { onChanged: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState<"load" | "wipe" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDemoState().then((state) => setLoaded(state.loaded)).catch(() => setLoaded(false));
  }, [message]);

  return (
    <section className="rounded-2xl border border-dashed border-ihh-blue/40 bg-ihh-blue-soft/40 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">Voorbeeldschool</h2>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Tien klassen van het eerste tot het zesde jaar, vijftig leerlingen, twintig leerkrachten, een volledig weekrooster en vijf toetsen per klas. Alles draagt het kenmerk voorbeeld en verdwijnt met één knop. Echte klassen blijven staan.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" loading={busy === "load"} onClick={() => {
            setBusy("load");
            setError(null);
            loadDemoSchool()
              .then((result) => { setMessage(`${result.students} leerlingen in ${result.classes} klassen, ${result.teachers} leerkrachten, ${result.slots} roosteruren en vijf toetsen per klas staan klaar.`); onChanged(); })
              .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Het voorbeeld lukte niet."))
              .finally(() => setBusy(null));
          }}>{loaded ? "Voorbeeld opnieuw zetten" : "Voorbeeld zetten"}</Button>
          {loaded ? (
            <Button type="button" variant="outline" loading={busy === "wipe"} onClick={() => {
              setBusy("wipe");
              setError(null);
              wipeDemoSchool()
                .then((result) => { setMessage(result.removed > 0 ? "De voorbeeldschool is gewist." : "Er stond geen voorbeelddata."); onChanged(); })
                .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Wissen lukte niet."))
                .finally(() => setBusy(null));
            }}>Voorbeeld wissen</Button>
          ) : null}
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {files.map((file) => (
          <li key={file.href}>
            <a href={file.href} download className="inline-flex flex-col rounded-xl border border-line bg-surface px-3 py-2 text-sm">
              <span className="font-medium text-ihh-blue">{file.label}</span>
              <span className="text-xs text-muted">{file.note}</span>
            </a>
          </li>
        ))}
      </ul>
      {message ? <p className="mt-2 text-sm text-ok">{message}</p> : null}
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
    </section>
  );
}

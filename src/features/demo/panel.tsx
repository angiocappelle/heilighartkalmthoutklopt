import { useEffect, useState } from "react";
import { getDemoState, loadDemoSchool, wipeDemoSchool } from "@/features/demo/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const files = [
  { href: "/voorbeelden/leerlingen.csv", label: "Leerlingen", note: "CSV voor de leerlingenimport" },
  { href: "/voorbeelden/leerkrachten.csv", label: "Leerkrachten", note: "Namen, Untis-code, vak en klas" },
  { href: "/voorbeelden/rooster.csv", label: "Rooster", note: "Untis-tabel voor de agenda" },
];

export function DemoPanel({ onChanged }: { onChanged: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState<"load" | "wipe" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"load" | "wipe" | null>(null);
  const [typed, setTyped] = useState("");

  useEffect(() => {
    getDemoState().then((state) => setLoaded(state.loaded)).catch(() => setLoaded(false));
  }, [message]);

  function run() {
    if (typed !== "WISSEN" || !confirm) return;
    const action = confirm;
    setBusy(action);
    setError(null);
    const job = action === "load" ? loadDemoSchool() : wipeDemoSchool();
    job
      .then((result) => {
        if (action === "load" && "students" in result) {
          setMessage(`${result.students} leerlingen in ${result.classes} klassen, ${result.teachers} leerkrachten, ${result.slots} roosteruren en vijf toetsen per klas staan klaar.`);
        } else if ("removed" in result) {
          setMessage(result.removed > 0 ? "De voorbeeldschool is gewist. Echte klassen blijven staan." : "Er stond geen voorbeelddata.");
        }
        setConfirm(null);
        setTyped("");
        onChanged();
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Dat lukte niet."))
      .finally(() => setBusy(null));
  }

  return (
    <section className="rounded-2xl border border-dashed border-ihh-blue/40 bg-ihh-blue-soft/40 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">Voorbeeldschool</h2>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Voorbeeld zetten voegt testgegevens toe: tien klassen, vijftig leerlingen, twintig leerkrachten, een weekrooster en vijf toetsen per klas. Dat zijn geen echte leerlingen. Alles draagt het kenmerk voorbeeld. Klassen die je zelf maakte blijven staan.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={confirm !== null} onClick={() => { setConfirm("load"); setTyped(""); setError(null); }}>
            {loaded ? "Voorbeeld opnieuw zetten" : "Voorbeeld zetten"}
          </Button>
          {loaded ? (
            <Button type="button" variant="outline" disabled={confirm !== null} onClick={() => { setConfirm("wipe"); setTyped(""); setError(null); }}>
              Voorbeeld wissen
            </Button>
          ) : null}
        </div>
      </div>
      {confirm ? (
        <form className="mt-3 flex flex-col gap-3 rounded-xl border border-ihh-orange/40 bg-surface p-3" onSubmit={(event) => { event.preventDefault(); run(); }}>
          <p className="text-sm">
            {confirm === "wipe"
              ? "Alleen de voorbeeldschool verdwijnt. Klassen die je zelf maakte blijven staan."
              : "De voorbeeldschool wordt gezet of vervangen. Klassen die je zelf maakte blijven staan."}
            {" "}Typ WISSEN om te bevestigen.
          </p>
          <Input label="Bevestiging" value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" placeholder="WISSEN" />
          <div className="flex flex-wrap gap-2">
            <Button type="submit" loading={busy !== null} disabled={typed !== "WISSEN"}>Bevestigen</Button>
            <Button type="button" variant="outline" onClick={() => { setConfirm(null); setTyped(""); }}>Annuleren</Button>
          </div>
        </form>
      ) : null}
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
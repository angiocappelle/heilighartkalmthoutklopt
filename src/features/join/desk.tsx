import { useEffect, useState } from "react";
import { allowJoin, denyJoin, getJoinDesk } from "@/features/join/api";
import { Button } from "@/components/ui/button";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

type Desk = {
  requests: { id: string; email: string; firstName: string; lastName: string; kind: "leerling" | "leerkracht"; classHint: string; createdAt: string }[];
  classes: { id: string; name: string }[];
};

export function JoinDesk() {
  const [desk, setDesk] = useState<Desk | null>(null);
  const [classes, setClasses] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState("");

  function reload() {
    getJoinDesk().then(setDesk).catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => {
    reload();
  }, []);

  if (!desk) return <p className="text-sm text-muted">{error ?? "Aanmeldingen laden…"}</p>;

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="font-semibold">Wachtende Outlook-aanmeldingen</h2>
      <p className="mt-1 text-sm text-muted">Iemand die nog niet in de school staat, vult zelf gegevens in en komt niet binnen. Jij zet die persoon als leerling in de juiste klas, of als leerkracht. Daarna gaat de welkomstmail vanzelf weg.</p>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      {desk.requests.length === 0 ? <p className="mt-3 text-sm text-muted">Geen open aanvragen.</p> : (
        <ul className="mt-3 flex flex-col gap-3">
          {desk.requests.map((row) => (
            <li key={row.id} className="rounded-xl border border-line p-3">
              <p className="font-semibold">{row.firstName} {row.lastName}</p>
              <p className="text-sm text-muted">{row.email} · {row.kind === "leerling" ? `leerling${row.classHint ? `, klas volgens hen: ${row.classHint}` : ""}` : "leerkracht"}</p>
              {row.kind === "leerling" ? (
                <label className="mt-2 flex flex-col gap-1 text-sm font-medium">Klas
                  <select value={classes[row.id] ?? ""} onChange={(event) => setClasses({ ...classes, [row.id]: event.target.value })} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
                    <option value="">Kies de klas</option>
                    {desk.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                </label>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" loading={busy === row.id} onClick={() => {
                  setBusy(row.id);
                  setError(null);
                  allowJoin({ data: { id: row.id, classId: classes[row.id] ?? "" } })
                    .then(reload)
                    .catch((caught) => setError(errorText(caught)))
                    .finally(() => setBusy(""));
                }}>Toelaten en mailen</Button>
                <Button type="button" variant="outline" disabled={busy === row.id} onClick={() => {
                  setBusy(row.id);
                  setError(null);
                  denyJoin({ data: row.id })
                    .then(reload)
                    .catch((caught) => setError(errorText(caught)))
                    .finally(() => setBusy(""));
                }}>Weigeren</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

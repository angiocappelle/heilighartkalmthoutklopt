import { useEffect, useState } from "react";
import { listStaffAccess, removeStaffAccess, saveStaffAccess, type StaffDuty } from "@/features/admin/staff";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const dutyLabel: Record<StaffDuty, string> = {
  beheerder: "Beheerder",
  secretariaat: "Secretariaat",
  directie: "Directie",
};

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function StaffAccessPanel() {
  const [people, setPeople] = useState<{ userId: string; name: string; email: string; duty: StaffDuty }[]>([]);
  const [email, setEmail] = useState("");
  const [duty, setDuty] = useState<StaffDuty>("secretariaat");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function load() {
    listStaffAccess().then(setPeople).catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => { load(); }, []);

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="text-lg font-semibold">Rechten</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted">Beheerder, secretariaat en directie hebben dezelfde rechten op de hele site. De persoon moet eerst één keer aangemeld zijn.</p>
      {error ? <p className="mt-3 text-sm text-danger" role="alert">{error}</p> : null}
      <ul className="mt-4 flex flex-col gap-2">
        {people.map((person) => (
          <li key={person.userId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2">
            <div>
              <p className="font-medium">{person.name || person.email}</p>
              <p className="text-xs text-muted">{person.email} · {dutyLabel[person.duty]}</p>
            </div>
            <Button type="button" variant="outline" onClick={() => {
              setBusy(true);
              removeStaffAccess({ data: person.userId }).then(load).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
            }}>Toegang wegnemen</Button>
          </li>
        ))}
      </ul>
      <form className="mt-4 grid gap-3 sm:grid-cols-[1fr_12rem_auto] sm:items-end" onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        saveStaffAccess({ data: { email, duty } })
          .then(() => { setEmail(""); load(); })
          .catch((caught) => setError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>
        <Input label="E-mailadres" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Functie
          <select value={duty} onChange={(event) => setDuty(event.target.value as StaffDuty)} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal">
            <option value="beheerder">Beheerder</option>
            <option value="secretariaat">Secretariaat</option>
            <option value="directie">Directie</option>
          </select>
        </label>
        <Button type="submit" loading={busy}>Toegang geven</Button>
      </form>
    </section>
  );
}

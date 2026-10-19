import { useEffect, useState } from "react";
import { deleteNextClass, deleteNextStudent, getYearDesk, importNextStudents, saveNextClass, saveNextStudent, saveYearLabels, startNextYear, type YearDesk } from "@/features/years/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function YearPanel() {
  const [desk, setDesk] = useState<YearDesk | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [className, setClassName] = useState("");
  const [grade, setGrade] = useState("");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [classId, setClassId] = useState("");
  const [confirm, setConfirm] = useState(false);

  function load() {
    getYearDesk().then(setDesk).catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => { load(); }, []);

  if (!desk) return <div className="h-40 animate-pulse rounded-2xl bg-chip" />;

  return (
    <div className="flex flex-col gap-4">
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {note ? <p className="text-sm text-ok">{note}</p> : null}
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">Twee schooljaren naast elkaar</h2>
        <p className="mt-1 text-sm text-muted">Leerlingen en ouders blijven het lopende jaar zien: punten, planner, rapporten en afwezigheden. Hier zet je het volgende jaar klaar. Pas als je het start, schuift het oude jaar naar het archief. Het wordt niet gewist.</p>
        <form className="mt-3 grid gap-3 sm:grid-cols-3" onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          saveYearLabels({ data: {
            openLabel: String(form.get("openLabel") ?? ""),
            openStart: String(form.get("openStart") ?? ""),
            openEnd: String(form.get("openEnd") ?? ""),
            nextLabel: String(form.get("nextLabel") ?? ""),
            nextStart: String(form.get("nextStart") ?? ""),
            nextEnd: String(form.get("nextEnd") ?? ""),
          } }).then(load).catch((caught) => setError(errorText(caught)));
        }}>
          <Input name="openLabel" label="Lopend jaar" defaultValue={desk.open.label} />
          <Input name="openStart" label="Begint" type="date" defaultValue={desk.open.startsOn} />
          <Input name="openEnd" label="Eindigt" type="date" defaultValue={desk.open.endsOn} />
          <Input name="nextLabel" label="Volgend jaar" defaultValue={desk.next.label} />
          <Input name="nextStart" label="Begint" type="date" defaultValue={desk.next.startsOn} />
          <Input name="nextEnd" label="Eindigt" type="date" defaultValue={desk.next.endsOn} />
          <div className="sm:col-span-3"><Button type="submit" variant="outline">Datums bewaren</Button></div>
        </form>
        <p className="mt-3 text-sm text-muted">Nu live: {desk.open.classes} klassen, {desk.open.students} leerlingen.</p>
      </section>
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">Klassen voor {desk.next.label}</h2>
        <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(event) => {
          event.preventDefault();
          saveNextClass({ data: { name: className, grade } }).then(() => { setClassName(""); setGrade(""); load(); }).catch((caught) => setError(errorText(caught)));
        }}>
          <Input label="Klas" value={className} onChange={(event) => setClassName(event.target.value)} />
          <Input label="Graad" value={grade} onChange={(event) => setGrade(event.target.value)} />
          <Button type="submit">Klas toevoegen</Button>
        </form>
        <ul className="mt-3 flex flex-col gap-1">
          {desk.classes.map((item) => (
            <li key={item.id} className="flex items-center justify-between rounded-xl bg-page px-3 py-2 text-sm">
              <span>{item.name}{item.grade ? ` · graad ${item.grade}` : ""} · {item.count} leerlingen</span>
              <button type="button" className="text-ihh-orange" onClick={() => deleteNextClass({ data: item.id }).then(load).catch((caught) => setError(errorText(caught)))}>Wis</button>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">Leerlingen voor {desk.next.label}</h2>
        <p className="mt-1 text-sm text-muted">Een leerling die al bestaat (zelfde nummer of naam) houdt later zijn punten en dossiers. Nieuwe namen worden pas een account als het jaar start.</p>
        <form className="mt-3 grid gap-2 sm:grid-cols-2" onSubmit={(event) => {
          event.preventDefault();
          saveNextStudent({ data: { firstName: first, lastName: last, number, email, classId } })
            .then(() => { setFirst(""); setLast(""); setNumber(""); setEmail(""); load(); })
            .catch((caught) => setError(errorText(caught)));
        }}>
          <Input label="Voornaam" value={first} onChange={(event) => setFirst(event.target.value)} />
          <Input label="Achternaam" value={last} onChange={(event) => setLast(event.target.value)} />
          <Input label="Leerlingnummer" value={number} onChange={(event) => setNumber(event.target.value)} />
          <Input label="E-mail" value={email} onChange={(event) => setEmail(event.target.value)} />
          <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">Klas
            <select value={classId} onChange={(event) => setClassId(event.target.value)} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
              <option value="">Kies een klas</option>
              {desk.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <Button type="submit">Leerling toevoegen</Button>
        </form>
        <label className="mt-3 block text-sm font-medium">CSV met voornaam, achternaam en klas
          <input type="file" accept=".csv,text/csv" className="mt-1 block text-sm font-normal" onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            file.text().then((text) => importNextStudents({ data: text })).then((message) => { setNote(message); load(); }).catch((caught) => setError(errorText(caught)));
          }} />
        </label>
        <ul className="mt-3 flex max-h-64 flex-col gap-1 overflow-auto">
          {desk.students.map((item) => (
            <li key={item.id} className="flex items-center justify-between rounded-xl px-2 py-1 text-sm hover:bg-page">
              <span>{item.lastName} {item.firstName} · {desk.classes.find((klas) => klas.id === item.classId)?.name ?? "zonder klas"}</span>
              <button type="button" className="text-ihh-orange" onClick={() => deleteNextStudent({ data: item.id }).then(load).catch((caught) => setError(errorText(caught)))}>Wis</button>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-ihh-orange/40 bg-ihh-orange-soft p-4">
        <h2 className="font-semibold">Schooljaar starten</h2>
        <p className="mt-1 text-sm">Het lopende jaar wordt een archief. Leerlingen en ouders openen het via Vorig schooljaar. Het rooster van het nieuwe jaar laad je daarna opnieuw via Untis. Punten van het oude jaar blijven bij de leerling.</p>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={confirm} onChange={(event) => setConfirm(event.target.checked)} />
          Ik start {desk.next.label}. {desk.open.label} blijft inkijkbaar.
        </label>
        <Button className="mt-3" type="button" disabled={!confirm} onClick={() => {
          startNextYear().then((message) => { setNote(message); setConfirm(false); load(); }).catch((caught) => setError(errorText(caught)));
        }}>Start {desk.next.label}</Button>
      </section>
    </div>
  );
}

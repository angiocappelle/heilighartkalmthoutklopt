import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { carryLiveYear, deleteNextClass, deleteNextStudent, getYearDesk, importNextStudents, placeNextStudent, saveNextClass, saveNextStudent, saveYearLabels, startNextYear, type YearDesk } from "@/features/years/api";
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
  const [fullList, setFullList] = useState(false);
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
      <ol className="grid gap-2 sm:grid-cols-2">
        <Step n={1} title="Jaar en datums" done={Boolean(desk.open.startsOn && desk.next.startsOn)} detail={`${desk.open.label} loopt nog. ${desk.next.label} zet je hieronder klaar.`} />
        <Step n={2} title="Klassen" done={desk.classes.length > 0} detail={desk.classes.length ? `${desk.classes.length} klassen voor ${desk.next.label}.` : "Neem de klassen van dit jaar over, of voeg er een toe."} />
        <Step n={3} title="Leerlingen" done={desk.students.length > 0 && desk.unplaced === 0} detail={desk.students.length ? `${desk.returning} gaan mee, ${desk.fresh} zijn nieuw${desk.unplaced ? `, ${desk.unplaced} zonder klas` : ""}.` : "Nog niemand in de voorbereiding."} />
        <Step n={4} title="Leerkrachten en documenten" done detail={`${desk.teachers} leerkrachten blijven. Hun vak, titularisschap en documenten gaan mee met de klas.`} />
        <Step n={5} title="Wie geen klas heeft, vertrekt" done={desk.students.length > 0} detail={desk.students.length ? `${desk.unplaced} zonder klas. Die blijven nog 3 weken en gaan dan van school.` : "Eerst de leerlingen overnemen."} />
        <Step n={6} title="Starten" done={false} detail="Daarna laad je het Untis-rooster. Mailgroepen van de nieuwe klassen worden dan ook gezet." />
      </ol>
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">1. Twee schooljaren naast elkaar</h2>
        <p className="mt-1 text-sm text-muted">Leerlingen en ouders blijven het lopende jaar zien: punten, agenda, rapporten en afwezigheden. Hier zet je het volgende jaar klaar. Pas als je het start, schuift het oude jaar naar het archief. Het wordt niet gewist.</p>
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
        <h2 className="font-semibold">2. Klassen voor {desk.next.label}</h2>
        <p className="mt-1 text-sm text-muted">Je hoeft de klassen niet opnieuw te typen. Overnemen zet elke klas van dit jaar klaar, met dezelfde naam. Daarna kan je er nog een bijmaken of een naam wijzigen.</p>
        <Button type="button" variant="secondary" onClick={() => {
          carryLiveYear().then((message) => { setNote(message); load(); }).catch((caught) => setError(errorText(caught)));
        }}>Klassen en leerlingen overnemen</Button>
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
              <span>{item.name}{item.grade ? ` · graad ${item.grade}` : ""} · {item.count} leerlingen{item.carried ? " · overgenomen" : ""}</span>
              <button type="button" className="text-ihh-orange" onClick={() => deleteNextClass({ data: item.id }).then(load).catch((caught) => setError(errorText(caught)))}>Wis</button>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">3. Leerlingen voor {desk.next.label}</h2>
        <p className="mt-1 text-sm text-muted">Twee manieren, en je mag ze samen gebruiken. Lees een klaslijst in: iedereen op die lijst komt automatisch in de klas uit het bestand. Of zet daarna nog iemand met de hand op een andere klas, of op Geen volgende klas. Die blijft na de start nog 3 weken, zodat je een vergissing kan rechtzetten, en hoort daarna niet meer bij de actieve school.</p>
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
        <label className="mt-3 block text-sm font-medium">Klaslijst, CSV met voornaam, achternaam en klas. Leerlingnummer erbij is het zekerste.
          <input type="file" accept=".csv,text/csv" className="mt-1 block text-sm font-normal" onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            file.text().then((text) => importNextStudents({ data: { text, full: fullList } })).then((message) => { setNote(message); load(); }).catch((caught) => setError(errorText(caught)));
          }} />
        </label>
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={fullList} onChange={(event) => setFullList(event.target.checked)} />
          Dit is de volledige lijst. Wie er niet op staat, krijgt geen volgende klas.
        </label>
        <ul className="mt-3 flex max-h-64 flex-col gap-1 overflow-auto">
          {desk.students.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-2 py-1 text-sm hover:bg-page">
              <span>{item.lastName} {item.firstName}</span>
              <span className="flex items-center gap-2">
                <select value={item.classId} onChange={(event) => placeNextStudent({ data: { id: item.id, classId: event.target.value } }).then(load).catch((caught) => setError(errorText(caught)))} className="h-9 rounded-lg border border-line bg-surface px-2 text-sm">
                  <option value="">Geen volgende klas</option>
                  {desk.classes.map((klas) => <option key={klas.id} value={klas.id}>{klas.name}</option>)}
                </select>
                <button type="button" className="text-ihh-orange" onClick={() => deleteNextStudent({ data: item.id }).then(load).catch((caught) => setError(errorText(caught)))}>Wis</button>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">4. Leerkrachten</h2>
        <p className="mt-1 text-sm text-muted">De {desk.teachers} leerkrachten, hun aanmelding en hun rechten blijven. Bij de start gaat per overgenomen klas mee: het vak van de leerkracht, de titularis, de puntenregel van die klas, en de documenten en links in het vak. Taken, toetsen en punten van dit jaar blijven in het archief en starten niet opnieuw. Het rooster laad je daarna opnieuw via Untis.</p>
        <Link to="/admin/$tab" params={{ tab: "leerkrachten" }} className="mt-2 inline-flex text-sm font-semibold text-ihh-blue">Naar leerkrachten</Link>
      </section>
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">5. Oud-leerlingen</h2>
        <p className="mt-1 text-sm text-muted">Wie op Geen volgende klas staat, of wie je uit deze lijst wist, blijft na de start nog 3 weken zichtbaar bij de leerlingen. Daarna hoort die niet meer bij de actieve klassen. Punten, rapport en documenten blijven in Vorig schooljaar. Zet je die in die 3 weken toch in een klas, dan blijft die op school.</p>
        {desk.students.length === 0 ? <p className="mt-2 text-sm">De lijst is nog leeg, dus dit aantal klopt nog niet.</p> : (
          <p className="mt-2 text-sm">{desk.unplaced === 0 ? "Iedereen heeft een klas voor volgend jaar." : `${desk.unplaced} leerlingen hebben geen volgende klas. Die gaan 3 weken na de start van school${desk.leavingNames.length ? `: ${desk.leavingNames.join(", ")}` : ""}${desk.unplaced > desk.leavingNames.length ? " …" : ""}.`}</p>
        )}
      </section>
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">Mailgroepen</h2>
        <p className="mt-1 text-sm text-muted">Die hoef je niet met de hand te vullen. Bij de start maakt Klopt de groepen van klas, jaar en graad opnieuw uit de nieuwe klassen. Groepen die je zelf maakte, blijven staan. Leerkrachten komen in de klasgroep zodra het nieuwe rooster geladen is.</p>
      </section>
      <section className="rounded-2xl border border-ihh-orange/40 bg-ihh-orange-soft p-4">
        <h2 className="font-semibold">6. Schooljaar starten</h2>
        <p className="mt-1 text-sm">Het lopende jaar wordt een archief. De nieuwe klassen, leerlingen, vakken en documenten zijn dan live. Daarna laad je het Untis-rooster en kijk je de rapportperiodes na.</p>
        <ul className="mt-2 list-disc pl-5 text-sm">
          <li><Link to="/planner" className="font-semibold text-ihh-blue">Agenda</Link>, onderaan Untis-rooster</li>
          <li><Link to="/admin/$tab" params={{ tab: "titularissen" }} className="font-semibold text-ihh-blue">Klassen en titularissen</Link></li>
          <li><Link to="/punten" search={{ klas: "", vak: "" }} className="font-semibold text-ihh-blue">Punten</Link>, een periode voor het nieuwe jaar</li>
        </ul>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={confirm} onChange={(event) => setConfirm(event.target.checked)} />
          Ik start {desk.next.label}. {desk.open.label} blijft inkijkbaar. {desk.unplaced} leerlingen zonder klas gaan na 3 weken van school.
        </label>
        <Button className="mt-3" type="button" disabled={!confirm || desk.classes.length === 0 || desk.students.length === 0} onClick={() => {
          startNextYear().then((message) => { setNote(message); setConfirm(false); load(); }).catch((caught) => setError(errorText(caught)));
        }}>Start {desk.next.label}</Button>
        {desk.classes.length === 0 || desk.students.length === 0 ? <p className="mt-2 text-sm">Eerst klassen en leerlingen. Wie geen klas heeft, mag blijven staan.</p> : null}
      </section>
    </div>
  );
}

function Step({ n, title, done, detail }: { n: number; title: string; done: boolean; detail: string }) {
  return (
    <li className="rounded-2xl border border-line bg-surface px-3 py-3 text-sm">
      <p className="font-semibold">{done ? "Klaar" : "Nog"} · {n}. {title}</p>
      <p className="mt-1 text-muted">{detail}</p>
    </li>
  );
}

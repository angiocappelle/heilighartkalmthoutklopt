import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getReportHome, prepareReports, saveClassDesk, saveReportLayout } from "@/features/reports/api";
import { ReportRelease } from "@/features/reports/release";
import { ReportSheet } from "@/features/reports/sheet";
import type { ReportClass, ReportHome, ReportLayout } from "@/features/reports/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function RapportAdmin() {
  const [home, setHome] = useState<ReportHome | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  function load() {
    getReportHome().then(setHome).catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => {
    load();
  }, []);

  if (!home) return <div className="h-40 animate-pulse rounded-2xl bg-chip" />;

  return (
    <div className="flex flex-col gap-4">
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {note ? <p className="text-sm text-ok">{note}</p> : null}
      <ReportRelease />
      <LayoutForm layout={home.layout} onSaved={() => { setNote("De lay-out is bewaard."); load(); }} onError={setError} />
      <ClassPicker home={home} onDone={(message) => { setNote(message); load(); }} onError={setError} />
    </div>
  );
}

export function TitularissenAdmin() {
  const [home, setHome] = useState<ReportHome | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getReportHome().then(setHome).catch((caught) => setError(errorText(caught)));
  }, []);

  if (!home) return <div className="h-40 animate-pulse rounded-2xl bg-chip" />;
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Titularissen</h2>
      <p className="mt-1 text-sm text-muted">Elke klas heeft één of twee titularissen. Zij schrijven het klassenraadcommentaar. De graad gebruik je om in één keer een groep klassen aan te maken.</p>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      <ul className="mt-3 flex flex-col gap-2">
        {home.classes.map((item) => (
          <TutorRow key={item.id} item={item} teachers={home.teachers} onError={setError} />
        ))}
      </ul>
    </section>
  );
}

function TutorRow({ item, teachers, onError }: { item: ReportClass; teachers: { id: string; name: string }[]; onError: (value: string) => void }) {
  const [grade, setGrade] = useState(item.grade);
  const [tutorA, setTutorA] = useState(item.tutorIds[0]);
  const [tutorB, setTutorB] = useState(item.tutorIds[1]);
  const [busy, setBusy] = useState(false);
  return (
    <li className="grid items-end gap-2 rounded-xl bg-page p-3 sm:grid-cols-[8rem_6rem_1fr_1fr_auto]">
      <p className="pb-2 text-sm font-semibold">{item.name}</p>
      <Input label="Graad" value={grade} onChange={(event) => setGrade(event.target.value)} />
      <TeacherSelect label="Titularis 1" value={tutorA} teachers={teachers} onChange={setTutorA} />
      <TeacherSelect label="Titularis 2" value={tutorB} teachers={teachers} onChange={setTutorB} />
      <Button type="button" loading={busy} onClick={() => {
        setBusy(true);
        saveClassDesk({ data: { classId: item.id, grade, tutorA, tutorB } })
          .catch((caught) => onError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>Bewaren</Button>
    </li>
  );
}

function TeacherSelect({ label, value, teachers, onChange }: { label: string; value: string; teachers: { id: string; name: string }[]; onChange: (value: string) => void }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
        <option value="">Geen</option>
        {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}
      </select>
    </label>
  );
}

function readLogo(file: File): Promise<string> {
  if (file.size > 2_000_000) return Promise.reject(new Error("Het logo is te groot."));
  if (file.type !== "image/png" && file.type !== "image/jpeg" && file.type !== "image/webp") {
    return Promise.reject(new Error("Het logo moet een PNG-, JPEG- of WebP-afbeelding zijn."));
  }
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, 240 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Het logo laden lukt niet."));
        return;
      }
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const png = canvas.toDataURL("image/png");
      resolve(png.length > 400_000 ? canvas.toDataURL("image/jpeg", 0.85) : png);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Dit bestand is geen afbeelding."));
    };
    image.src = url;
  });
}

function LayoutForm({ layout, onSaved, onError }: { layout: ReportLayout; onSaved: () => void; onError: (value: string) => void }) {
  const [form, setForm] = useState(layout);
  const [busy, setBusy] = useState(false);
  function set<K extends keyof ReportLayout>(key: K, value: ReportLayout[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  return (
    <form className="rounded-2xl border border-line bg-surface p-4" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      saveReportLayout({ data: form }).then(onSaved).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
    }}>
      <h2 className="font-semibold">Lay-out van het rapport</h2>
      <p className="mt-1 text-sm text-muted">Dit staat op elk rapport: schooljaar, titel, voettekst en vanaf welke score een vak grijs wordt.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Input label="Schooljaar" value={form.schoolYear} onChange={(event) => set("schoolYear", event.target.value)} />
        <Input label="Titel" value={form.title} onChange={(event) => set("title", event.target.value)} />
        <label className="flex flex-col gap-1.5 text-sm font-medium sm:col-span-2">Logo op het rapport
          <span className="flex flex-wrap items-center gap-3 font-normal">
            <img src={form.logo || "/logo-ihh.png"} alt="" className="h-14 w-auto rounded-xl border border-line bg-white object-contain p-1" />
            <input type="file" accept="image/png,image/jpeg,image/webp" className="text-sm" onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              readLogo(file).then((logo) => set("logo", logo)).catch((caught) => onError(errorText(caught)));
            }} />
            {form.logo ? <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => set("logo", "")}>Logo weghalen</button> : null}
          </span>
          <span className="text-xs font-normal text-muted">Kies een afbeelding. Die verschijnt links bovenaan elk rapport. Bewaar daarna de lay-out.</span>
        </label>
        <Input label="Voettekst links" value={form.footerLeft} onChange={(event) => set("footerLeft", event.target.value)} />
        <Input label="Voettekst rechts" value={form.footerRight} onChange={(event) => set("footerRight", event.target.value)} />
        <Input label="Grijs onder dit percentage" type="number" value={String(form.failBelow)} onChange={(event) => set("failBelow", Number(event.target.value))} />
        <label className="flex flex-col gap-1.5 text-sm font-medium">Punten
          <select value={form.asPercent ? "percent" : "twenty"} onChange={(event) => set("asPercent", event.target.value === "percent")} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
            <option value="percent">Percentage, zoals 70</option>
            <option value="twenty">Op 20</option>
          </select>
        </label>
        <Input label="Tekst klassenraad" value={form.councilLabel} onChange={(event) => set("councilLabel", event.target.value)} />
        <Input label="Handtekening titularis" value={form.tutorLabel} onChange={(event) => set("tutorLabel", event.target.value)} />
        <Input label="Handtekening ouders" value={form.parentLabel} onChange={(event) => set("parentLabel", event.target.value)} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.showHours} onChange={(event) => set("showHours", event.target.checked)} /> Aantal uren naast het vak</label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">Vorm
          <select value={form.preset} onChange={(event) => set("preset", event.target.value === "compact" ? "compact" : "classic")} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
            <option value="classic">Klassiek, klassenraad op een tweede blad</option>
            <option value="compact">Compact, alles op één blad</option>
          </select>
        </label>
      </div>
      <BlockOrder blocks={form.blocks} onChange={(blocks) => set("blocks", blocks)} />
      <Couplings />
      <div className="mt-4 overflow-hidden rounded-2xl border border-line">
        <ReportSheet layout={form} student={sampleStudent} subjects={sampleSubjects} tutors="Peeters A. / Janssens L." />
      </div>
      <Button className="mt-3" type="submit" loading={busy}>Lay-out bewaren</Button>
    </form>
  );
}

const blockLabels: Record<string, string> = {
  header: "Hoofding",
  vakken: "Punten en vakcommentaar",
  totaal: "Totaal",
  afwezig: "Afwezigheden",
  noot: "Verwijzing naar Punten",
  klassenraad: "Klassenraad",
  handtekeningen: "Handtekeningen",
  voet: "Voettekst",
};

const sampleSubjects = [
  { id: "wis", name: "Wiskunde", hours: 6, canEdit: false },
  { id: "fys", name: "Fysica", hours: 2, canEdit: false },
];

const sampleStudent = {
  id: "voorbeeld",
  name: "Voorbeeld Leerling",
  classId: "",
  className: "4NW",
  council: "Rustig en mee. Blijf oefenen op de vakken die grijs staan.",
  absences: { unexcused: 4, excused: 2, late: 1 },
  scores: [
    { subjectId: "wis", value: 70, comment: "Een degelijk resultaat." },
    { subjectId: "fys", value: 48, comment: "Je zet stappen. Blijf oefenen." },
  ],
};

function BlockOrder({ blocks, onChange }: { blocks: string; onChange: (value: string) => void }) {
  const list = blocks.split(",").filter(Boolean);
  function move(index: number, direction: -1 | 1) {
    const next = [...list];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(next.join(","));
  }
  return (
    <div className="mt-3">
      <p className="text-sm font-medium">Volgorde van de blokken</p>
      <p className="text-xs text-muted">Punten en totaal blijven altijd gekoppeld. Je verplaatst alleen waar ze staan.</p>
      <ul className="mt-2 flex flex-col gap-1">
        {list.map((id, index) => (
          <li key={id} className="flex items-center justify-between rounded-xl bg-page px-3 py-1.5 text-sm">
            <span>{blockLabels[id] ?? id}</span>
            <span className="flex gap-2">
              <button type="button" className="text-ihh-blue" onClick={() => move(index, -1)}>Omhoog</button>
              <button type="button" className="text-ihh-blue" onClick={() => move(index, 1)}>Omlaag</button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Couplings() {
  return (
    <div className="mt-3 rounded-xl bg-ihh-blue-soft px-3 py-2 text-sm">
      <p className="font-semibold">Waar de cijfers vandaan komen</p>
      <ul className="mt-1 text-muted">
        <li>Behaald: het gewogen gemiddelde uit Punten, voor die periode.</li>
        <li>Uren: het aantal lesuren van dat vak op het rooster.</li>
        <li>Vakcommentaar: de leerkracht van dat vak.</li>
        <li>Klassenraad: de titularis. De naam onder de handtekening ook.</li>
        <li>Afwezigheden: lesuren uit Aanwezigheden binnen de start- en einddatum van de periode. Ongewettigd, gewettigd (Z, B of R) en te laat.</li>
      </ul>
    </div>
  );
}

function ClassPicker({ home, onDone, onError }: { home: ReportHome; onDone: (message: string) => void; onError: (value: string) => void }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [grade, setGrade] = useState("");
  const [periodId, setPeriodId] = useState(home.periodId);
  const [busy, setBusy] = useState(false);

  function toggle(id: string) {
    setPicked((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Rapporten aanmaken</h2>
      <p className="mt-1 text-sm text-muted">Vink de klassen aan. Aanmaken zet voor elke leerling een rapport en een leeg vakcommentaar klaar. Afdrukken opent die rapporten, klaar om op te slaan als PDF.</p>
      {home.periods.length === 0 ? <p className="mt-3 text-sm text-ihh-orange">Maak eerst een evaluatieperiode bij Punten.</p> : (
        <label className="mt-3 flex max-w-xs flex-col gap-1.5 text-sm font-medium">Periode
          <select value={periodId} onChange={(event) => setPeriodId(event.target.value)} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
            {home.periods.map((period) => <option key={period.id} value={period.id}>{period.name}</option>)}
          </select>
        </label>
      )}
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <Input label="Graad" value={grade} onChange={(event) => setGrade(event.target.value)} placeholder="4" />
        <Button type="button" variant="outline" onClick={() => setPicked(home.classes.filter((item) => item.grade && item.grade === grade.trim()).map((item) => item.id))}>Vink deze graad aan</Button>
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {home.classes.map((item) => (
          <li key={item.id}>
            <label className="flex items-center gap-2 rounded-xl bg-page px-3 py-2 text-sm">
              <input type="checkbox" checked={picked.includes(item.id)} onChange={() => toggle(item.id)} />
              <span className="font-medium">{item.name}</span>
              {item.grade ? <span className="text-muted">graad {item.grade}</span> : null}
              <span className="text-muted">{item.tutorNames}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" loading={busy} onClick={() => {
          setBusy(true);
          prepareReports({ data: { periodId, classIds: picked } })
            .then((result) => onDone(`${result.students} rapporten klaargezet, ${result.comments} vakcommentaren.`))
            .catch((caught) => onError(errorText(caught)))
            .finally(() => setBusy(false));
        }}>Maak de rapporten aan</Button>
        <Link
          to="/rapporten"
          search={{ period: periodId, classes: picked.join(","), afdruk: "1" }}
          className="inline-flex h-11 items-center rounded-xl bg-ihh-orange px-4 text-sm font-semibold text-white hover:bg-ihh-orange-hover"
        >
          Download of druk af
        </Link>
      </div>
    </section>
  );
}

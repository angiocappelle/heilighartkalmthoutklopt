import { useEffect, useMemo, useState } from "react";
import {
  commitCurriculumImport,
  confirmCurriculumPlan,
  getCurriculumDesk,
  listPlanHints,
  previewCurriculumImport,
  reviewCurriculumPlan,
  saveClassTrack,
  type CurriculumDesk,
  type PlanCard,
} from "@/features/lessons/plans-api";
import { SCHOOL_SCOPE, graadKey, matchPlans, type StoredPlan } from "@/features/lessons/llinkid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

function when(value: string): string {
  if (!value) return "onbekend";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "onbekend";
  return new Intl.DateTimeFormat("nl-BE", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function asPlan(card: PlanCard): StoredPlan {
  return {
    id: card.id,
    schoolId: SCHOOL_SCOPE,
    subjectId: card.subjectId,
    subjectName: card.subjectName,
    graad: card.graad,
    stroom: card.stroom,
    finaliteit: card.finaliteit,
    richting: card.richting,
    title: card.title,
    planCode: card.planCode,
    versionLabel: card.versionLabel,
    validFrom: card.validFrom,
    validUntil: card.validUntil,
    sourceUrl: card.sourceUrl,
    status: card.status === "gecontroleerd" || card.status === "controle" || card.status === "bron" ? card.status : "bron",
    active: card.active,
    supersededBy: card.active ? "" : "vervangen",
    goalCount: card.goalCount,
  };
}

export function CurriculumLinks() {
  const [desk, setDesk] = useState<CurriculumDesk | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState("");

  function load() {
    getCurriculumDesk().then(setDesk).catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => { load(); }, []);

  if (!desk) return error ? <p className="text-sm text-danger">{error}</p> : <div className="h-40 animate-pulse rounded-2xl bg-chip" />;

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-lg font-semibold">Leerplankoppelingen</h2>
        <p className="mt-1 text-sm text-muted">Eén keer per vak en onderwijscontext. Daarna geldt die koppeling voor elke passende klas. Een vaknaam alleen volstaat niet.</p>
        <p className="mt-2 text-sm">{desk.sync}</p>
        {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
        {note ? <p className="mt-2 text-sm text-ok">{note}</p> : null}
        <ul className="mt-3 flex flex-col gap-1">
          {desk.subjects.length === 0 ? <li className="text-sm text-muted">Nog geen schoolvakken. Maak die eerst bij de leerkrachten.</li> : null}
          {desk.subjects.map((subject) => (
            <li key={subject.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2 text-sm">
              <span className="font-semibold">{subject.name}</span>
              <span className="text-muted">{subject.statusText}</span>
            </li>
          ))}
        </ul>
      </section>
      <LinkForm desk={desk} onDone={(message) => { setNote(message); setError(null); load(); }} onError={setError} />
      <ClassTrack desk={desk} onDone={() => { setNote("Klascontext bewaard."); load(); }} onError={setError} />
      {desk.plans.map((plan) => (
        <PlanBlock key={plan.id} plan={plan} onDone={(message) => { setNote(message); load(); }} onError={setError} />
      ))}
    </div>
  );
}

function LinkForm({ desk, onDone, onError }: { desk: CurriculumDesk; onDone: (message: string) => void; onError: (message: string) => void }) {
  const [subjectId, setSubjectId] = useState(desk.subjects[0]?.id ?? "");
  const [graad, setGraad] = useState("");
  const [stroom, setStroom] = useState("");
  const [finaliteit, setFinaliteit] = useState("");
  const [richting, setRichting] = useState("");
  const [title, setTitle] = useState("");
  const [planCode, setPlanCode] = useState("");
  const [versionLabel, setVersionLabel] = useState("");
  const [validFrom, setValidFrom] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [hints, setHints] = useState<{ code: string; title: string; number: string; version: string; graad: string; stroom: string; note: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [needs, setNeeds] = useState<{ previousTitle: string; previousVersion: string; lessonLinks: number; itemLinks: number; sheetLinks: number } | null>(null);
  const subject = desk.subjects.find((item) => item.id === subjectId);

  useEffect(() => {
    listPlanHints({ data: { subjectName: subject?.name ?? "", graad, stroom, finaliteit } })
      .then(setHints)
      .catch(() => setHints([]));
  }, [subject?.name, graad, stroom, finaliteit]);

  const covered = useMemo(() => {
    if (!subject) return { automatic: [], choice: [] };
    const draft = asPlan({
      id: "draft",
      subjectId: subject.id,
      subjectName: subject.name,
      title: title || subject.name,
      planCode,
      versionLabel,
      validFrom,
      validUntil,
      sourceUrl: sourceUrl || "https://llinkid.be/",
      status: "bron",
      statusText: "",
      context: "",
      active: true,
      goalCount: 0,
      confirmedName: "",
      confirmedAt: "",
      versionKnown: Boolean(versionLabel),
      periodKnown: Boolean(validFrom || validUntil),
      graad: graadKey(graad),
      stroom: stroom === "A-stroom" ? "A" : stroom === "B-stroom" ? "B" : "",
      finaliteit: finaliteit === "doorstroom" ? "D" : finaliteit === "dubbele finaliteit" ? "DA" : finaliteit === "arbeidsmarkt" ? "A" : "",
      richting,
    });
    const plans = [draft, ...desk.plans.map(asPlan)];
    const automatic: typeof desk.classes = [];
    const choice: typeof desk.classes = [];
    for (const klas of desk.classes) {
      const hit = matchPlans(plans, {
        schoolId: SCHOOL_SCOPE,
        subjectId: subject.id,
        subjectName: subject.name,
        graad: graadKey(klas.graad),
        stroom: klas.stroom === "A" || klas.stroom === "B" ? klas.stroom : "",
        finaliteit: klas.finaliteit,
        richting: klas.richting,
      });
      if (hit.kind === "one" && hit.plan.id === "draft") automatic.push(klas);
      else if (hit.kind === "many" && hit.plans.some((plan) => plan.id === "draft")) choice.push(klas);
    }
    return { automatic, choice };
  }, [desk, subject, graad, stroom, finaliteit, richting, title, planCode, versionLabel, validFrom, validUntil, sourceUrl]);

  function send(acceptVersion: boolean) {
    setBusy(true);
    setNeeds(null);
    confirmCurriculumPlan({
      data: { subjectId, graad, stroom, finaliteit, richting, title, planCode, versionLabel, validFrom, validUntil, sourceUrl, acceptVersion },
    })
      .then((result) => {
        if (!result.ok) {
          setNeeds(result);
          return;
        }
        setTitle("");
        setSourceUrl("");
        if (result.placed === "alongside") onDone("Koppeling bevestigd naast het andere leerplan voor deze context. Leerkrachten kiezen expliciet. De doelen zijn nog niet ingelezen.");
        else if (result.placed === "version") onDone("Nieuwe versie bevestigd voor nieuwe lessen. Bestaande leskoppelingen blijven op de vorige versie. De doelen van deze versie zijn nog niet ingelezen.");
        else onDone("Koppeling bevestigd. Ze geldt voor de passende klassen. De doelen zelf zijn nog niet ingelezen.");
      })
      .catch((caught) => onError(errorText(caught)))
      .finally(() => setBusy(false));
  }

  return (
    <form className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4" onSubmit={(event) => { event.preventDefault(); send(false); }}>
      <h3 className="font-semibold">Nieuwe koppeling</h3>
      <label className="text-sm font-medium">Schoolvak
        <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)} className="mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal">
          {desk.subjects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium">Graad
          <select value={graad} onChange={(event) => setGraad(event.target.value)} className="mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal">
            <option value="">Alle graden</option>
            <option>1ste graad</option>
            <option>2de graad</option>
            <option>3de graad</option>
          </select>
        </label>
        <label className="text-sm font-medium">Stroom
          <select value={stroom} onChange={(event) => setStroom(event.target.value)} className="mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal">
            <option value="">Niet van toepassing</option>
            <option>A-stroom</option>
            <option>B-stroom</option>
          </select>
        </label>
        <label className="text-sm font-medium">Finaliteit
          <select value={finaliteit} onChange={(event) => setFinaliteit(event.target.value)} className="mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal">
            <option value="">Niet van toepassing</option>
            <option value="doorstroom">Doorstroom</option>
            <option value="dubbele finaliteit">Dubbele finaliteit</option>
            <option value="arbeidsmarkt">Arbeidsmarkt</option>
          </select>
        </label>
        <Input label="Studierichting" value={richting} onChange={(event) => setRichting(event.target.value)} placeholder="Leeg als het leerplan niet aan één richting hangt" />
      </div>
      {hints.length > 0 ? (
        <div className="rounded-xl bg-page p-3 text-sm">
          <p className="font-medium">Voorstel, nog niet bewaard</p>
          <ul className="mt-2 flex flex-col gap-2">
            {hints.map((hint) => (
              <li key={hint.code}>
                <button type="button" className="text-left font-semibold text-ihh-blue" onClick={() => { setPlanCode(hint.code); setTitle(hint.title); if (!versionLabel && hint.version) setVersionLabel(hint.version); }}>
                  {hint.title} · {hint.code}
                </button>
                <span className="mt-0.5 block text-xs text-muted">{hint.note}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <Input label="Titel van het leerplan" value={title} onChange={(event) => setTitle(event.target.value)} required />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="Leerplancode" value={planCode} onChange={(event) => setPlanCode(event.target.value)} placeholder="Onbekend als je die niet hebt" />
        <Input label="Versie" value={versionLabel} onChange={(event) => setVersionLabel(event.target.value)} placeholder="Onbekend als je die niet hebt" />
        <Input label="Geldig van" type="date" value={validFrom} onChange={(event) => setValidFrom(event.target.value)} />
        <Input label="Geldig tot" type="date" value={validUntil} onChange={(event) => setValidUntil(event.target.value)} />
      </div>
      <Input label="Officiële bronlink" value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} placeholder="https://llinkid.be/…" required />
      <p className="text-xs text-muted">Enkel https van llinkid.be of katholiekonderwijs.vlaanderen. Klopt haalt die pagina niet zelf op.</p>
      <p className="text-sm">{covered.automatic.length === 0 && covered.choice.length === 0 ? "Nog geen klas krijgt deze koppeling automatisch. Controleer graad en klascontext." : ""}{covered.automatic.length > 0 ? `Daarna automatisch voor: ${covered.automatic.map((klas) => klas.name).join(", ")}.` : ""}{covered.choice.length > 0 ? ` Leerkracht kiest expliciet bij: ${covered.choice.map((klas) => klas.name).join(", ")}.` : ""} Een klas met een andere context krijgt ze niet.</p>
      {needs ? (
        <div className="rounded-xl bg-ihh-orange-soft p-3 text-sm">
          <p>Er is al een koppeling voor ditzelfde leerplan: {needs.previousTitle}. Versie: {needs.previousVersion || "onbekend"}.</p>
          <p className="mt-1">Klopt kan niet zelf zien of LLinkid een nieuwere versie publiceerde. {needs.lessonLinks} leskoppelingen, {needs.itemLinks} toetsen of taken en {needs.sheetLinks} lesfiches blijven op de vorige versie. Een ander leerplan in dezelfde context vervangt dit niet: geef dan een andere leerplancode.</p>
          <Button type="button" className="mt-2" loading={busy} onClick={() => send(true)}>Bevestig deze versie voor nieuwe lessen</Button>
        </div>
      ) : <Button type="submit" loading={busy}>Koppeling bevestigen</Button>}
    </form>
  );
}

function ClassTrack({ desk, onDone, onError }: { desk: CurriculumDesk; onDone: () => void; onError: (message: string) => void }) {
  const [classId, setClassId] = useState(desk.classes[0]?.id ?? "");
  const chosen = desk.classes.find((item) => item.id === classId);
  const [stroom, setStroom] = useState(chosen?.stroom ?? "");
  const [finaliteit, setFinaliteit] = useState(chosen?.finaliteit ?? "");
  const [richting, setRichting] = useState(chosen?.richting ?? "");
  const [busy, setBusy] = useState(false);
  if (desk.classes.length === 0) return null;
  return (
    <form className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      saveClassTrack({ data: { classId, stroom, finaliteit, richting } })
        .then(onDone)
        .catch((caught) => onError(errorText(caught)))
        .finally(() => setBusy(false));
    }}>
      <h3 className="font-semibold">Klascontext</h3>
      <p className="text-sm text-muted">Alleen invullen als een leerplan niet voor elke klas van die graad geldt. De graad komt uit de klas. Leeg betekent onbekend, niet een gok.</p>
      <label className="text-sm font-medium">Klas
        <select value={classId} onChange={(event) => {
          const next = desk.classes.find((item) => item.id === event.target.value);
          setClassId(event.target.value);
          setStroom(next?.stroom ?? "");
          setFinaliteit(next?.finaliteit ?? "");
          setRichting(next?.richting ?? "");
        }} className="mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal">
          {desk.classes.map((item) => <option key={item.id} value={item.id}>{item.name}{item.graad ? ` · ${item.graad}` : ""}</option>)}
        </select>
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-medium">Stroom
          <select value={stroom} onChange={(event) => setStroom(event.target.value)} className="mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal">
            <option value="">Onbekend</option>
            <option value="A">A-stroom</option>
            <option value="B">B-stroom</option>
          </select>
        </label>
        <label className="text-sm font-medium">Finaliteit
          <select value={finaliteit} onChange={(event) => setFinaliteit(event.target.value)} className="mt-1 h-12 w-full rounded-xl border border-line bg-page px-3 text-base font-normal">
            <option value="">Onbekend</option>
            <option value="D">Doorstroom</option>
            <option value="DA">Dubbele finaliteit</option>
            <option value="A">Arbeidsmarkt</option>
          </select>
        </label>
        <Input label="Studierichting" value={richting} onChange={(event) => setRichting(event.target.value)} placeholder="Onbekend" />
      </div>
      <Button type="submit" variant="outline" loading={busy}>Klascontext bewaren</Button>
    </form>
  );
}

function PlanBlock({ plan, onDone, onError }: { plan: PlanCard; onDone: (message: string) => void; onError: (message: string) => void }) {
  const [text, setText] = useState("");
  const [markMissing, setMarkMissing] = useState(false);
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof previewCurriculumImport>> | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold">{plan.subjectName} · {plan.title}</h3>
          <p className="text-sm text-muted">{plan.context}</p>
        </div>
        <span className="rounded-full bg-chip px-2 py-1 text-xs font-semibold">{plan.statusText}</span>
      </div>
      <p className="mt-2 text-sm">Code: {plan.planCode || "onbekend"} · Versie: {plan.versionKnown ? plan.versionLabel : "onbekend"} · Geldig van {plan.validFrom || "onbekend"} tot {plan.validUntil || "onbekend"}</p>
      <p className="text-sm">Bevestigd door {plan.confirmedName} op {when(plan.confirmedAt)}. {plan.goalCount} doelen in dit leerplan.</p>
      <a href={plan.sourceUrl} className="mt-1 inline-block text-sm font-medium text-ihh-blue underline" target="_blank" rel="noreferrer">Bronlink</a>
      <p className="mt-1 text-xs text-muted">De link is bewaard. Klopt leest de doelen niet automatisch uit die pagina.</p>
      {plan.active && plan.goalCount > 0 && plan.status !== "gecontroleerd" ? (
        <Button type="button" variant="outline" className="mt-3" onClick={() => reviewCurriculumPlan({ data: plan.id }).then(onDone).catch((caught) => onError(errorText(caught)))}>Ik heb de doelen nagekeken</Button>
      ) : null}
      {plan.active ? (
        <div className="mt-4 flex flex-col gap-2">
          <label className="text-sm font-medium">Bestand met doelen van dit leerplan
            <textarea value={text} onChange={(event) => { setText(event.target.value); setPreview(null); }} className="mt-1 min-h-24 w-full rounded-xl border border-line bg-page px-3 py-2 text-base font-normal" placeholder={"llinkid;doelCode;titel;omschrijving;rubriek;ja"} />
          </label>
          <p className="text-xs text-muted">Eerst een voorbeeld. Annuleren bewaart niets. Bestaande lessen blijven aan hetzelfde doel hangen.</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" loading={busy} onClick={() => {
              setBusy(true);
              previewCurriculumImport({ data: { planId: plan.id, text } })
                .then(setPreview)
                .catch((caught) => onError(errorText(caught)))
                .finally(() => setBusy(false));
            }}>Voorbeeld</Button>
            {preview ? <Button type="button" variant="ghost" onClick={() => setPreview(null)}>Annuleren</Button> : null}
          </div>
          {preview ? (
            <div className="rounded-xl bg-page p-3 text-sm">
              <p className="font-semibold">{preview.subject} · {preview.plan}</p>
              <p className="text-muted">{preview.context} · {preview.version}</p>
              <p className="mt-2">{preview.createdCount} nieuw, {preview.changedCount} gewijzigd, {preview.unchangedCount} ongewijzigd, {preview.missingCount} niet in het bestand.</p>
              {preview.created.length > 0 ? <ul className="mt-2 list-disc pl-5">{preview.created.map((line) => <li key={line}>{line}</li>)}</ul> : null}
              {preview.changed.length > 0 ? <ul className="mt-2 list-disc pl-5">{preview.changed.map((line) => <li key={line}>{line}</li>)}</ul> : null}
              {preview.duplicates.length > 0 ? <p className="mt-2 text-ihh-orange-ink">Dubbele codes: {preview.duplicates.join(", ")}. De eerste blijft.</p> : null}
              {preview.blocked.length > 0 ? <ul className="mt-2 list-disc pl-5 text-danger">{preview.blocked.map((item) => <li key={item.reason}>{item.reason}</li>)}</ul> : null}
              {preview.missing.length > 0 ? <p className="mt-2">Niet in het bestand: {preview.missing.join(", ")}</p> : null}
              <label className="mt-2 flex items-center gap-2"><input type="checkbox" checked={markMissing} onChange={(event) => setMarkMissing(event.target.checked)} /> Markeer ontbrekende doelen van dit leerplan als vervallen. Ze blijven bestaan.</label>
              <Button type="button" className="mt-3" loading={busy} disabled={preview.createdCount + preview.changedCount + preview.unchangedCount === 0} onClick={() => {
                setBusy(true);
                commitCurriculumImport({ data: { planId: plan.id, text, markMissing } })
                  .then((message) => { setPreview(null); setText(""); onDone(message); })
                  .catch((caught) => onError(errorText(caught)))
                  .finally(() => setBusy(false));
              }}>Overnemen</Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

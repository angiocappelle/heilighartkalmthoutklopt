import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  attachSheet,
  copyChoices,
  copyLesson,
  getCoverage,
  getItemGoals,
  getLessonPack,
  getSheet,
  goalFilters,
  listSheets,
  saveLessonPack,
  saveSheet,
  searchGoals,
  setItemGoals,
  type GoalChip,
  type LessonLink,
  type LinkKind,
} from "@/features/lessons/api";
import { lessonPlanChoice, type LessonPlanChoice } from "@/features/lessons/plans-api";
import { CurriculumLinks } from "@/features/lessons/plans-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

const kinds: { id: LinkKind; label: string }[] = [
  { id: "bordboek", label: "Bordboek" },
  { id: "bookwidgets", label: "BookWidgets" },
  { id: "youtube", label: "YouTube" },
  { id: "web", label: "Website / artikel" },
  { id: "presentatie", label: "Presentatie / Canva" },
  { id: "geogebra", label: "GeoGebra / oefening" },
  { id: "andere", label: "Andere" },
];

function badge(kind: LinkKind): string {
  if (kind === "bordboek") return "bg-ihh-blue text-on-primary";
  if (kind === "bookwidgets") return "bg-ihh-orange-soft text-ihh-orange-ink";
  if (kind === "youtube") return "bg-danger-soft text-danger";
  if (kind === "geogebra") return "bg-ok-soft text-ok";
  if (kind === "presentatie") return "bg-[#efe6f6] text-[#7A4E9A]";
  if (kind === "web") return "bg-ihh-blue-soft text-ihh-blue";
  return "bg-chip text-ink";
}

function blankLink(): LessonLink {
  return { id: crypto.randomUUID(), kind: "web", title: "", url: "", code: "", audience: "class" };
}

export function GoalPicker({ selected, onChange, subject, knownGoals, slotId, classId, subjectId }: { selected: string[]; onChange: (ids: string[]) => void; subject?: string; knownGoals?: GoalChip[]; slotId?: string; classId?: string; subjectId?: string }) {
  const vak = (subject ?? "").split("·")[0]?.trim() ?? "";
  const [query, setQuery] = useState("");
  const [onlyMine, setOnlyMine] = useState(Boolean(vak));
  const [hits, setHits] = useState<GoalChip[]>([]);
  const [known, setKnown] = useState<Map<string, GoalChip>>(() => new Map());
  const [choice, setChoice] = useState<LessonPlanChoice | null>(null);
  const [planId, setPlanId] = useState("");
  useEffect(() => {
    if (!knownGoals?.length) return;
    setKnown((current) => {
      const next = new Map(current);
      let changed = false;
      for (const goal of knownGoals) {
        if (!next.has(goal.id)) {
          next.set(goal.id, goal);
          changed = true;
        }
      }
      return changed ? next : current;
    });
  }, [knownGoals]);
  useEffect(() => {
    if (!slotId && !classId && !subject) return;
    lessonPlanChoice({ data: { slotId, classId, subjectId, subject } })
      .then((next) => {
        setChoice(next);
        setPlanId(next.kind === "one" ? next.plans[0]?.id ?? "" : "");
      })
      .catch(() => setChoice(null));
  }, [slotId, classId, subjectId, subject]);
  useEffect(() => {
    const needle = query.trim();
    if (needle.length < 2 || (choice?.kind === "many" && !planId)) {
      setHits([]);
      return;
    }
    const handle = window.setTimeout(() => {
      searchGoals({ data: { query: needle, vak: planId ? "" : (onlyMine ? vak : ""), planId } }).then((rows) => {
        setHits(rows);
        setKnown((current) => {
          const next = new Map(current);
          for (const goal of rows) next.set(goal.id, goal);
          return next;
        });
      }).catch(() => setHits([]));
    }, 200);
    return () => window.clearTimeout(handle);
  }, [query, vak, onlyMine, planId, choice?.kind]);
  function toggle(goal: GoalChip) {
    onChange(selected.includes(goal.id) ? selected.filter((id) => id !== goal.id) : [...selected, goal.id]);
  }
  const picked = selected.map((id) => known.get(id)).filter((goal): goal is GoalChip => Boolean(goal));
  return (
    <div className="flex flex-col gap-2">
      {choice?.kind === "none" ? <p className="text-xs text-muted">Nog niet gekoppeld. Een beheerder doet dat één keer onder Leerplankoppelingen. De doelen hieronder zijn niet officieel geverifieerd.</p> : null}
      {choice?.kind === "one" ? <p className="text-xs text-muted">{choice.plans[0]?.title} · {choice.plans[0]?.statusText}. Je hoeft de koppeling niet opnieuw te maken.</p> : null}
      {choice?.kind === "many" ? (
        <label className="text-sm font-medium">Kies het leerplan
          <select value={planId} onChange={(event) => setPlanId(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal">
            <option value="">Kies expliciet</option>
            {choice.plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.title} · {plan.context}</option>)}
          </select>
        </label>
      ) : null}
      <Input label="Leerplandoel zoeken" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Naam, code of vak" />
      {vak ? (
        <button type="button" className="self-start text-xs font-semibold text-ihh-blue" onClick={() => setOnlyMine((value) => !value)}>
          {onlyMine ? `Enkel ${vak}` : "Alle vakken"}
        </button>
      ) : null}
      {picked.length > 0 ? (
        <ul className="flex flex-wrap gap-1">
          {picked.map((goal) => (
            <li key={goal.id}>
              <button type="button" onClick={() => toggle(goal)} className="rounded-full bg-ihh-blue-soft px-2 py-1 text-xs font-medium text-ihh-blue">{goal.doelCode} · {goal.llinkid}</button>
            </li>
          ))}
        </ul>
      ) : null}
      {query.trim().length < 2 ? <p className="text-xs text-muted">Typ minstens twee letters om een doel te zoeken.</p> : hits.length === 0 ? (
        <p className="text-xs text-muted">{planId ? "Geen doelen in dit leerplan. Importeren gebeurt onder Leerplankoppelingen, na een voorbeeld. Klopt valt niet terug op de startset." : "Geen doelen zonder bevestigd leerplan. De startset is niet officieel."}</p>
      ) : (
        <ul className="flex max-h-40 flex-col gap-1 overflow-y-auto">
          {hits.slice(0, 8).map((goal) => (
            <li key={goal.id}>
              <button type="button" onClick={() => toggle(goal)} className={`w-full rounded-xl px-2 py-1.5 text-left text-sm ${selected.includes(goal.id) ? "bg-ihh-blue-soft" : "hover:bg-page"}`}>
                <span className="font-semibold">{goal.doelCode}</span> {goal.titel}
                <span className="mt-0.5 block text-xs text-muted">{goal.llinkid} · {goal.vak} · {goal.graad} · {goal.reviewState === "gecontroleerd" ? "gecontroleerd" : goal.reviewState === "vervallen" ? "vervallen" : "controle nodig"}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function LessonPack({ slotId, date, subject, marks, onSaved }: { slotId: string; date: string; subject: string; marks: { id: string; title: string }[]; onSaved?: () => void }) {
  const [ready, setReady] = useState(false);
  const [staff, setStaff] = useState(false);
  const [pupil, setPupil] = useState("");
  const [note, setNote] = useState("");
  const [links, setLinks] = useState<LessonLink[]>([]);
  const [goalIds, setGoalIds] = useState<string[]>([]);
  const [goals, setGoals] = useState<GoalChip[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copyOpen, setCopyOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  function load() {
    getLessonPack({ data: { slotId, occursOn: date } }).then((pack) => {
      setStaff(pack.staff);
      setPupil(pack.pupilText);
      setNote(pack.teacherNote ?? "");
      setLinks(pack.links);
      setGoals(pack.goals);
      setGoalIds(pack.goals.map((goal) => goal.id));
      setReady(true);
    }).catch((caught) => { setError(errorText(caught)); setReady(true); });
  }
  useEffect(() => { setReady(false); load(); }, [slotId, date]);

  function patchLink(id: string, next: Partial<LessonLink>) {
    setLinks((current) => current.map((item) => item.id === id ? { ...item, ...next } : item));
  }

  if (!ready) return <div className="mt-4 h-16 animate-pulse rounded-2xl bg-chip" />;
  if (!staff && !pupil && links.length === 0 && goals.length === 0 && !error) return null;

  return (
    <section className="mt-4 flex flex-col gap-3 rounded-2xl border border-line bg-page p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Lesinhoud</h3>
        {staff ? (
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setSheetOpen(true)}>Lesfiche</Button>
            <Button type="button" onClick={() => setCopyOpen(true)}>Kopieer naar andere momenten</Button>
          </div>
        ) : null}
      </div>
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      {staff || pupil ? (
        <div>
          <p className="text-sm font-semibold">Voor de leerlingen</p>
          {staff ? (
            <textarea value={pupil} onChange={(event) => setPupil(event.target.value)} placeholder="Eerste regel komt op het rooster. Daaronder: wat er gebeurt en wat ze meebrengen." className="mt-1 min-h-24 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm" />
          ) : (
            <p className="mt-1 whitespace-pre-wrap text-sm">{pupil}</p>
          )}
        </div>
      ) : null}
      {staff ? (
        <div className="rounded-xl border border-dashed border-ihh-orange/50 bg-ihh-orange-soft p-3">
          <p className="text-sm font-semibold">Privé-lesnotitie leerkracht</p>
          <p className="mt-1 inline-flex rounded-full bg-ihh-orange px-2 py-0.5 text-xs font-semibold text-white">Enkel zichtbaar voor leerkrachten</p>
          <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Antwoordsleutel, timing, klasafspraak of geheugensteun. Leerlingen zien dit niet." className="mt-2 min-h-20 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm" />
        </div>
      ) : null}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold">Links</p>
        {links.length === 0 ? <p className="text-sm text-muted">Nog geen link.</p> : links.map((link) => (
          <div key={link.id} className="rounded-xl bg-surface p-2">
            {staff ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="text-sm font-medium">Type
                  <select value={link.kind} onChange={(event) => patchLink(link.id, { kind: event.target.value as LinkKind })} className="mt-1 h-10 w-full rounded-xl border border-line bg-page px-2 font-normal">
                    {kinds.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                  </select>
                </label>
                <label className="text-sm font-medium">Zichtbaarheid
                  <select value={link.audience} onChange={(event) => patchLink(link.id, { audience: event.target.value as LessonLink["audience"] })} className="mt-1 h-10 w-full rounded-xl border border-line bg-page px-2 font-normal">
                    <option value="class">Leerlingen + leerkracht</option>
                    <option value="staff">Enkel leerkracht</option>
                  </select>
                </label>
                <Input label="Titel" value={link.title} onChange={(event) => patchLink(link.id, { title: event.target.value })} placeholder="BookWidgets: Hoofdstuk 2 — Reliëf" />
                <Input label={link.kind === "bookwidgets" ? "URL of laat leeg bij een code" : "URL"} value={link.url} onChange={(event) => patchLink(link.id, { url: event.target.value })} placeholder={link.kind === "bordboek" ? "https://… pagina in iDiddit, Scoodle of Plantyn" : "https://"} />
                {link.kind === "bordboek" ? <p className="text-xs text-muted sm:col-span-2">Plak de link van het bordboek. iDiddit, diddit, Scoodle, Plantyn en Die Keure openen in een nieuw tabblad. Inloggen blijft bij de uitgever.</p> : null}
                {link.kind === "bookwidgets" ? <Input label="BookWidgets-code" value={link.code} onChange={(event) => patchLink(link.id, { code: event.target.value })} /> : null}
                <button type="button" className="self-end text-sm font-semibold text-ihh-orange" onClick={() => setLinks((current) => current.filter((item) => item.id !== link.id))}>Link weg</button>
              </div>
            ) : (
              <ClassLink link={link} />
            )}
          </div>
        ))}
        {staff ? <button type="button" className="self-start text-sm font-semibold text-ihh-blue" onClick={() => setLinks((current) => [...current, blankLink()])}>Link toevoegen</button> : null}
      </div>
      {staff ? <GoalPicker selected={goalIds} onChange={setGoalIds} subject={subject} knownGoals={goals} slotId={slotId} /> : goals.length > 0 ? (
        <ul className="flex flex-wrap gap-1">
          {goals.map((goal) => <li key={goal.id} className="rounded-full bg-ihh-blue-soft px-2 py-1 text-xs text-ihh-blue">{goal.doelCode} · {goal.llinkid}</li>)}
        </ul>
      ) : null}
      {staff && marks.length > 0 ? (
        <MarkGoals marks={marks} subject={subject} slotId={slotId} />
      ) : null}
      {staff ? (
        <div className="sticky bottom-0 -mx-3 bg-page/95 px-3 py-2 backdrop-blur">
          <Button type="button" loading={busy} onClick={() => {
            setBusy(true);
            saveLessonPack({ data: { slotId, occursOn: date, pupilText: pupil, teacherNote: note, links, goalIds } })
              .then(() => { load(); onSaved?.(); })
              .catch((caught) => setError(errorText(caught)))
              .finally(() => setBusy(false));
          }}>Lesinhoud bewaren</Button>
        </div>
      ) : null}
      {copyOpen ? <CopyDialog slotId={slotId} date={date} onClose={() => setCopyOpen(false)} /> : null}
      {sheetOpen ? <SheetDialog subject={subject} slotId={slotId} date={date} onClose={() => { setSheetOpen(false); load(); }} /> : null}
    </section>
  );
}

function ClassLink({ link }: { link: LessonLink }) {
  const body = (
    <>
      <span className={`w-fit rounded-full px-2 py-0.5 text-xs font-semibold ${badge(link.kind)}`}>{kinds.find((item) => item.id === link.kind)?.label}</span>
      <span className="mt-1 text-sm font-semibold text-ihh-blue">{link.title || link.url || link.code}</span>
      {link.code ? <span className="text-xs text-muted">Code {link.code}</span> : null}
    </>
  );
  return (
    <div className="flex items-start justify-between gap-2">
      {link.url ? <a href={link.url} target="_blank" rel="noreferrer" className="flex min-w-0 flex-col">{body}</a> : <div className="flex min-w-0 flex-col">{body}</div>}
      {link.code ? (
        <button type="button" className="shrink-0 text-xs font-semibold text-ihh-blue" onClick={() => void navigator.clipboard?.writeText(link.code)}>Kopieer code</button>
      ) : null}
    </div>
  );
}

function MarkGoals({ marks, subject, slotId }: { marks: { id: string; title: string }[]; subject: string; slotId: string }) {
  const [open, setOpen] = useState("");
  const [goalIds, setGoalIds] = useState<string[]>([]);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (!open) return;
    getItemGoals({ data: open }).then(setGoalIds).catch(() => setGoalIds([]));
  }, [open]);
  return (
    <div>
      <p className="text-sm font-semibold">Leerplandoelen bij een taak of toets</p>
      <ul className="mt-1 flex flex-col gap-1">
        {marks.map((mark) => (
          <li key={mark.id} className="rounded-xl bg-surface px-2 py-1.5 text-sm">
            <button type="button" className="font-medium text-ihh-blue" onClick={() => { setOpen(open === mark.id ? "" : mark.id); setNote(""); }}>{mark.title}</button>
            {open === mark.id ? (
              <div className="mt-2">
                <GoalPicker selected={goalIds} onChange={setGoalIds} subject={subject} slotId={slotId} />
                <Button type="button" variant="outline" onClick={() => setItemGoals({ data: { itemId: mark.id, goalIds } }).then(() => setNote("Gekoppeld.")).catch(() => setNote("Koppelen lukte niet."))}>Doelen koppelen</Button>
                {note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

type CopyTarget = {
  slotId: string;
  occursOn: string;
  label: string;
  week: string;
  weekStart: string;
  kind: "same" | "parallel" | "hour";
  filled: boolean;
  day: number;
  period: number;
  className: string;
  self: boolean;
  past: boolean;
};

type CopyDesk = { className: string; subject: string; day: number; period: number; targets: CopyTarget[] };

function targetKey(item: CopyTarget): string {
  return `${item.slotId}|${item.occursOn}`;
}

const dayHeads = ["", "ma", "di", "wo", "do", "vr"];

function CopyDialog({ slotId, date, onClose }: { slotId: string; date: string; onClose: () => void }) {
  const [desk, setDesk] = useState<CopyDesk | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [weekStart, setWeekStart] = useState("");
  const [className, setClassName] = useState("");
  const [parts, setParts] = useState({ pupil: true, teacher: true, links: true, goals: true, sheet: true, files: true, agenda: true, marks: true });
  const [onlyEmpty, setOnlyEmpty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    copyChoices({ data: { slotId, occursOn: date } }).then((next) => {
      setDesk(next);
      setClassName(next.className);
      const home = next.targets.find((item) => item.self)?.weekStart ?? next.targets[0]?.weekStart ?? "";
      setWeekStart(home);
    }).catch((caught) => setError(errorText(caught)));
  }, [slotId, date]);
  const partLabels = [
    ["agenda", "Lesonderwerp en huistaak"],
    ["marks", "Taken en toetsen"],
    ["pupil", "Tekst voor de leerlingen"],
    ["teacher", "Privé-lesnotitie"],
    ["links", "Links"],
    ["goals", "Leerplandoelen"],
    ["sheet", "Lesfiche"],
    ["files", "Bijlagen"],
  ] as const;
  const targets = desk?.targets ?? [];
  const weeks = [...new Map(targets.map((item) => [item.weekStart, item.week])).entries()];
  const weekIndex = Math.max(0, weeks.findIndex(([start]) => start === weekStart));
  const classes = [...new Set(targets.map((item) => item.className))];
  const visible = targets.filter((item) => item.weekStart === weekStart && (className === "" || item.className === className));
  const periods = [...new Set(visible.map((item) => item.period))].sort((a, b) => a - b);
  function toggle(item: CopyTarget) {
    if (item.self || item.past) return;
    const key = targetKey(item);
    setChosen((current) => current.includes(key) ? current.filter((id) => id !== key) : [...current, key]);
  }
  function pickVisible(list: CopyTarget[]) {
    const keys = list.filter((item) => !item.self && !item.past).map(targetKey);
    setChosen((current) => [...new Set([...current, ...keys])]);
  }
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/40 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Lesuren kiezen">
      <div className="flex h-[100dvh] max-h-[100dvh] w-full max-w-5xl flex-col overflow-hidden bg-surface shadow-soft sm:h-auto sm:max-h-[94vh] sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
          <div>
            <p className="text-sm font-medium text-ihh-blue">Kopiëren</p>
            <h2 className="text-lg font-semibold">Kies de lesuren</h2>
            <p className="text-sm text-muted">Klik de uren aan. Het lesonderwerp en de taken van dit uur komen daarop. Er wordt gekopieerd wat al bewaard is.</p>
          </div>
          <button type="button" className="text-sm font-medium text-ihh-blue" onClick={onClose}>{done ? "Klaar" : "Sluiten"}</button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3">
          {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
          {done ? <p className="text-sm text-ok">{done}</p> : null}
          {!desk && !error ? <div className="h-40 animate-pulse rounded-2xl bg-chip" /> : null}
          {desk && targets.length === 0 ? <p className="text-sm text-muted">Geen ander lesmoment van dit vak in de komende weken.</p> : null}
          {desk && targets.length > 0 ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" className="h-9 rounded-xl border border-line px-3 text-sm font-medium" disabled={weekIndex <= 0} onClick={() => setWeekStart(weeks[weekIndex - 1]?.[0] ?? weekStart)}>Vorige</button>
                <p className="min-w-36 text-sm font-semibold">{weeks[weekIndex]?.[1] ?? "Week"}</p>
                <button type="button" className="h-9 rounded-xl border border-line px-3 text-sm font-medium" disabled={weekIndex >= weeks.length - 1} onClick={() => setWeekStart(weeks[weekIndex + 1]?.[0] ?? weekStart)}>Volgende</button>
                {classes.length > 1 ? (
                  <select value={className} onChange={(event) => setClassName(event.target.value)} className="h-9 rounded-xl border border-line bg-surface px-2 text-sm">
                    <option value="">Alle klassen</option>
                    {classes.map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                ) : <p className="text-sm text-muted">{desk.className} · {desk.subject}</p>}
                <button type="button" className="h-9 rounded-full bg-ihh-blue-soft px-3 text-sm font-semibold text-ihh-blue" onClick={() => pickVisible(visible)}>Deze week aanvinken</button>
                <button type="button" className="h-9 rounded-full px-3 text-sm font-semibold text-muted" onClick={() => setChosen([])}>Niets</button>
              </div>
              <div className="flex flex-col gap-3 sm:hidden">
                {[1, 2, 3, 4, 5].map((day) => {
                  const items = visible.filter((item) => item.day === day).sort((a, b) => a.period - b.period);
                  if (items.length === 0) return null;
                  return (
                    <div key={day}>
                      <p className="text-xs font-semibold tracking-wide text-muted uppercase">{dayHeads[day]}</p>
                      <div className="mt-1 flex flex-col gap-1">
                        {items.map((item) => {
                          const key = targetKey(item);
                          const on = chosen.includes(key);
                          if (item.self) return <p key={key} className="rounded-xl bg-ihh-blue-soft px-3 py-3 text-sm font-semibold text-ihh-blue">Uur {item.period} · dit uur</p>;
                          return (
                            <button key={key} type="button" disabled={item.past || Boolean(done)} onClick={() => toggle(item)} className={`flex h-12 items-center justify-between rounded-xl border px-3 text-left text-sm ${on ? "border-ihh-blue bg-ihh-blue font-semibold text-on-primary" : "border-line bg-surface"}`}>
                              <span>Uur {item.period}{className === "" ? ` · ${item.className}` : ""}</span>
                              <span className={on ? "text-on-primary/80" : "text-muted"}>{item.past ? "voorbij" : item.filled ? "al tekst" : on ? "gekozen" : "leeg"}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full min-w-[40rem] border-separate border-spacing-1 text-sm">
                  <thead>
                    <tr>
                      <th className="w-12 px-1 text-left text-xs font-medium text-muted">Uur</th>
                      {dayHeads.slice(1).map((label) => <th key={label} className="px-1 text-left text-xs font-medium uppercase text-muted">{label}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {periods.map((period) => (
                      <tr key={period} className="align-top">
                        <td className="px-1 py-1 text-xs font-semibold text-muted">{period}</td>
                        {[1, 2, 3, 4, 5].map((day) => {
                          const items = visible.filter((item) => item.day === day && item.period === period);
                          return (
                            <td key={day} className="px-0.5 py-0.5">
                              <div className="flex flex-col gap-1">
                                {items.map((item) => {
                                  const key = targetKey(item);
                                  const on = chosen.includes(key);
                                  if (item.self) {
                                    return <span key={key} className="block rounded-xl border border-ihh-blue bg-ihh-blue-soft px-2 py-2 text-xs font-semibold text-ihh-blue">Dit uur</span>;
                                  }
                                  return (
                                    <button key={key} type="button" disabled={item.past || Boolean(done)} onClick={() => toggle(item)} className={`rounded-xl border px-2 py-2 text-left text-xs ${on ? "border-ihh-blue bg-ihh-blue font-semibold text-on-primary" : item.past ? "border-line bg-page text-muted" : "border-line bg-surface hover:border-ihh-blue"}`}>
                                      <span className="block font-semibold">{className === "" ? item.className : desk.subject}</span>
                                      <span className={`block ${on ? "text-white/80" : "text-muted"}`}>{item.past ? "voorbij" : item.filled ? "al tekst" : "leeg uur"}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
        </div>
        <div className="border-t border-line px-4 py-3">
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {partLabels.map(([key, label]) => (
              <label key={key} className="flex items-center gap-1 text-sm">
                <input type="checkbox" checked={parts[key]} onChange={() => setParts((current) => ({ ...current, [key]: !current[key] }))} />
                {label}
              </label>
            ))}
          </div>
          <label className="mt-2 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyEmpty} onChange={() => setOnlyEmpty((value) => !value)} />
            Alleen lege lesuren (uren met al tekst blijven staan)
          </label>
          {chosen.length > 48 ? <p className="mt-2 text-xs text-ihh-orange">Hoogstens 48 momenten per keer. Enkel de eerste 48 worden gekopieerd.</p> : null}
          <div className="mt-3">
            <Button type="button" loading={busy} disabled={chosen.length === 0 || Boolean(done)} onClick={() => {
              setBusy(true);
              copyLesson({
                data: {
                  slotId,
                  occursOn: date,
                  onlyEmpty,
                  targets: chosen.slice(0, 48).map((key) => {
                    const split = key.indexOf("|");
                    return { slotId: key.slice(0, split), occursOn: key.slice(split + 1) };
                  }),
                  parts,
                },
              }).then((message) => setDone(message)).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
            }}>Kopiëren naar {chosen.length === 0 ? "gekozen uren" : `${Math.min(chosen.length, 48)} uren`}</Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function SheetDialog({ subject, slotId, date, onClose }: { subject: string; slotId: string; date: string; onClose: () => void }) {
  const [sheets, setSheets] = useState<{ id: string; title: string; theme: string; duration: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    listSheets({ data: { subject } }).then(setSheets).catch((caught) => setError(errorText(caught)));
  }, [subject]);
  return (
    <div className="rounded-xl border border-line bg-surface p-3">
      <p className="font-semibold">Lesfiche koppelen</p>
      {error ? <p className="mt-1 text-sm text-ihh-orange">{error}</p> : null}
      {sheets.length === 0 ? <p className="mt-2 text-sm text-muted">Nog geen fiche voor {subject || "dit vak"}. Maak er een onder Vakken.</p> : (
        <ul className="mt-2 flex flex-col gap-1">
          {sheets.map((sheet) => (
            <li key={sheet.id} className="flex items-center justify-between gap-2 text-sm">
              <span>{sheet.title}{sheet.theme ? ` · ${sheet.theme}` : ""} · {sheet.duration === "2" ? "2 lesuren" : "1 lesuur"}</span>
              <button type="button" className="font-semibold text-ihh-blue" onClick={() => attachSheet({ data: { slotId, occursOn: date, sheetId: sheet.id } }).then(onClose).catch((caught) => setError(errorText(caught)))}>Koppelen</button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="mt-2 text-sm font-semibold text-muted" onClick={onClose}>Sluiten</button>
    </div>
  );
}

export function GoalsDesk() {
  const [query, setQuery] = useState("");
  const [vak, setVak] = useState("");
  const [graad, setGraad] = useState("");
  const [rows, setRows] = useState<GoalChip[]>([]);
  const [vakken, setVakken] = useState<string[]>([]);
  const [graden, setGraden] = useState<string[]>([]);
  const [admin, setAdmin] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [needle, setNeedle] = useState("");
  useEffect(() => {
    const handle = window.setTimeout(() => setNeedle(query), 200);
    return () => window.clearTimeout(handle);
  }, [query]);
  useEffect(() => {
    goalFilters().then((filters) => {
      if (!filters.admin && filters.vakken.length === 0) {
        setHidden(true);
        return;
      }
      setAdmin(filters.admin);
      setVakken(filters.vakken);
      setGraden(filters.graden);
    }).catch(() => setHidden(true));
  }, []);
  useEffect(() => {
    searchGoals({ data: { query: needle, vak, graad } }).then((next) => { setHidden(false); setRows(next); }).catch(() => setHidden(true));
  }, [needle, vak, graad]);
  if (hidden) return null;
  const vakChoices = vakken.length > 0 ? vakken : ["Techniek", "Aardrijkskunde", "Mens en samenleving", "Wiskunde", "Nederlands", "Frans", "Engels", "Natuurwetenschappen"];
  const graadChoices = graden.length > 0 ? graden : ["1ste graad", "2de graad", "3de graad"];
  return (
    <div className="flex flex-col gap-4">
      {admin ? <CurriculumLinks /> : null}
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">Leerplandoelen</h2>
        <p className="mt-1 text-sm text-muted">Zoek op naam, code of vak. De startset is niet officieel gecontroleerd. Nieuwe doelen komen binnen via een bevestigd leerplan, na een voorbeeld.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Input label="Zoeken" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Naam, code of vak" />
          <label className="text-sm font-medium">Vak
            <select value={vak} onChange={(event) => setVak(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal">
              <option value="">Alle vakken</option>
              {vakChoices.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium">Graad
            <select value={graad} onChange={(event) => setGraad(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal">
              <option value="">Alle graden</option>
              {graadChoices.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
        {needle.trim() ? <p className="mt-2 text-xs text-muted">{rows.length} resultaten</p> : null}
        <ul className="mt-3 flex max-h-96 flex-col gap-2 overflow-y-auto">
          {rows.map((goal) => (
            <li key={goal.id} className="rounded-xl bg-page px-3 py-2 text-sm">
              <p className="font-semibold">{goal.doelCode} · {goal.titel}</p>
              <p className="text-muted">{goal.omschrijving}</p>
              <p className="mt-1 text-xs text-ihh-blue">{goal.llinkid} · {goal.vak} · {goal.graad} · {goal.minimum ? "minimumdoel" : "verdiepingsdoel"}{goal.rubriek ? ` · ${goal.rubriek}` : ""} · {goal.reviewState === "gecontroleerd" ? "gecontroleerd" : goal.reviewState === "vervallen" ? "vervallen" : "controle nodig"}</p>
            </li>
          ))}
        </ul>
        {rows.length >= 40 ? <p className="mt-2 text-xs text-muted">40 resultaten. Verfijn op naam, code of vak.</p> : null}
      </section>
    </div>
  );
}

export function CoverageBoard({ subject, classes }: { subject: string; classes?: string[] }) {
  const [klas, setKlas] = useState("");
  const [planId, setPlanId] = useState("");
  const [desk, setDesk] = useState<{ note: string; needsChoice: boolean; plans: { id: string; title: string; context: string }[]; rows: { id: string; llinkid: string; doelCode: string; titel: string; planned: number; evaluated: number; tone: string }[] } | null>(null);
  const choices = (classes ?? []).filter(Boolean);
  useEffect(() => {
    if (!subject) return;
    getCoverage({ data: { subject, className: klas, planId } }).then(setDesk).catch(() => setDesk(null));
  }, [subject, klas, planId]);
  if (!subject) return null;
  const rows = desk?.rows ?? [];
  const done = rows.filter((row) => row.tone === "groen").length;
  const touched = rows.filter((row) => row.tone !== "grijs").length;
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Doelendekking</h2>
      <p className="mt-1 text-sm text-muted">{subject}{klas ? ` · ${klas}` : " · alle klassen"} · {done} van {rows.length} behandeld en geëvalueerd, {touched} al in een les.</p>
      <p className="mt-1 text-sm">{desk?.note}</p>
      {choices.length > 1 ? (
        <label className="mt-2 block text-sm font-medium">Klas
          <select value={klas} onChange={(event) => { setKlas(event.target.value); setPlanId(""); }} className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 text-base font-normal">
            <option value="">Alle klassen</option>
            {choices.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
      ) : null}
      {desk?.needsChoice ? (
        <label className="mt-2 block text-sm font-medium">Leerplan
          <select value={planId} onChange={(event) => setPlanId(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 text-base font-normal">
            <option value="">Kies expliciet</option>
            {desk.plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.title} · {plan.context}</option>)}
          </select>
        </label>
      ) : null}
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-chip">
        <span className="block h-full bg-ok" style={{ width: `${(done / Math.max(rows.length, 1)) * 100}%` }} />
      </div>
      {rows.length === 0 ? <p className="mt-3 text-sm text-muted">{desk?.needsChoice && !planId ? "Kies het leerplan. Zonder keuze toont Klopt geen doelen." : "Nog geen leerplandoelen voor deze keuze. Importeer ze onder Leerplankoppelingen, na een voorbeeld."}</p> : (
        <ul className="mt-3 flex flex-col gap-1">
          {rows.map((row) => (
            <li key={row.id} className="flex items-start justify-between gap-2 rounded-xl bg-page px-3 py-2 text-sm">
              <span><span className="font-semibold">{row.doelCode}</span> {row.titel}<span className="block text-xs text-muted">{row.llinkid} · {row.planned} lessen · {row.evaluated} toetsen</span></span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${row.tone === "groen" ? "bg-ok-soft text-ok" : row.tone === "oranje" ? "bg-ihh-orange-soft text-ihh-orange-ink" : "bg-chip text-muted"}`}>
                {row.tone === "groen" ? "Behandeld en geëvalueerd" : row.tone === "oranje" ? "Enkel in de les" : "Nog niet ingepland"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function SheetDesk({ subject }: { subject: string }) {
  const [title, setTitle] = useState("");
  const [theme, setTheme] = useState("");
  const [duration, setDuration] = useState("1");
  const [startNote, setStartNote] = useState("");
  const [material, setMaterial] = useState("");
  const [instap, setInstap] = useState("");
  const [instapMin, setInstapMin] = useState("8");
  const [kern, setKern] = useState("");
  const [kernMin, setKernMin] = useState("30");
  const [slotText, setSlotText] = useState("");
  const [slotMin, setSlotMin] = useState("10");
  const [differentiation, setDifferentiation] = useState("");
  const [pupilText, setPupilText] = useState("");
  const [teacherNote, setTeacherNote] = useState("");
  const [attachments, setAttachments] = useState("");
  const [goalIds, setGoalIds] = useState<string[]>([]);
  const [links, setLinks] = useState<LessonLink[]>([]);
  const [saved, setSaved] = useState<{ id: string; title: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string>("");
  function refresh() {
    listSheets({ data: { subject } }).then((rows) => setSaved(rows.map((row) => ({ id: row.id, title: row.title })))).catch(() => setSaved([]));
  }
  useEffect(() => { refresh(); }, [subject]);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Lesfiches</h2>
      <p className="mt-1 text-sm text-muted">Een fiche hoort bij {subject || "het vak"}. Koppel ze later met één klik aan een lesuur.</p>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      <form className="mt-3 grid gap-2" onSubmit={(event) => {
        event.preventDefault();
        saveSheet({
          data: {
            subject, title, theme, duration, startNote, material, instap, instapMin: Number(instapMin), kern, kernMin: Number(kernMin),
            slotText, slotMin: Number(slotMin), differentiation, pupilText, teacherNote, attachments, links, goalIds,
          },
        }).then(() => { setTitle(""); refresh(); }).catch((caught) => setError(errorText(caught)));
      }}>
        <Input label="Titel" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Project Duurzaam Wonen — Les 2: Isolatie" required />
        <Input label="Thema / bundel" value={theme} onChange={(event) => setTheme(event.target.value)} />
        <label className="text-sm font-medium">Duur
          <select value={duration} onChange={(event) => setDuration(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal">
            <option value="1">1 lesuur</option>
            <option value="2">2 lesuren / blokuur</option>
          </select>
        </label>
        <textarea value={startNote} onChange={(event) => setStartNote(event.target.value)} placeholder="Beginsituatie" className="min-h-16 rounded-xl border border-line px-3 py-2 text-sm" />
        <textarea value={material} onChange={(event) => setMaterial(event.target.value)} placeholder="Benodigd materiaal" className="min-h-16 rounded-xl border border-line px-3 py-2 text-sm" />
        <div className="grid gap-2 sm:grid-cols-[1fr_6rem]">
          <textarea value={instap} onChange={(event) => setInstap(event.target.value)} placeholder="Instap (oriëntatie)" className="min-h-16 rounded-xl border border-line px-3 py-2 text-sm" />
          <Input label="Minuten" value={instapMin} onChange={(event) => setInstapMin(event.target.value)} />
        </div>
        <div className="grid gap-2 sm:grid-cols-[1fr_6rem]">
          <textarea value={kern} onChange={(event) => setKern(event.target.value)} placeholder="Kern (verwerking)" className="min-h-20 rounded-xl border border-line px-3 py-2 text-sm" />
          <Input label="Minuten" value={kernMin} onChange={(event) => setKernMin(event.target.value)} />
        </div>
        <div className="grid gap-2 sm:grid-cols-[1fr_6rem]">
          <textarea value={slotText} onChange={(event) => setSlotText(event.target.value)} placeholder="Slot (synthese / reflectie)" className="min-h-16 rounded-xl border border-line px-3 py-2 text-sm" />
          <Input label="Minuten" value={slotMin} onChange={(event) => setSlotMin(event.target.value)} />
        </div>
        <textarea value={differentiation} onChange={(event) => setDifferentiation(event.target.value)} placeholder="Differentiatie: remediëring en uitbreiding" className="min-h-16 rounded-xl border border-line px-3 py-2 text-sm" />
        <textarea value={pupilText} onChange={(event) => setPupilText(event.target.value)} placeholder="Wat leerlingen zien in het lesuur" className="min-h-16 rounded-xl border border-line px-3 py-2 text-sm" />
        <textarea value={teacherNote} onChange={(event) => setTeacherNote(event.target.value)} placeholder="Privé-notitie en verbetersleutel" className="min-h-16 rounded-xl border border-ihh-orange/40 bg-ihh-orange-soft px-3 py-2 text-sm" />
        <textarea value={attachments} onChange={(event) => setAttachments(event.target.value)} placeholder="Bijlagen: één per regel, naam en link" className="min-h-16 rounded-xl border border-line px-3 py-2 text-sm" />
        <GoalPicker selected={goalIds} onChange={setGoalIds} subject={subject} />
        <button type="button" className="self-start text-sm font-semibold text-ihh-blue" onClick={() => setLinks((current) => [...current, blankLink()])}>Link op de fiche</button>
        {links.map((link) => (
          <div key={link.id} className="grid gap-2 sm:grid-cols-2">
            <label className="text-sm font-medium">Type
              <select value={link.kind} onChange={(event) => setLinks((current) => current.map((item) => item.id === link.id ? { ...item, kind: event.target.value as LinkKind } : item))} className="mt-1 h-10 w-full rounded-xl border border-line bg-page px-2 font-normal">
                {kinds.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium">Zichtbaarheid
              <select value={link.audience} onChange={(event) => setLinks((current) => current.map((item) => item.id === link.id ? { ...item, audience: event.target.value as LessonLink["audience"] } : item))} className="mt-1 h-10 w-full rounded-xl border border-line bg-page px-2 font-normal">
                <option value="class">Leerlingen + leerkracht</option>
                <option value="staff">Enkel leerkracht</option>
              </select>
            </label>
            <Input label="Linktitel" value={link.title} onChange={(event) => setLinks((current) => current.map((item) => item.id === link.id ? { ...item, title: event.target.value } : item))} />
            <Input label="URL" value={link.url} onChange={(event) => setLinks((current) => current.map((item) => item.id === link.id ? { ...item, url: event.target.value } : item))} placeholder={link.kind === "bordboek" ? "https://… pagina in het bordboek" : "https://"} />
            {link.kind === "bordboek" ? <p className="text-xs text-muted sm:col-span-2">De pagina opent bij de uitgever. Klopt haalt het bordboek niet binnen.</p> : null}
            {link.kind === "bookwidgets" ? <Input label="BookWidgets-code" value={link.code} onChange={(event) => setLinks((current) => current.map((item) => item.id === link.id ? { ...item, code: event.target.value } : item))} /> : null}
          </div>
        ))}
        <Button type="submit">Fiche bewaren</Button>
      </form>
      <ul className="mt-3 flex flex-col gap-1">
        {saved.map((sheet) => (
          <li key={sheet.id} className="flex items-center justify-between text-sm">
            <span>{sheet.title}</span>
            <button type="button" className="font-semibold text-ihh-blue" onClick={() => getSheet({ data: sheet.id }).then((full) => setPreview(full ? printSheet(full) : "")).catch((caught) => setError(errorText(caught)))}>Afdrukken</button>
          </li>
        ))}
      </ul>
      {preview ? (
        <div className="lesson-print mt-3">
          <style>{`@media print { body * { visibility: hidden !important; } .lesson-print, .lesson-print * { visibility: visible !important; } .lesson-print { position: absolute; left: 0; top: 0; width: 100%; background: white; color: black; } .lesson-print button { display: none !important; } }`}</style>
          <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => window.print()}>Afdrukken of bewaren als PDF</button>
          <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-page p-3 text-sm">{preview}</pre>
        </div>
      ) : null}
    </section>
  );
}

function printSheet(sheet: { title: string; theme: string; duration: string; start_note: string; material: string; instap: string; instap_min: number; kern: string; kern_min: number; slot_text: string; slot_min: number; differentiation: string; pupil_text: string; teacher_note: string; attachments: string; goals: GoalChip[] }): string {
  const goals = sheet.goals.map((goal) => `${goal.doelCode} ${goal.titel} (${goal.llinkid})`).join("\n");
  return [
    sheet.title,
    sheet.theme,
    sheet.duration === "2" ? "2 lesuren" : "1 lesuur",
    "",
    "Leerplandoelen",
    goals,
    "",
    "Beginsituatie",
    sheet.start_note,
    "",
    "Materiaal",
    sheet.material,
    "",
    `Instap (${sheet.instap_min} min)`,
    sheet.instap,
    "",
    `Kern (${sheet.kern_min} min)`,
    sheet.kern,
    "",
    `Slot (${sheet.slot_min} min)`,
    sheet.slot_text,
    "",
    "Differentiatie",
    sheet.differentiation,
    "",
    "Voor de leerlingen",
    sheet.pupil_text,
    "",
    "Enkel leerkracht",
    sheet.teacher_note,
    "",
    "Bijlagen",
    sheet.attachments,
  ].filter((line) => line !== undefined).join("\n");
}

import { Fragment, useEffect, useState } from "react";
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
} from "@/features/lessons/api";
import { lessonPlanChoice } from "@/features/lessons/plans-api";
import { CurriculumLinks } from "@/features/lessons/plans-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: any) {
  if (error instanceof Error && error.message && !error.message.includes("\n"))
    return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}
const kinds = [
  {
    id: "bordboek",
    label: "Bordboek",
  },
  {
    id: "bookwidgets",
    label: "BookWidgets",
  },
  {
    id: "youtube",
    label: "YouTube",
  },
  {
    id: "web",
    label: "Website / artikel",
  },
  {
    id: "presentatie",
    label: "Presentatie / Canva",
  },
  {
    id: "geogebra",
    label: "GeoGebra / oefening",
  },
  {
    id: "andere",
    label: "Andere",
  },
];
function badge(kind: any) {
  if (kind === "bordboek") return "bg-ihh-blue text-on-primary";
  if (kind === "bookwidgets") return "bg-ihh-orange-soft text-ihh-orange-ink";
  if (kind === "youtube") return "bg-danger-soft text-danger";
  if (kind === "geogebra") return "bg-ok-soft text-ok";
  if (kind === "presentatie") return "bg-[#efe6f6] text-[#7A4E9A]";
  if (kind === "web") return "bg-ihh-blue-soft text-ihh-blue";
  return "bg-chip text-ink";
}
function blankLink() {
  return {
    id: crypto.randomUUID(),
    kind: "web",
    title: "",
    url: "",
    code: "",
    audience: "class",
  };
}
export function GoalPicker({
  selected,
  onChange,
  subject,
  knownGoals,
  slotId,
  classId,
  subjectId,
}: any) {
  const vak = (subject ?? "").split("·")[0]?.trim() ?? "";
  const [query, setQuery] = useState("");
  const [onlyMine, setOnlyMine] = useState(Boolean(vak));
  const [hits, setHits] = useState<any[]>([]);
  const [known, setKnown] = useState<Map<any, any>>(() => new Map());
  const [choice, setChoice] = useState<any>(null);
  const [planId, setPlanId] = useState("");
  useEffect(() => {
    if (!knownGoals?.length) return;
    setKnown((current: any) => {
      const next = new Map(current);
      let changed = false;
      for (const goal of knownGoals)
        if (!next.has(goal.id)) {
          next.set(goal.id, goal);
          changed = true;
        }
      return changed ? next : current;
    });
  }, [knownGoals]);
  useEffect(() => {
    if (!slotId && !classId && !subject) return;
    lessonPlanChoice({
      data: {
        slotId,
        classId,
        subjectId,
        subject,
      },
    })
      .then((next: any) => {
        setChoice(next);
        setPlanId(next.kind === "one" ? (next.plans[0]?.id ?? "") : "");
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
      searchGoals({
        data: {
          query: needle,
          vak: planId ? "" : onlyMine ? vak : "",
          planId,
        },
      })
        .then((rows: any) => {
          setHits(rows);
          setKnown((current: any) => {
            const next = new Map(current);
            for (const goal of rows) next.set(goal.id, goal);
            return next;
          });
        })
        .catch(() => setHits([]));
    }, 200);
    return () => window.clearTimeout(handle);
  }, [query, vak, onlyMine, planId, choice?.kind]);
  function toggle(goal: any) {
    onChange(
      selected.includes(goal.id)
        ? selected.filter((id: any) => id !== goal.id)
        : [...selected, goal.id],
    );
  }
  const picked = selected.map((id: any) => known.get(id)).filter((goal: any) => Boolean(goal));
  return (
    <div className="flex flex-col gap-2">
      {choice?.kind === "none" ? (
        <p className="text-xs text-muted">
          Nog niet gekoppeld. Een beheerder doet dat één keer onder Leerplankoppelingen. De doelen
          hieronder zijn niet officieel geverifieerd.
        </p>
      ) : null}
      {choice?.kind === "one" ? (
        <p className="text-xs text-muted">
          {choice.plans[0]?.title} · {choice.plans[0]?.statusText}. Je hoeft de koppeling niet
          opnieuw te maken.
        </p>
      ) : null}
      {choice?.kind === "many" ? (
        <label className="text-sm font-medium">
          Kies het leerplan
          <select
            value={planId}
            onChange={(event: any) => setPlanId(event.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal"
          >
            <option value="">Kies expliciet</option>
            {choice.plans.map((plan: any) => (
              <option key={plan.id} value={plan.id}>
                {plan.title} · {plan.context}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <Input
        label="Leerplandoel zoeken"
        value={query}
        onChange={(event: any) => setQuery(event.target.value)}
        placeholder="Naam, code of vak"
      />
      {vak ? (
        <button
          type="button"
          className="self-start text-xs font-semibold text-ihh-blue"
          onClick={() => setOnlyMine((value: any) => !value)}
        >
          {onlyMine ? `Enkel ${vak}` : "Alle vakken"}
        </button>
      ) : null}
      {picked.length > 0 ? (
        <ul className="flex flex-wrap gap-1">
          {picked.map((goal: any) => (
            <li key={goal.id}>
              <button
                type="button"
                onClick={() => toggle(goal)}
                className="rounded-full bg-ihh-blue-soft px-2 py-1 text-xs font-medium text-ihh-blue"
              >
                {goal.doelCode} · {goal.llinkid}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {query.trim().length < 2 ? (
        <p className="text-xs text-muted">Typ minstens twee letters om een doel te zoeken.</p>
      ) : hits.length === 0 ? (
        <p className="text-xs text-muted">
          {planId
            ? "Geen doelen in dit leerplan. Importeren gebeurt onder Leerplankoppelingen, na een voorbeeld. Klopt valt niet terug op de startset."
            : "Geen doelen zonder bevestigd leerplan. De startset is niet officieel."}
        </p>
      ) : (
        <ul className="flex max-h-40 flex-col gap-1 overflow-y-auto">
          {hits.slice(0, 8).map((goal: any) => (
            <li key={goal.id}>
              <button
                type="button"
                onClick={() => toggle(goal)}
                className={`w-full rounded-xl px-2 py-1.5 text-left text-sm ${selected.includes(goal.id) ? "bg-ihh-blue-soft" : "hover:bg-page"}`}
              >
                <span className="font-semibold">{goal.doelCode}</span> {goal.titel}
                <span className="mt-0.5 block text-xs text-muted">
                  {goal.llinkid} · {goal.vak} · {goal.graad} ·{" "}
                  {goal.reviewState === "gecontroleerd"
                    ? "gecontroleerd"
                    : goal.reviewState === "vervallen"
                      ? "vervallen"
                      : "controle nodig"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
export function LessonPack({ slotId, date, subject, marks, onSaved }: any) {
  const [ready, setReady] = useState(false);
  const [staff, setStaff] = useState(false);
  const [pupil, setPupil] = useState("");
  const [note, setNote] = useState("");
  const [links, setLinks] = useState<any[]>([]);
  const [goalIds, setGoalIds] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [error, setError] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [copyOpen, setCopyOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  function load() {
    getLessonPack({
      data: {
        slotId,
        occursOn: date,
      },
    })
      .then((pack: any) => {
        setStaff(pack.staff);
        setPupil(pack.pupilText);
        setNote(pack.teacherNote ?? "");
        setLinks(pack.links);
        setGoals(pack.goals);
        setGoalIds(pack.goals.map((goal: any) => goal.id));
        setReady(true);
      })
      .catch((caught: any) => {
        setError(errorText(caught));
        setReady(true);
      });
  }
  useEffect(() => {
    setReady(false);
    load();
  }, [slotId, date]);
  function patchLink(id: any, next: any) {
    setLinks((current: any) =>
      current.map((item: any) =>
        item.id === id
          ? {
              ...item,
              ...next,
            }
          : item,
      ),
    );
  }
  if (!ready) return <div className="mt-4 h-16 animate-pulse rounded-2xl bg-chip" />;
  if (!staff && !pupil && links.length === 0 && goals.length === 0 && !error) return null;
  return (
    <section className="mt-4 flex flex-col gap-3 rounded-2xl border border-line bg-page p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Lesinhoud</h3>
        {staff ? (
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setSheetOpen(true)}>
              Lesfiche
            </Button>
            <Button type="button" onClick={() => setCopyOpen(true)}>
              Kopieer naar andere momenten
            </Button>
          </div>
        ) : null}
      </div>
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      {staff || pupil ? (
        <div>
          <p className="text-sm font-semibold">Voor de leerlingen</p>
          {staff ? (
            <textarea
              value={pupil}
              onChange={(event: any) => setPupil(event.target.value)}
              placeholder="Eerste regel komt op het rooster. Daaronder: wat er gebeurt en wat ze meebrengen."
              className="mt-1 min-h-24 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm"
            />
          ) : (
            <p className="mt-1 whitespace-pre-wrap text-sm">{pupil}</p>
          )}
        </div>
      ) : null}
      {staff ? (
        <div className="rounded-xl border border-dashed border-ihh-orange/50 bg-ihh-orange-soft p-3">
          <p className="text-sm font-semibold">Privé-lesnotitie leerkracht</p>
          <p className="mt-1 inline-flex rounded-full bg-ihh-orange px-2 py-0.5 text-xs font-semibold text-white">
            Enkel zichtbaar voor leerkrachten
          </p>
          <textarea
            value={note}
            onChange={(event: any) => setNote(event.target.value)}
            placeholder="Antwoordsleutel, timing, klasafspraak of geheugensteun. Leerlingen zien dit niet."
            className="mt-2 min-h-20 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm"
          />
        </div>
      ) : null}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold">Links</p>
        {links.length === 0 ? (
          <p className="text-sm text-muted">Nog geen link.</p>
        ) : (
          links.map((link: any) => (
            <div key={link.id} className="rounded-xl bg-surface p-2">
              {staff ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="text-sm font-medium">
                    Type
                    <select
                      value={link.kind}
                      onChange={(event: any) => patchLink(link.id, { kind: event.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-line bg-page px-2 font-normal"
                    >
                      {kinds.map((item: any) => (
                        <option key={item.id} value={item.id}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-sm font-medium">
                    Zichtbaarheid
                    <select
                      value={link.audience}
                      onChange={(event: any) =>
                        patchLink(link.id, { audience: event.target.value })
                      }
                      className="mt-1 h-10 w-full rounded-xl border border-line bg-page px-2 font-normal"
                    >
                      <option value="class">Leerlingen + leerkracht</option>
                      <option value="staff">Enkel leerkracht</option>
                    </select>
                  </label>
                  <Input
                    label="Titel"
                    value={link.title}
                    onChange={(event: any) => patchLink(link.id, { title: event.target.value })}
                    placeholder="BookWidgets: Hoofdstuk 2 — Reliëf"
                  />
                  <Input
                    label={link.kind === "bookwidgets" ? "URL of laat leeg bij een code" : "URL"}
                    value={link.url}
                    onChange={(event: any) => patchLink(link.id, { url: event.target.value })}
                    placeholder={
                      link.kind === "bordboek"
                        ? "https://… pagina in iDiddit, Scoodle of Plantyn"
                        : "https://"
                    }
                  />
                  {link.kind === "bordboek" ? (
                    <p className="text-xs text-muted sm:col-span-2">
                      Plak de link van het bordboek. iDiddit, diddit, Scoodle, Plantyn en Die Keure
                      openen in een nieuw tabblad. Inloggen blijft bij de uitgever.
                    </p>
                  ) : null}
                  {link.kind === "bookwidgets" ? (
                    <Input
                      label="BookWidgets-code"
                      value={link.code}
                      onChange={(event: any) => patchLink(link.id, { code: event.target.value })}
                    />
                  ) : null}
                  <button
                    type="button"
                    className="self-end text-sm font-semibold text-ihh-orange"
                    onClick={() =>
                      setLinks((current: any) => current.filter((item: any) => item.id !== link.id))
                    }
                  >
                    Link weg
                  </button>
                </div>
              ) : (
                <ClassLink link={link} />
              )}
            </div>
          ))
        )}
        {staff ? (
          <button
            type="button"
            className="self-start text-sm font-semibold text-ihh-blue"
            onClick={() => setLinks((current: any) => [...current, blankLink()])}
          >
            Link toevoegen
          </button>
        ) : null}
      </div>
      {staff ? (
        <p className="text-xs text-muted">
          Bewaar de lesinhoud. Een doel dat je hier koppelt, komt afgevinkt op de pagina
          Leerplandoelen.
        </p>
      ) : null}
      {staff ? (
        <GoalPicker
          selected={goalIds}
          onChange={setGoalIds}
          subject={subject}
          knownGoals={goals}
          slotId={slotId}
        />
      ) : goals.length > 0 ? (
        <ul className="flex flex-wrap gap-1">
          {goals.map((goal: any) => (
            <li
              key={goal.id}
              className="rounded-full bg-ihh-blue-soft px-2 py-1 text-xs text-ihh-blue"
            >
              {goal.doelCode} · {goal.llinkid}
            </li>
          ))}
        </ul>
      ) : null}
      {staff && marks.length > 0 ? (
        <MarkGoals marks={marks} subject={subject} slotId={slotId} />
      ) : null}
      {staff ? (
        <div className="sticky bottom-0 -mx-3 bg-page/95 px-3 py-2 backdrop-blur">
          <Button
            type="button"
            loading={busy}
            onClick={() => {
              setBusy(true);
              saveLessonPack({
                data: {
                  slotId,
                  occursOn: date,
                  pupilText: pupil,
                  teacherNote: note,
                  links,
                  goalIds,
                },
              })
                .then(() => {
                  load();
                  onSaved?.();
                })
                .catch((caught: any) => setError(errorText(caught)))
                .finally(() => setBusy(false));
            }}
          >
            Lesinhoud bewaren
          </Button>
        </div>
      ) : null}
      {copyOpen ? (
        <CopyDialog slotId={slotId} date={date} onClose={() => setCopyOpen(false)} />
      ) : null}
      {sheetOpen ? (
        <SheetDialog
          subject={subject}
          slotId={slotId}
          date={date}
          onClose={() => {
            setSheetOpen(false);
            load();
          }}
        />
      ) : null}
    </section>
  );
}
function ClassLink({ link }: any) {
  const body = (
    <Fragment>
      <span className={`w-fit rounded-full px-2 py-0.5 text-xs font-semibold ${badge(link.kind)}`}>
        {kinds.find((item: any) => item.id === link.kind)?.label}
      </span>
      <span className="mt-1 text-sm font-semibold text-ihh-blue">
        {link.title || link.url || link.code}
      </span>
      {link.code ? <span className="text-xs text-muted">Code {link.code}</span> : null}
    </Fragment>
  );
  return (
    <div className="flex items-start justify-between gap-2">
      {link.url ? (
        <a href={link.url} target="_blank" rel="noreferrer" className="flex min-w-0 flex-col">
          {body}
        </a>
      ) : (
        <div className="flex min-w-0 flex-col">{body}</div>
      )}
      {link.code ? (
        <button
          type="button"
          className="shrink-0 text-xs font-semibold text-ihh-blue"
          onClick={() => void navigator.clipboard?.writeText(link.code)}
        >
          Kopieer code
        </button>
      ) : null}
    </div>
  );
}
function MarkGoals({ marks, subject, slotId }: any) {
  const [open, setOpen] = useState("");
  const [goalIds, setGoalIds] = useState<any[]>([]);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (!open) return;
    getItemGoals({ data: open })
      .then(setGoalIds)
      .catch(() => setGoalIds([]));
  }, [open]);
  return (
    <div>
      <p className="text-sm font-semibold">Leerplandoelen bij een taak of toets</p>
      <ul className="mt-1 flex flex-col gap-1">
        {marks.map((mark: any) => (
          <li key={mark.id} className="rounded-xl bg-surface px-2 py-1.5 text-sm">
            <button
              type="button"
              className="font-medium text-ihh-blue"
              onClick={() => {
                setOpen(open === mark.id ? "" : mark.id);
                setNote("");
              }}
            >
              {mark.title}
            </button>
            {open === mark.id ? (
              <div className="mt-2">
                <GoalPicker
                  selected={goalIds}
                  onChange={setGoalIds}
                  subject={subject}
                  slotId={slotId}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setItemGoals({
                      data: {
                        itemId: mark.id,
                        goalIds,
                      },
                    })
                      .then(() => setNote("Gekoppeld."))
                      .catch(() => setNote("Koppelen lukte niet."))
                  }
                >
                  Doelen koppelen
                </Button>
                {note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
function targetKey(item: any) {
  return `${item.slotId}|${item.occursOn}`;
}
const dayNamesCopy = ["", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag"];
export function CopyDialog({
  slotId,
  date,
  onClose,
}: {
  slotId: string;
  date: string;
  onClose: () => void;
}) {
  const [desk, setDesk] = useState<any>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [weekStart, setWeekStart] = useState("");
  const [className, setClassName] = useState("");
  const [subject, setSubject] = useState("");
  const [parts, setParts] = useState({
    pupil: true,
    teacher: true,
    links: true,
    goals: true,
    sheet: true,
    files: true,
    agenda: true,
    marks: true,
  });
  const [onlyEmpty, setOnlyEmpty] = useState(false);
  const [dayFocus, setDayFocus] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    copyChoices({ data: { slotId, occursOn: date } })
      .then((next: any) => {
        setDesk(next);
        setClassName("");
        setSubject(next.subject);
        setDayFocus(next.day >= 1 && next.day <= 5 ? next.day : 1);
        const home =
          next.targets.find((item: any) => item.self)?.weekStart ??
          next.targets[0]?.weekStart ??
          "";
        setWeekStart(home);
      })
      .catch((caught: unknown) => setError(errorText(caught)));
  }, [slotId, date]);
  const partLabels = [
    ["agenda", "Onderwerp"],
    ["marks", "Taken"],
    ["pupil", "Tekst leerlingen"],
    ["teacher", "Privé-notitie"],
    ["links", "Links"],
    ["goals", "Doelen"],
    ["sheet", "Fiche"],
    ["files", "Bijlagen"],
  ] as const;
  const targets = desk?.targets ?? [];
  const weeks = [...new Map(targets.map((item: any) => [item.weekStart, item.week])).entries()] as [
    string,
    string,
  ][];
  const weekIndex = Math.max(
    0,
    weeks.findIndex(([start]) => start === weekStart),
  );
  const classes = [...new Set(targets.map((item: any) => item.className))] as string[];
  const subjectNames = [
    ...new Set(
      targets
        .filter((item: any) => className === "" || item.className === className)
        .map((item: any) => item.subject),
    ),
  ] as string[];
  const visible = targets.filter(
    (item: any) =>
      item.weekStart === weekStart &&
      (className === "" || item.className === className) &&
      (subject === "" || item.subject === subject),
  );
  const highest = visible.reduce((max: number, item: any) => Math.max(max, Number(item.period) || 0), 0);
  const hours = Array.from({ length: Math.max(highest, 7) }, (_, index) => index + 1);
  function toggle(item: any) {
    if (item.self || item.past) return;
    const key = targetKey(item);
    setChosen((current) =>
      current.includes(key) ? current.filter((id) => id !== key) : [...current, key],
    );
  }
  function pickVisible(list: any[]) {
    const keys = list.filter((item) => !item.self && !item.past).map(targetKey);
    setChosen((current) => [...new Set([...current, ...keys])]);
  }
  function pickClass(next: string) {
    setClassName(next);
    const names = new Set(
      targets
        .filter((item: any) => next === "" || item.className === next)
        .map((item: any) => item.subject),
    );
    if (subject && !names.has(subject))
      setSubject(desk?.subject && names.has(desk.subject) ? desk.subject : "");
  }
  function caption(item: any) {
    return [className === "" ? item.className : "", subject === "" ? item.subject : ""]
      .filter(Boolean)
      .join(" · ");
  }
  if (typeof document === "undefined") return null;
  const pill = "h-7 rounded-full px-2.5 text-xs font-semibold";
  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/40 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Lesuren kiezen"
    >
      <div className="flex h-[100dvh] max-h-[100dvh] w-full max-w-6xl flex-col overflow-hidden bg-surface shadow-soft sm:h-auto sm:max-h-[92vh] sm:rounded-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line px-3 py-2">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold">
              Kopiëren
              {desk ? ` · ${desk.subject}${desk.className ? ` · ${desk.className}` : ""}` : ""}
            </h2>
            <p className="truncate text-xs text-muted">
              Vink de uren aan. Ze staan per dag onder elkaar. Andere klassen neemt enkel dit vak. Een tweede vak kies je zelf.
            </p>
          </div>
          <button
            type="button"
            className="shrink-0 text-sm font-medium text-ihh-blue"
            onClick={onClose}
          >
            {done ? "Klaar" : "Sluiten"}
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 py-2">
          {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
          {done ? <p className="text-sm text-ok">{done}</p> : null}
          {!desk && !error ? <div className="h-28 animate-pulse rounded-xl bg-chip" /> : null}
          {desk && targets.length === 0 ? (
            <p className="text-sm text-muted">
              Geen ander lesmoment van dit vak in de komende weken.
            </p>
          ) : null}
          {desk && targets.length > 0 ? (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  className="h-8 rounded-lg border border-line px-2 text-xs font-medium"
                  disabled={weekIndex <= 0}
                  onClick={() => setWeekStart(weeks[weekIndex - 1]?.[0] ?? weekStart)}
                >
                  Vorige
                </button>
                <p className="min-w-28 text-xs font-semibold">{weeks[weekIndex]?.[1] ?? "Week"}</p>
                <button
                  type="button"
                  className="h-8 rounded-lg border border-line px-2 text-xs font-medium"
                  disabled={weekIndex >= weeks.length - 1}
                  onClick={() => setWeekStart(weeks[weekIndex + 1]?.[0] ?? weekStart)}
                >
                  Volgende
                </button>
                {classes.length > 1 ? (
                  <select
                    value={className}
                    onChange={(event) => pickClass(event.target.value)}
                    className="h-8 rounded-lg border border-line bg-surface px-2 text-xs"
                    aria-label="Klas"
                  >
                    <option value="">Alle klassen</option>
                    {classes.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                ) : null}
                <button
                  type="button"
                  className="h-8 rounded-full bg-ihh-blue-soft px-2.5 text-xs font-semibold text-ihh-blue"
                  onClick={() => pickVisible(visible)}
                >
                  Deze week
                </button>
                <button
                  type="button"
                  className="h-8 rounded-full bg-ihh-blue-soft px-2.5 text-xs font-semibold text-ihh-blue"
                  onClick={() =>
                    pickVisible(visible.filter((item: any) => item.kind === "parallel"))
                  }
                >
                  Andere klassen
                </button>
                <button
                  type="button"
                  className="h-8 rounded-full px-2 text-xs font-semibold text-muted"
                  onClick={() => setChosen([])}
                >
                  Niets
                </button>
              </div>
              {subjectNames.length > 1 ? (
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-xs text-muted">
                    {className ? `Vakken van ${className}` : "Vak"}
                  </span>
                  {subjectNames.map((name) => (
                    <button
                      key={name}
                      type="button"
                      className={`${pill} ${subject === name ? "bg-ihh-blue text-on-primary" : "bg-chip"}`}
                      onClick={() => setSubject(name)}
                    >
                      {name}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`${pill} ${subject === "" ? "bg-ihh-blue text-on-primary" : "bg-chip"}`}
                    onClick={() => setSubject("")}
                  >
                    Alle vakken
                  </button>
                </div>
              ) : null}
              {visible.length === 0 ? (
                <p className="text-sm text-muted">Geen uren in deze week voor deze keuze.</p>
              ) : (
                <>
                  <div className="grid grid-cols-5 gap-1 lg:hidden">
                    {dayNamesCopy.slice(1).map((label, index) => {
                      const day = index + 1;
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => setDayFocus(day)}
                          className={`h-11 rounded-xl text-sm font-semibold ${dayFocus === day ? "bg-ihh-blue text-on-primary" : "bg-page text-muted"}`}
                        >
                          {label.slice(0, 2)}
                        </button>
                      );
                    })}
                  </div>
                  <div className="grid gap-3 lg:grid-cols-5">
                    {[1, 2, 3, 4, 5].map((day) => (
                      <div key={day} className={day === dayFocus ? "flex flex-col gap-1" : "hidden flex-col gap-1 lg:flex"}>
                        <p className="hidden text-sm font-semibold lg:block">{dayNamesCopy[day]}</p>
                        {hours.map((period) => {
                          const items = visible
                            .filter((item: any) => item.day === day && item.period === period)
                            .sort(
                              (a: any, b: any) =>
                                a.className.localeCompare(b.className, "nl") ||
                                a.subject.localeCompare(b.subject, "nl"),
                            );
                          return (
                            <div key={period} className="flex min-h-12 flex-col gap-1">
                              <span className="text-[11px] font-semibold text-muted">Uur {period}</span>
                              {items.length === 0 ? (
                                <span className="rounded-lg border border-dashed border-line px-2 py-2 text-xs text-muted">—</span>
                              ) : (
                                items.map((item: any) => {
                                  const key = targetKey(item);
                                  const on = chosen.includes(key);
                                  const name = caption(item);
                                  if (item.self) {
                                    return (
                                      <span key={key} className="rounded-lg border border-ihh-blue bg-ihh-blue-soft px-2 py-2 text-xs font-semibold text-ihh-blue">
                                        Dit uur{name ? ` · ${name}` : ""}
                                      </span>
                                    );
                                  }
                                  return (
                                    <button
                                      key={key}
                                      type="button"
                                      disabled={item.past || Boolean(done)}
                                      onClick={() => toggle(item)}
                                      className={`min-h-11 rounded-lg border px-2 py-2 text-left text-xs ${on ? "border-ihh-blue bg-ihh-blue font-semibold text-on-primary" : item.past ? "border-line bg-page text-muted" : "border-line bg-surface hover:border-ihh-blue"}`}
                                    >
                                      {name ? <span className="block truncate font-semibold">{name}</span> : null}
                                      <span className={`block ${on ? "text-white/80" : "text-muted"}`}>
                                        {item.past ? "voorbij" : item.filled ? "heeft tekst" : on ? "gekozen" : "leeg"}
                                      </span>
                                    </button>
                                  );
                                })
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          ) : null}
        </div>
        <div className="border-t border-line px-3 py-2">
          <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 sm:grid-cols-4">
            {partLabels.map(([key, label]) => (
              <label key={key} className="flex items-center gap-1.5 text-xs">
                <input
                  type="checkbox"
                  checked={parts[key]}
                  onChange={() => setParts((current) => ({ ...current, [key]: !current[key] }))}
                />
                {label}
              </label>
            ))}
          </div>
          <label className="mt-1.5 flex items-center gap-1.5 text-xs">
            <input
              type="checkbox"
              checked={onlyEmpty}
              onChange={() => setOnlyEmpty((value) => !value)}
            />
            Alleen lege uren
          </label>
          {chosen.length > 48 ? (
            <p className="mt-1 text-xs text-ihh-orange">
              Hoogstens 48 momenten per keer. Enkel de eerste 48 worden gekopieerd.
            </p>
          ) : null}
          <div className="mt-2">
            <Button
              type="button"
              loading={busy}
              disabled={chosen.length === 0 || Boolean(done)}
              onClick={() => {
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
                })
                  .then((message: any) => setDone(message))
                  .catch((caught: unknown) => setError(errorText(caught)))
                  .finally(() => setBusy(false));
              }}
            >
              Kopiëren naar{" "}
              {chosen.length === 0 ? "gekozen uren" : `${Math.min(chosen.length, 48)} uren`}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function SheetDialog({ subject, slotId, date, onClose }: any) {
  const [sheets, setSheets] = useState<any[]>([]);
  const [error, setError] = useState<any>(null);
  useEffect(() => {
    listSheets({ data: { subject } })
      .then(setSheets)
      .catch((caught: any) => setError(errorText(caught)));
  }, [subject]);
  return (
    <div className="rounded-xl border border-line bg-surface p-3">
      <p className="font-semibold">Lesfiche koppelen</p>
      {error ? <p className="mt-1 text-sm text-ihh-orange">{error}</p> : null}
      {sheets.length === 0 ? (
        <p className="mt-2 text-sm text-muted">
          Nog geen fiche voor {subject || "dit vak"}. Maak er een onder Vakken.
        </p>
      ) : (
        <ul className="mt-2 flex flex-col gap-1">
          {sheets.map((sheet: any) => (
            <li key={sheet.id} className="flex items-center justify-between gap-2 text-sm">
              <span>
                {sheet.title}
                {sheet.theme ? ` · ${sheet.theme}` : ""} ·{" "}
                {sheet.duration === "2" ? "2 lesuren" : "1 lesuur"}
              </span>
              <button
                type="button"
                className="font-semibold text-ihh-blue"
                onClick={() =>
                  attachSheet({
                    data: {
                      slotId,
                      occursOn: date,
                      sheetId: sheet.id,
                    },
                  })
                    .then(onClose)
                    .catch((caught: any) => setError(errorText(caught)))
                }
              >
                Koppelen
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="mt-2 text-sm font-semibold text-muted" onClick={onClose}>
        Sluiten
      </button>
    </div>
  );
}
export function GoalsDesk() {
  const [query, setQuery] = useState("");
  const [vak, setVak] = useState("");
  const [graad, setGraad] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [vakken, setVakken] = useState<any[]>([]);
  const [graden, setGraden] = useState<any[]>([]);
  const [admin, setAdmin] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [needle, setNeedle] = useState("");
  useEffect(() => {
    const handle = window.setTimeout(() => setNeedle(query), 200);
    return () => window.clearTimeout(handle);
  }, [query]);
  useEffect(() => {
    goalFilters()
      .then((filters: any) => {
        if (!filters.admin && filters.vakken.length === 0) {
          setHidden(true);
          return;
        }
        setAdmin(filters.admin);
        setVakken(filters.vakken);
        setGraden(filters.graden);
      })
      .catch(() => setHidden(true));
  }, []);
  useEffect(() => {
    searchGoals({
      data: {
        query: needle,
        vak,
        graad,
      },
    })
      .then((next: any) => {
        setHidden(false);
        setRows(next);
      })
      .catch(() => setHidden(true));
  }, [needle, vak, graad]);
  if (hidden) return null;
  const vakChoices =
    vakken.length > 0
      ? vakken
      : [
          "Techniek",
          "Aardrijkskunde",
          "Mens en samenleving",
          "Wiskunde",
          "Nederlands",
          "Frans",
          "Engels",
          "Natuurwetenschappen",
        ];
  const graadChoices = graden.length > 0 ? graden : ["1ste graad", "2de graad", "3de graad"];
  return (
    <div className="flex flex-col gap-4">
      {admin ? <CurriculumLinks /> : null}
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">Leerplandoelen</h2>
        <p className="mt-1 text-sm text-muted">
          Zoek op naam, code of vak. De startset is niet officieel gecontroleerd. Nieuwe doelen
          komen binnen via een bevestigd leerplan, na een voorbeeld.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Input
            label="Zoeken"
            value={query}
            onChange={(event: any) => setQuery(event.target.value)}
            placeholder="Naam, code of vak"
          />
          <label className="text-sm font-medium">
            Vak
            <select
              value={vak}
              onChange={(event: any) => setVak(event.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal"
            >
              <option value="">Alle vakken</option>
              {vakChoices.map((item: any) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Graad
            <select
              value={graad}
              onChange={(event: any) => setGraad(event.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal"
            >
              <option value="">Alle graden</option>
              {graadChoices.map((item: any) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        {needle.trim() ? <p className="mt-2 text-xs text-muted">{rows.length} resultaten</p> : null}
        <ul className="mt-3 flex max-h-96 flex-col gap-2 overflow-y-auto">
          {rows.map((goal: any) => (
            <li key={goal.id} className="rounded-xl bg-page px-3 py-2 text-sm">
              <p className="font-semibold">
                {goal.doelCode} · {goal.titel}
              </p>
              <p className="text-muted">{goal.omschrijving}</p>
              <p className="mt-1 text-xs text-ihh-blue">
                {goal.llinkid} · {goal.vak} · {goal.graad} ·{" "}
                {goal.minimum ? "minimumdoel" : "verdiepingsdoel"}
                {goal.rubriek ? ` · ${goal.rubriek}` : ""} ·{" "}
                {goal.reviewState === "gecontroleerd"
                  ? "gecontroleerd"
                  : goal.reviewState === "vervallen"
                    ? "vervallen"
                    : "controle nodig"}
              </p>
            </li>
          ))}
        </ul>
        {rows.length >= 40 ? (
          <p className="mt-2 text-xs text-muted">40 resultaten. Verfijn op naam, code of vak.</p>
        ) : null}
      </section>
    </div>
  );
}
export function CoverageBoard({ subject, classes }: any) {
  const [klas, setKlas] = useState("");
  const [planId, setPlanId] = useState("");
  const [show, setShow] = useState("alle");
  const [desk, setDesk] = useState<any>(null);
  const choices = (classes ?? []).filter(Boolean);
  useEffect(() => {
    if (!subject) return;
    getCoverage({
      data: {
        subject,
        className: klas,
        planId,
      },
    })
      .then(setDesk)
      .catch(() => setDesk(null));
  }, [subject, klas, planId]);
  if (!subject) return null;
  const rows = desk?.rows ?? [];
  const checked = rows.filter((row: any) => row.planned > 0).length;
  const evaluated = rows.filter((row: any) => row.tone === "groen").length;
  const visible = rows.filter(
    (row: any) => show === "alle" || (show === "open" ? row.planned === 0 : row.planned > 0),
  );
  const groups = new Map();
  for (const row of visible) {
    const key = row.graad || "Overige";
    const list = groups.get(key) ?? [];
    list.push(row);
    groups.set(key, list);
  }
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Leerplandoelen · {subject}</h2>
      <p className="mt-1 text-sm text-muted">
        {klas ? klas : "Alle klassen"} · {checked} van {rows.length} afgevinkt in de agenda.{" "}
        {evaluated} ook geëvalueerd met een toets of taak.
      </p>
      <p className="mt-1 text-sm">{desk?.note}</p>
      <p className="mt-1 text-sm text-muted">
        Een groen vinkje betekent: dit doel hangt aan minstens één lesuur. Dat gebeurt in de agenda,
        bij Lesinhoud, of als je een lesfiche met dat doel koppelt.
      </p>
      {choices.length > 1 ? (
        <label className="mt-2 block text-sm font-medium">
          Klas
          <select
            value={klas}
            onChange={(event: any) => {
              setKlas(event.target.value);
              setPlanId("");
            }}
            className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 text-base font-normal"
          >
            <option value="">Alle klassen</option>
            {choices.map((name: any) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      ) : null}
      {desk?.needsChoice ? (
        <label className="mt-2 block text-sm font-medium">
          Leerplan
          <select
            value={planId}
            onChange={(event: any) => setPlanId(event.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 text-base font-normal"
          >
            <option value="">Kies expliciet</option>
            {desk.plans.map((plan: any) => (
              <option key={plan.id} value={plan.id}>
                {plan.title} · {plan.context}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-chip">
        <span
          className="block h-full bg-ok"
          style={{ width: `${(checked / Math.max(rows.length, 1)) * 100}%` }}
        />
      </div>
      {rows.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            ["alle", "Alle"],
            ["open", "Nog open"],
            ["af", "Afgevinkt"],
          ].map(([id, label]: any) => (
            <button
              key={id}
              type="button"
              onClick={() => setShow(id)}
              className={`h-9 rounded-full px-3 text-sm font-semibold ${show === id ? "bg-ihh-blue text-on-primary" : "bg-page text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted">
          {desk?.needsChoice && !planId
            ? "Kies het leerplan. Zonder keuze toont Klopt geen doelen."
            : "Nog geen leerplandoelen voor deze keuze. Importeer ze onder Leerplankoppelingen, na een voorbeeld."}
        </p>
      ) : visible.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Niets in deze filter.</p>
      ) : (
        <div className="mt-3 flex flex-col gap-4">
          {[...groups.entries()].map(([graad, list]: any) => (
            <div key={graad}>
              {groups.size > 1 ? (
                <p className="text-xs font-semibold tracking-wide text-muted uppercase">{graad}</p>
              ) : null}
              <ul className="mt-1 flex flex-col gap-1">
                {list.map((row: any) => {
                  const planned = row.planned > 0;
                  return (
                    <li
                      key={row.id}
                      className="flex items-start gap-3 rounded-xl bg-page px-3 py-2 text-sm"
                    >
                      <span
                        aria-hidden
                        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded border text-sm font-bold ${planned ? "border-ok bg-ok text-white" : "border-line bg-surface text-transparent"}`}
                      >
                        ✓
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="font-semibold">{row.doelCode}</span> {row.titel}
                        <span className="block text-xs text-muted">
                          {row.llinkid} · {row.planned} {row.planned === 1 ? "les" : "lessen"} ·{" "}
                          {row.evaluated} {row.evaluated === 1 ? "toets" : "toetsen"}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${row.tone === "groen" ? "bg-ok-soft text-ok" : row.tone === "oranje" ? "bg-ihh-orange-soft text-ihh-orange-ink" : "bg-chip text-muted"}`}
                      >
                        {row.tone === "groen"
                          ? "Ingepland en geëvalueerd"
                          : planned
                            ? "Ingepland"
                            : "Nog open"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
function FieldArea({ label, value, onChange, hint, warm }: any) {
  return (
    <label className="text-sm font-medium">
      {label}
      {hint ? <span className="mt-0.5 block text-xs font-normal text-muted">{hint}</span> : null}
      <textarea
        value={value}
        onChange={(event: any) => onChange(event.target.value)}
        className={`mt-1 min-h-16 w-full rounded-xl border px-3 py-2 text-sm font-normal ${warm ? "border-ihh-orange/40 bg-ihh-orange-soft" : "border-line bg-page"}`}
      />
    </label>
  );
}
export function SheetDesk({ subject }: any) {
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
  const [goalIds, setGoalIds] = useState<any[]>([]);
  const [knownGoals, setKnownGoals] = useState<any[]>([]);
  const [links, setLinks] = useState<any[]>([]);
  const [sheetId, setSheetId] = useState("");
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState<any[]>([]);
  const [error, setError] = useState<any>(null);
  const [preview, setPreview] = useState("");
  function refresh() {
    listSheets({ data: { subject } })
      .then((rows: any) =>
        setSaved(
          rows.map((row: any) => ({
            id: row.id,
            title: row.title,
            theme: row.theme,
            duration: row.duration,
          })),
        ),
      )
      .catch(() => setSaved([]));
  }
  function blank() {
    setSheetId("");
    setTitle("");
    setTheme("");
    setDuration("1");
    setStartNote("");
    setMaterial("");
    setInstap("");
    setInstapMin("8");
    setKern("");
    setKernMin("30");
    setSlotText("");
    setSlotMin("10");
    setDifferentiation("");
    setPupilText("");
    setTeacherNote("");
    setAttachments("");
    setGoalIds([]);
    setKnownGoals([]);
    setLinks([]);
  }
  useEffect(() => {
    setOpen(false);
    blank();
    refresh();
  }, [subject]);
  function openExisting(id: any) {
    setError(null);
    getSheet({ data: id })
      .then((full: any) => {
        if (!full) return;
        setSheetId(full.id);
        setTitle(full.title);
        setTheme(full.theme);
        setDuration(full.duration === "2" ? "2" : "1");
        setStartNote(full.start_note);
        setMaterial(full.material);
        setInstap(full.instap);
        setInstapMin(String(full.instap_min || 0));
        setKern(full.kern);
        setKernMin(String(full.kern_min || 0));
        setSlotText(full.slot_text);
        setSlotMin(String(full.slot_min || 0));
        setDifferentiation(full.differentiation);
        setPupilText(full.pupil_text);
        setTeacherNote(full.teacher_note);
        setAttachments(full.attachments);
        setGoalIds(full.goals.map((goal: any) => goal.id));
        setKnownGoals(full.goals);
        setLinks(full.links);
        setOpen(true);
      })
      .catch((caught: any) => setError(errorText(caught)));
  }
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">Lesfiches · {subject || "vak"}</h2>
          <p className="mt-1 text-sm text-muted">
            Eén fiche per les, voor {subject || "dit vak"}. In de agenda koppel je ze aan een uur.
            De doelen op de fiche komen dan afgevinkt bij Leerplandoelen.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            blank();
            setPreview("");
            setOpen(true);
          }}
        >
          Nieuwe lesfiche
        </Button>
      </div>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      {saved.length === 0 ? (
        <p className="mt-3 text-sm text-muted">
          Nog geen fiche. Maak er een, bewaar ze, en koppel ze daarna in de agenda.
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {saved.map((sheet: any) => (
            <li
              key={sheet.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2"
            >
              <span className="min-w-0">
                <span className="block font-semibold">{sheet.title}</span>
                <span className="block text-xs text-muted">
                  {[sheet.theme, sheet.duration === "2" ? "2 lesuren" : "1 lesuur"]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </span>
              <span className="flex gap-3">
                <button
                  type="button"
                  className="text-sm font-semibold text-ihh-blue"
                  onClick={() => openExisting(sheet.id)}
                >
                  Bewerken
                </button>
                <button
                  type="button"
                  className="text-sm font-semibold text-ihh-blue"
                  onClick={() =>
                    getSheet({ data: sheet.id })
                      .then((full: any) => setPreview(full ? printSheet(full) : ""))
                      .catch((caught: any) => setError(errorText(caught)))
                  }
                >
                  Afdrukken
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {open ? (
        <form
          className="mt-4 grid gap-3 border-t border-line pt-4"
          onSubmit={(event: any) => {
            event.preventDefault();
            saveSheet({
              data: {
                id: sheetId,
                subject,
                title,
                theme,
                duration,
                startNote,
                material,
                instap,
                instapMin: Number(instapMin),
                kern,
                kernMin: Number(kernMin),
                slotText,
                slotMin: Number(slotMin),
                differentiation,
                pupilText,
                teacherNote,
                attachments,
                links,
                goalIds,
              },
            })
              .then(() => {
                blank();
                setOpen(false);
                refresh();
              })
              .catch((caught: any) => setError(errorText(caught)));
          }}
        >
          <h3 className="font-semibold">{sheetId ? "Fiche aanpassen" : "Nieuwe fiche"}</h3>
          <Input
            label="Titel"
            value={title}
            onChange={(event: any) => setTitle(event.target.value)}
            placeholder="Project Duurzaam Wonen — Les 2: Isolatie"
            required
          />
          <Input
            label="Thema of bundel"
            value={theme}
            onChange={(event: any) => setTheme(event.target.value)}
          />
          <label className="text-sm font-medium">
            Duur
            <select
              value={duration}
              onChange={(event: any) => setDuration(event.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-2 font-normal"
            >
              <option value="1">1 lesuur</option>
              <option value="2">2 lesuren of blokuur</option>
            </select>
          </label>
          <FieldArea label="Beginsituatie" value={startNote} onChange={setStartNote} />
          <FieldArea label="Materiaal" value={material} onChange={setMaterial} />
          <div className="grid gap-2 sm:grid-cols-[1fr_6rem]">
            <FieldArea
              label="Instap"
              value={instap}
              onChange={setInstap}
              hint="Oriëntatie, aan het begin."
            />
            <Input
              label="Minuten"
              value={instapMin}
              onChange={(event: any) => setInstapMin(event.target.value)}
            />
          </div>
          <div className="grid gap-2 sm:grid-cols-[1fr_6rem]">
            <FieldArea label="Kern" value={kern} onChange={setKern} hint="De verwerking." />
            <Input
              label="Minuten"
              value={kernMin}
              onChange={(event: any) => setKernMin(event.target.value)}
            />
          </div>
          <div className="grid gap-2 sm:grid-cols-[1fr_6rem]">
            <FieldArea
              label="Slot"
              value={slotText}
              onChange={setSlotText}
              hint="Synthese of reflectie."
            />
            <Input
              label="Minuten"
              value={slotMin}
              onChange={(event: any) => setSlotMin(event.target.value)}
            />
          </div>
          <FieldArea
            label="Differentiatie"
            value={differentiation}
            onChange={setDifferentiation}
            hint="Remediëring en uitbreiding."
          />
          <FieldArea
            label="Voor de leerlingen"
            value={pupilText}
            onChange={setPupilText}
            hint="Dit zien ze in het lesuur."
          />
          <FieldArea
            label="Enkel voor jou"
            value={teacherNote}
            onChange={setTeacherNote}
            hint="Privé-notitie en verbetersleutel. Leerlingen zien dit niet."
            warm
          />
          <FieldArea
            label="Bijlagen"
            value={attachments}
            onChange={setAttachments}
            hint="Eén per regel: naam en link."
          />
          <GoalPicker
            selected={goalIds}
            onChange={setGoalIds}
            subject={subject}
            knownGoals={knownGoals}
          />
          <button
            type="button"
            className="self-start text-sm font-semibold text-ihh-blue"
            onClick={() => setLinks((current: any) => [...current, blankLink()])}
          >
            Link op de fiche
          </button>
          {links.map((link: any) => (
            <div key={link.id} className="grid gap-2 rounded-xl bg-page p-3 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Type
                <select
                  value={link.kind}
                  onChange={(event: any) =>
                    setLinks((current: any) =>
                      current.map((item: any) =>
                        item.id === link.id
                          ? {
                              ...item,
                              kind: event.target.value,
                            }
                          : item,
                      ),
                    )
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-2 font-normal"
                >
                  {kinds.map((item: any) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium">
                Zichtbaarheid
                <select
                  value={link.audience}
                  onChange={(event: any) =>
                    setLinks((current: any) =>
                      current.map((item: any) =>
                        item.id === link.id
                          ? {
                              ...item,
                              audience: event.target.value,
                            }
                          : item,
                      ),
                    )
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-2 font-normal"
                >
                  <option value="class">Leerlingen en leerkracht</option>
                  <option value="staff">Enkel leerkracht</option>
                </select>
              </label>
              <Input
                label="Linktitel"
                value={link.title}
                onChange={(event: any) =>
                  setLinks((current: any) =>
                    current.map((item: any) =>
                      item.id === link.id
                        ? {
                            ...item,
                            title: event.target.value,
                          }
                        : item,
                    ),
                  )
                }
              />
              <Input
                label="URL"
                value={link.url}
                onChange={(event: any) =>
                  setLinks((current: any) =>
                    current.map((item: any) =>
                      item.id === link.id
                        ? {
                            ...item,
                            url: event.target.value,
                          }
                        : item,
                    ),
                  )
                }
                placeholder={
                  link.kind === "bordboek" ? "https://… pagina in het bordboek" : "https://"
                }
              />
              {link.kind === "bordboek" ? (
                <p className="text-xs text-muted sm:col-span-2">
                  De pagina opent bij de uitgever. Klopt haalt het bordboek niet binnen.
                </p>
              ) : null}
              {link.kind === "bookwidgets" ? (
                <Input
                  label="BookWidgets-code"
                  value={link.code}
                  onChange={(event: any) =>
                    setLinks((current: any) =>
                      current.map((item: any) =>
                        item.id === link.id
                          ? {
                              ...item,
                              code: event.target.value,
                            }
                          : item,
                      ),
                    )
                  }
                />
              ) : null}
              <button
                type="button"
                className="self-end text-sm font-semibold text-ihh-orange"
                onClick={() =>
                  setLinks((current: any) => current.filter((item: any) => item.id !== link.id))
                }
              >
                Link weg
              </button>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <Button type="submit">{sheetId ? "Wijzigingen bewaren" : "Fiche bewaren"}</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                blank();
                setOpen(false);
              }}
            >
              Annuleren
            </Button>
          </div>
        </form>
      ) : null}
      {preview ? (
        <div className="lesson-print mt-3">
          <style>
            {
              "@media print { body * { visibility: hidden !important; } .lesson-print, .lesson-print * { visibility: visible !important; } .lesson-print { position: absolute; left: 0; top: 0; width: 100%; background: white; color: black; } .lesson-print button { display: none !important; } }"
            }
          </style>
          <button
            type="button"
            className="text-sm font-semibold text-ihh-blue"
            onClick={() => window.print()}
          >
            Afdrukken of bewaren als PDF
          </button>
          <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-page p-3 text-sm">{preview}</pre>
        </div>
      ) : null}
    </section>
  );
}
function printSheet(sheet: any) {
  const goals = sheet.goals
    .map((goal: any) => `${goal.doelCode} ${goal.titel} (${goal.llinkid})`)
    .join("\n");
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
  ]
    .filter((line: any) => line !== void 0)
    .join("\n");
}

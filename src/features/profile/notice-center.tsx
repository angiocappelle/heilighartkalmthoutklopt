import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getNoticeDesk, saveMyNotices, saveSchoolNotices, type NoticeChoice } from "@/features/profile/notice-desk";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

const rows: { key: keyof NoticeChoice; label: string }[] = [
  { key: "mail", label: "Nieuwe mail" },
  { key: "tasks", label: "Nieuwe taak" },
  { key: "tests", label: "Nieuwe toets" },
  { key: "pupil", label: "Notitie enkel voor een leerling" },
  { key: "grades", label: "Nieuw punt" },
];

function Form({
  value,
  school,
  title,
  lead,
  onSave,
}: {
  value: NoticeChoice;
  school?: NoticeChoice;
  title: string;
  lead: string;
  onSave: (next: NoticeChoice) => Promise<void>;
}) {
  const [choice, setChoice] = useState(value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => setChoice(value), [value]);

  function setFlag(key: keyof NoticeChoice, on: boolean) {
    setChoice((current) => ({ ...current, [key]: on }));
  }

  return (
    <form
      className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card"
      onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        setNote(null);
        onSave(choice)
          .then(() => setNote("Meldingen bewaard."))
          .catch((caught) => setError(errorText(caught)))
          .finally(() => setBusy(false));
      }}
    >
      <h2 className="font-semibold">{title}</h2>
      <p className="text-sm text-muted">{lead}</p>
      {rows.map((row) => {
        const blocked = school ? school[row.key] === false : false;
        return (
          <label key={row.key} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-ihh-blue"
              checked={!blocked && choice[row.key] === true}
              disabled={blocked}
              onChange={(event) => setFlag(row.key, event.target.checked)}
            />
            {row.label}
            {blocked ? <span className="text-muted">De school stuurt dit niet.</span> : null}
          </label>
        );
      })}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="size-4 accent-ihh-blue" checked={choice.quietOn} onChange={(event) => setFlag("quietOn", event.target.checked)} />
        {school ? "Eigen niet-storen-uren" : "Niet storen"}
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-sm font-medium">Van
          <input type="time" value={choice.quietFrom} onChange={(event) => setChoice((current) => ({ ...current, quietFrom: event.target.value }))} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">Tot
          <input type="time" value={choice.quietUntil} onChange={(event) => setChoice((current) => ({ ...current, quietUntil: event.target.value }))} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal" />
        </label>
      </div>
      <p className="text-xs text-muted">
        {school
          ? `Zonder eigen uren gelden die van de school: ${school.quietOn ? `${school.quietFrom}–${school.quietUntil}` : "geen"}. Een mail in die uren vertrekt pas daarna.`
          : "Standaard 21:00 tot 07:00. Een mail in die uren vertrekt pas daarna, niet midden in de nacht."}
      </p>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {note ? <p className="text-sm text-ok">{note}</p> : null}
      <Button type="submit" loading={busy}>Meldingen bewaren</Button>
    </form>
  );
}

export function NoticeCenter() {
  const [desk, setDesk] = useState<{ school: NoticeChoice; mine: NoticeChoice } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    getNoticeDesk().then(setDesk).catch((caught) => setError(errorText(caught)));
  }, []);
  if (!desk) return error ? <p className="text-sm text-danger">{error}</p> : <div className="h-40 animate-pulse rounded-2xl bg-chip" />;
  return (
    <Form
      value={desk.mine}
      school={desk.school}
      title="Meldingscentrum"
      lead="Kies zelf waarvoor je een mail wil. De school kan een soort ook helemaal uitzetten."
      onSave={async (next) => {
        await saveMyNotices({ data: next });
        setDesk((current) => current ? { ...current, mine: next } : current);
      }}
    />
  );
}

export function NoticeSchoolPanel() {
  const [choice, setChoice] = useState<NoticeChoice | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    getNoticeDesk().then((desk) => setChoice(desk.school)).catch((caught) => setError(errorText(caught)));
  }, []);
  if (!choice) return error ? <p className="text-sm text-danger">{error}</p> : <div className="h-40 animate-pulse rounded-2xl bg-chip" />;
  return (
    <Form
      value={choice}
      title="Controlescherm meldingen"
      lead="Dit geldt voor de hele school. Staat een soort uit, dan krijgt niemand die mail, ook al staat die bij de persoon aan."
      onSave={async (next) => {
        await saveSchoolNotices({ data: next });
        setChoice(next);
      }}
    />
  );
}

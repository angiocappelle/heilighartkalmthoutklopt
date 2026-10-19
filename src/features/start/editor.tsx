import { Pencil } from "lucide-react";
import { useState } from "react";
import { addHomeCard, addHomeLink, removeHomeCard, removeHomeLink, saveDuty, saveFrame, saveHomeCard, saveHomeLink, saveWeekBoard, saveWeekCell, shiftWeekBoard } from "@/features/start/edit-api";
import type { DutyColumn, ExternalLink, Notice, WeekCell } from "@/features/start/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Opslaan lukte niet.";
}

export function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ihh-blue hover:bg-ihh-blue-soft">
      <Pencil className="size-3.5" aria-hidden />
    </button>
  );
}

export function FrameEditor({ notice, links, onClose, onSaved }: { notice: Notice; links: ExternalLink[]; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(notice.title);
  const [body, setBody] = useState(notice.body);
  const [actions, setActions] = useState(notice.actions.filter((action) => action.kind === "link").map((action) => ({
    id: action.id,
    label: action.label,
    url: links.find((link) => link.placement === action.linkPlacement)?.url ?? "",
  })));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form className="flex flex-col gap-3" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      saveFrame({ data: { id: notice.id, title, body, actions } })
        .then(onSaved)
        .catch((caught) => { setError(errorText(caught)); setBusy(false); });
    }}>
      <Input label="Titel" value={title} onChange={(event) => setTitle(event.target.value)} required />
      <label className="flex flex-col gap-1 text-sm font-medium">Tekst
        <textarea value={body} onChange={(event) => setBody(event.target.value)} className="min-h-28 rounded-xl border border-line px-3 py-2 font-normal" />
      </label>
      {actions.map((action, index) => (
        <div key={action.id} className="grid gap-2 rounded-xl bg-page p-3">
          <Input label="Tekst van de link" value={action.label} onChange={(event) => setActions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, label: event.target.value } : item))} />
          <Input label="Adres" value={action.url ?? ""} onChange={(event) => setActions((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, url: event.target.value } : item))} placeholder="https://" />
        </div>
      ))}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="flex gap-2">
        <Button type="submit" loading={busy}>Bewaren</Button>
        <Button type="button" variant="outline" onClick={onClose}>Sluiten</Button>
      </div>
    </form>
  );
}

export function DutyEditor({ duty, onClose, onSaved }: { duty: DutyColumn; onClose: () => void; onSaved: () => void }) {
  const [heading, setHeading] = useState(duty.heading);
  const [detail, setDetail] = useState(duty.detail);
  const [error, setError] = useState<string | null>(null);
  return (
    <form className="flex flex-col gap-3" onSubmit={(event) => {
      event.preventDefault();
      saveDuty({ data: { position: duty.position, heading, detail } }).then(onSaved).catch((caught) => setError(errorText(caught)));
    }}>
      <Input label="Titel" value={heading} onChange={(event) => setHeading(event.target.value)} required />
      <label className="flex flex-col gap-1 text-sm font-medium">Regels
        <textarea value={detail} onChange={(event) => setDetail(event.target.value)} className="min-h-20 rounded-xl border border-line px-3 py-2 font-normal" />
      </label>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="flex gap-2"><Button type="submit">Bewaren</Button><Button type="button" variant="outline" onClick={onClose}>Sluiten</Button></div>
    </form>
  );
}

export function CellEditor({ cell, onClose, onSaved }: { cell: WeekCell; onClose: () => void; onSaved: () => void }) {
  const [dayLabel, setDayLabel] = useState(cell.dayLabel);
  const [body, setBody] = useState(cell.body);
  const [error, setError] = useState<string | null>(null);
  return (
    <form className="flex flex-col gap-3" onSubmit={(event) => {
      event.preventDefault();
      saveWeekCell({ data: { weekIndex: cell.weekIndex, dayIndex: cell.dayIndex, dayLabel, body } }).then(onSaved).catch((caught) => setError(errorText(caught)));
    }}>
      <Input label="Dag" value={dayLabel} onChange={(event) => setDayLabel(event.target.value)} required />
      <label className="flex flex-col gap-1 text-sm font-medium">Wat er die dag gebeurt
        <textarea value={body} onChange={(event) => setBody(event.target.value)} className="min-h-20 rounded-xl border border-line px-3 py-2 font-normal" />
      </label>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="flex gap-2"><Button type="submit">Bewaren</Button><Button type="button" variant="outline" onClick={onClose}>Sluiten</Button></div>
    </form>
  );
}

export function LinksEditor({ links, onClose, onSaved }: { links: ExternalLink[]; onClose?: () => void; onSaved: () => void }) {
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {links.map((link) => <LinkRow key={link.id} link={link} onSaved={onSaved} onError={setError} />)}
      </ul>
      <form className="rounded-xl bg-page p-3" onSubmit={(event) => {
        event.preventDefault();
        addHomeLink({ data: { label, url } }).then(() => { setLabel(""); setUrl(""); onSaved(); }).catch((caught) => setError(errorText(caught)));
      }}>
        <p className="text-sm font-semibold">Nieuwe link</p>
        <div className="mt-2 grid gap-2">
          <Input label="Naam" value={label} onChange={(event) => setLabel(event.target.value)} required />
          <Input label="Adres" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" required />
        </div>
        <Button type="submit" variant="outline" className="mt-2">Toevoegen</Button>
      </form>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {onClose ? <Button type="button" variant="outline" onClick={onClose}>Sluiten</Button> : null}
    </div>
  );
}

function LinkRow({ link, onSaved, onError }: { link: ExternalLink; onSaved: () => void; onError: (value: string) => void }) {
  const [label, setLabel] = useState(link.label);
  const [url, setUrl] = useState(link.url ?? "");
  const [showInMenu, setShowInMenu] = useState(link.showInMenu);
  return (
    <li className="rounded-xl border border-line p-3">
      <div className="grid gap-2">
        <Input label="Naam" value={label} onChange={(event) => setLabel(event.target.value)} />
        <Input label="Adres" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showInMenu} onChange={(event) => setShowInMenu(event.target.checked)} /> Tonen in het menu en op de startpagina</label>
      </div>
      <div className="mt-2 flex gap-2">
        <Button type="button" size="sm" onClick={() => { saveHomeLink({ data: { id: link.id, label, url, showInMenu } }).then(onSaved).catch((caught) => onError(errorText(caught))); }}>Bewaren</Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => { removeHomeLink({ data: link.id }).then(onSaved).catch((caught) => onError(errorText(caught))); }}>Schrappen</Button>
      </div>
    </li>
  );
}

export function CalendarEditor({ weeks, onClose, onSaved }: { weeks: WeekCell[]; onClose: () => void; onSaved: () => void }) {
  const [cells, setCells] = useState(weeks.map((cell) => ({ ...cell })));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form className="flex flex-col gap-3" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      saveWeekBoard({ data: { cells } }).then(onSaved).catch((caught) => { setError(errorText(caught)); setBusy(false); });
    }}>
      <p className="text-sm text-muted">Elke dag heeft een datum en wat er die dag gebeurt. Eén regel per gebeurtenis.</p>
      <div className="flex max-h-[50vh] flex-col gap-3 overflow-y-auto pr-1">
        {cells.map((cell, index) => (
          <div key={`${cell.weekIndex}-${cell.dayIndex}`} className="grid gap-2 rounded-xl bg-page p-3">
            <Input label="Dag" value={cell.dayLabel} onChange={(event) => setCells((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, dayLabel: event.target.value } : item))} required />
            <label className="flex flex-col gap-1 text-sm font-medium">Gebeurtenis
              <textarea value={cell.body} onChange={(event) => setCells((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, body: event.target.value } : item))} className="min-h-16 rounded-xl border border-line px-3 py-2 font-normal" />
            </label>
          </div>
        ))}
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy}>Bewaren</Button>
        <Button type="button" variant="outline" onClick={() => { setBusy(true); shiftWeekBoard().then(onSaved).catch((caught) => { setError(errorText(caught)); setBusy(false); }); }}>Een week opschuiven</Button>
        <Button type="button" variant="ghost" onClick={onClose}>Sluiten</Button>
      </div>
    </form>
  );
}

async function shrinkCardImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("Die foto kan ik niet lezen."));
      element.src = url;
    });
    const scale = Math.min(1, 640 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Die foto kan ik niet lezen.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL("image/jpeg", 0.72);
    if (data.length > 120_000) throw new Error("Die foto is te groot. Kies een kleinere.");
    return data;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function CardEditor({
  notice,
  links,
  region,
  onClose,
  onSaved,
}: {
  notice: Notice | null;
  links: ExternalLink[];
  region: "left" | "right";
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(notice?.title ?? "");
  const [body, setBody] = useState(notice?.body ?? "");
  const [image, setImage] = useState(notice?.image ?? "");
  const [buttons, setButtons] = useState(() => {
    const current = (notice?.actions ?? []).filter((action) => action.kind === "link").map((action) => ({
      label: action.label,
      url: links.find((link) => link.placement === action.linkPlacement)?.url ?? "",
    }));
    return current.length ? current : [{ label: "", url: "" }];
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function keep(id: string) {
    const filled = buttons.filter((button) => button.label.trim() || button.url.trim());
    await saveHomeCard({ data: { id, title, body, image, buttons: filled } });
    onSaved();
  }

  return (
    <form className="flex flex-col gap-3" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      const run = notice ? keep(notice.id) : addHomeCard({ data: { region, title } }).then((created) => keep(created.id));
      run.catch((caught) => { setError(errorText(caught)); setBusy(false); });
    }}>
      <p className="text-sm text-muted">{region === "left" ? "Deze kaart komt links, bij de mededelingen." : "Deze kaart komt rechts, bij de kalender."}</p>
      <Input label="Titel" value={title} onChange={(event) => setTitle(event.target.value)} required />
      <label className="flex flex-col gap-1 text-sm font-medium">Tekst
        <textarea value={body} onChange={(event) => setBody(event.target.value)} className="min-h-20 rounded-xl border border-line px-3 py-2 font-normal" />
      </label>
      <Input label="Adres van een afbeelding" value={image.startsWith("data:") ? "" : image} onChange={(event) => setImage(event.target.value)} placeholder="https://" />
      <label className="flex flex-col gap-1 text-sm font-medium">Of kies een foto
        <input type="file" accept="image/jpeg,image/png,image/webp" className="text-sm font-normal" onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          shrinkCardImage(file).then(setImage).catch((caught) => setError(errorText(caught)));
        }} />
      </label>
      {/^https:\/\//i.test(image) || image.startsWith("data:image/jpeg") ? <img src={image} alt="" className="max-h-32 w-full rounded-xl object-cover" /> : null}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold">Knoppen</p>
        {buttons.map((button, index) => (
          <div key={index} className="grid gap-2 rounded-xl bg-page p-3 sm:grid-cols-2">
            <Input label="Tekst op de knop" value={button.label} onChange={(event) => setButtons((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, label: event.target.value } : item))} />
            <Input label="Adres" value={button.url} onChange={(event) => setButtons((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, url: event.target.value } : item))} placeholder="https://" />
          </div>
        ))}
        {buttons.length < 4 ? (
          <button type="button" className="self-start text-sm font-medium text-ihh-blue" onClick={() => setButtons((current) => [...current, { label: "", url: "" }])}>Nog een knop</button>
        ) : null}
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={busy}>Bewaren</Button>
        {notice ? <Button type="button" variant="outline" onClick={() => { setBusy(true); removeHomeCard({ data: notice.id }).then(onSaved).catch((caught) => { setError(errorText(caught)); setBusy(false); }); }}>Kaart schrappen</Button> : null}
        <Button type="button" variant="ghost" onClick={onClose}>Sluiten</Button>
      </div>
    </form>
  );
}

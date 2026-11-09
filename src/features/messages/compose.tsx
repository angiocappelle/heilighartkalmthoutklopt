import { Paperclip, Plus, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { DirectoryPerson, MailGroup, MailRecipient, PersonKind, RecipientField } from "@/features/messages/types";
import { safeHtml } from "@/features/messages/safe-html";
import { Button } from "@/components/ui/button";

const templates = [
  { id: "empty", label: "Leeg bericht", subject: "", body: "" },
  {
    id: "ouder",
    label: "Oudercontact",
    subject: "Oudercontact",
    body: "<p>Beste</p><p>Graag herinner ik u aan het oudercontact. Laat weten welk moment past.</p><p>Met vriendelijke groeten</p>",
  },
  {
    id: "taak",
    label: "Herinnering taak",
    subject: "Herinnering",
    body: "<p>Beste</p><p>Deze taak staat nog open. Bezorg ze tegen de afgesproken datum.</p><p>Met vriendelijke groeten</p>",
  },
];

export type LetterFile = { id?: string; name: string; mime: string; content?: string };

export type LetterFields = {
  id?: string;
  to: MailRecipient[];
  cc: MailRecipient[];
  bcc: MailRecipient[];
  subject: string;
  body: string;
  replyTo?: string;
  files: LetterFile[];
  ack?: boolean;
};

export function ComposeLetter({
  directory,
  groups = [],
  initial,
  busy,
  parentOnly = false,
  onSend,
  onDraft,
  onCancel,
}: {
  directory: DirectoryPerson[];
  groups?: MailGroup[];
  initial: LetterFields;
  busy: boolean;
  parentOnly?: boolean;
  onSend: (letter: LetterFields) => void;
  onDraft: (letter: LetterFields) => void;
  onCancel: () => void;
}) {
  const [to, setTo] = useState(initial.to);
  const [cc, setCc] = useState(initial.cc);
  const [bcc, setBcc] = useState(initial.bcc);
  const [subject, setSubject] = useState(initial.subject);
  const [files, setFiles] = useState(initial.files);
  const [ack, setAck] = useState(Boolean(initial.ack));
  const [active, setActive] = useState<RecipientField>("to");
  const [copies, setCopies] = useState(initial.cc.length > 0 || initial.bcc.length > 0);
  const [groupChips, setGroupChips] = useState<{ id: string; name: string; field: RecipientField }[]>([]);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.innerHTML = safeHtml(initial.body);
  }, [initial.body]);

  const counts = useMemo(() => {
    const fromGroups = groupChips.flatMap((chip) => groups.find((group) => group.id === chip.id)?.members ?? []);
    const all = [...to, ...cc, ...bcc, ...fromGroups];
    return {
      students: all.filter((person) => person.kind === "student").length,
      teachers: all.filter((person) => person.kind === "teacher").length,
      parents: all.filter((person) => person.kind === "parent").length,
    };
  }, [to, cc, bcc, groupChips, groups]);

  function peopleOf(field: RecipientField): MailRecipient[] {
    if (field === "to") return to;
    if (field === "cc") return cc;
    return bcc;
  }

  function setPeople(field: RecipientField, next: MailRecipient[]) {
    if (field === "to") setTo(next);
    else if (field === "cc") setCc(next);
    else setBcc(next);
  }

  function add(person: DirectoryPerson, field: RecipientField) {
    const current = peopleOf(field);
    if (current.some((item) => item.kind === person.kind && item.personId === person.id)) return;
    setPeople(field, [...current, { field, kind: person.kind, personId: person.id, name: person.name }]);
  }

  function remove(field: RecipientField, personId: string, kind: PersonKind) {
    setPeople(
      field,
      peopleOf(field).filter((person) => !(person.personId === personId && person.kind === kind)),
    );
  }

  function addKind(kind: PersonKind) {
    const current = peopleOf(active);
    const chosen = new Set(current.map((person) => `${person.kind}:${person.personId}`));
    const extra = directory
      .filter((person) => person.kind === kind && !chosen.has(`${person.kind}:${person.id}`))
      .map((person) => ({ field: active, kind: person.kind, personId: person.id, name: person.name }));
    setPeople(active, [...current, ...extra]);
  }

  function addGroup(group: MailGroup, field: RecipientField) {
    setCopies((open) => open || field !== "to");
    setGroupChips((current) => current.some((chip) => chip.id === group.id && chip.field === field) ? current : [...current, { id: group.id, name: group.name, field }]);
  }

  function expand(field: RecipientField, people: MailRecipient[]): MailRecipient[] {
    const extra = groupChips
      .filter((chip) => chip.field === field)
      .flatMap((chip) => groups.find((group) => group.id === chip.id)?.members ?? [])
      .map((member) => ({ field, kind: member.kind, personId: member.personId, name: member.name }));
    const seen = new Set<string>();
    return [...people, ...extra].filter((person) => {
      const key = `${person.kind}:${person.personId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  const audience = useMemo(() => [...expand("to", to), ...expand("cc", cc), ...expand("bcc", bcc)], [to, cc, bcc, groupChips, groups]);

  function letter(): LetterFields {
    return {
      id: initial.id,
      to: expand("to", to),
      cc: expand("cc", cc),
      bcc: expand("bcc", bcc),
      subject,
      body: bodyRef.current?.innerHTML ?? "",
      replyTo: initial.replyTo,
      ack,
      files,
    };
  }

  return (
    <form
      className="flex min-h-0 flex-1 flex-col bg-page"
      onSubmit={(event) => {
        event.preventDefault();
        onSend(letter());
      }}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-4 py-3">
        <Button type="submit" loading={busy}>Versturen</Button>
        <Button type="button" variant="outline" disabled={busy} onClick={() => onDraft(letter())}>Ontwerp</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Sluiten</Button>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={ack} onChange={(event) => setAck(event.target.checked)} />
          Voor kennisname
        </label>
        <span className="ml-auto flex flex-wrap items-center gap-2">
          <CountPill value={counts.students} label="leerlingen" />
          <CountPill value={counts.teachers} label="leerkrachten" />
          {counts.parents > 0 ? <CountPill value={counts.parents} label="ouders" /> : null}
        </span>
        {audience.length > 0 ? (
          <p className="w-full text-xs text-muted">
            Ontvangers vóór verzending: {audience.slice(0, 12).map((person) => person.name).join(", ")}
            {audience.length > 12 ? ` en ${audience.length - 12} anderen` : ""}.
          </p>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-4">
        <div className="rounded-2xl border border-line bg-surface px-3 shadow-soft">
          <RecipientField
            label="Aan"
            people={to}
            directory={directory}
            autoFocus
            onActivate={() => setActive("to")}
            onAdd={(person) => add(person, "to")}
            onRemove={(personId, kind) => remove("to", personId, kind)}
            aside={
              <span className="flex items-center gap-2">
                <button type="button" className="text-sm font-medium text-ihh-blue" onClick={() => setCopies((open) => !open)}>
                  {copies ? "Kopie verbergen" : "Cc / Bcc"}
                </button>
                <GroupAdd groups={parentOnly ? [] : groups} onPick={(group) => addGroup(group, "to")} />
              </span>
            }
            chips={groupChips.filter((chip) => chip.field === "to")}
            onRemoveChip={(id) => setGroupChips((current) => current.filter((chip) => !(chip.id === id && chip.field === "to")))}
          />
          {copies ? (
            <>
              <RecipientField
                label="Cc"
                people={cc}
                directory={directory}
                onActivate={() => setActive("cc")}
                onAdd={(person) => add(person, "cc")}
                onRemove={(personId, kind) => remove("cc", personId, kind)}
                aside={<GroupAdd groups={parentOnly ? [] : groups} onPick={(group) => addGroup(group, "cc")} />}
                chips={groupChips.filter((chip) => chip.field === "cc")}
                onRemoveChip={(id) => setGroupChips((current) => current.filter((chip) => !(chip.id === id && chip.field === "cc")))}
              />
              <RecipientField
                label="Bcc"
                hint="Verborgen voor de andere ontvangers"
                people={bcc}
                directory={directory}
                onActivate={() => setActive("bcc")}
                onAdd={(person) => add(person, "bcc")}
                onRemove={(personId, kind) => remove("bcc", personId, kind)}
                aside={<GroupAdd groups={parentOnly ? [] : groups} onPick={(group) => addGroup(group, "bcc")} />}
                chips={groupChips.filter((chip) => chip.field === "bcc")}
                onRemoveChip={(id) => setGroupChips((current) => current.filter((chip) => !(chip.id === id && chip.field === "bcc")))}
              />
            </>
          ) : null}
          <label className="grid items-center gap-2 py-2 sm:grid-cols-[4.5rem_1fr]">
            <span className="text-sm text-muted">Onderwerp</span>
            <input
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.preventDefault();
              }}
              placeholder="Onderwerp"
              className="h-10 rounded-xl border border-transparent bg-transparent px-2 text-sm focus:border-ihh-blue focus:bg-page focus:ring-2 focus:ring-ihh-blue focus:outline-none"
            />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {parentOnly ? <p className="px-2 text-sm text-muted">Dit antwoord gaat alleen naar de leerkracht.</p> : (
          <span className="text-xs text-muted">Zet op {active === "to" ? "Aan" : active === "cc" ? "Cc" : "Bcc"}:</span>
          )}
          {parentOnly ? null : <button type="button" className="h-8 rounded-full border border-line bg-surface px-3 text-xs font-medium hover:bg-ihh-blue-soft" onClick={() => addKind("student")}>Alle leerlingen</button>}
          {parentOnly ? null : <button type="button" className="h-8 rounded-full border border-line bg-surface px-3 text-xs font-medium hover:bg-ihh-blue-soft" onClick={() => addKind("teacher")}>Alle leerkrachten</button>}
          {parentOnly ? null : <button type="button" className="h-8 rounded-full border border-line bg-surface px-3 text-xs font-medium hover:bg-ihh-blue-soft" onClick={() => addKind("parent")}>Alle ouders</button>}
          <label className="ml-auto text-sm text-muted">
            Sjabloon
            <select
              className="ml-2 h-8 rounded-xl border border-line bg-surface px-2 text-sm text-ink"
              defaultValue="empty"
              onChange={(event) => {
                const template = templates.find((item) => item.id === event.target.value);
                if (!template || !bodyRef.current) return;
                setSubject(template.subject);
                bodyRef.current.innerHTML = safeHtml(template.body);
              }}
            >
              {templates.map((template) => (
                <option key={template.id} value={template.id}>{template.label}</option>
              ))}
            </select>
          </label>
        </div>
        {directory.length === 0 ? (
          <p className="text-sm text-muted">Er staan nog geen leerlingen of leerkrachten in de administratie. Voeg die eerst toe, daarna kun je ze hier kiezen.</p>
        ) : null}
        <div className="flex gap-1">
          <FormatButton command="bold" label="Vet" />
          <FormatButton command="italic" label="Cursief" />
          <FormatButton command="underline" label="Onderlijnd" />
          <label className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-line bg-surface px-3 text-sm font-semibold hover:bg-ihh-blue-soft">
            <Paperclip className="size-4" aria-hidden />
            Bijlage
            <input
              type="file"
              className="sr-only"
              onChange={(event) => {
                const picked = event.target.files?.[0];
                event.target.value = "";
                if (!picked) return;
                if (files.length >= 3) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const content = typeof reader.result === "string" ? reader.result : "";
                  if (!content) return;
                  setFiles((current) => current.length >= 3 ? current : [...current, { name: picked.name, mime: picked.type || "application/octet-stream", content }]);
                };
                reader.readAsDataURL(picked);
              }}
            />
          </label>
        </div>
        {files.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {files.map((file) => (
              <li key={`${file.id ?? file.name}-${file.content?.length ?? 0}`}>
                <button type="button" className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1 text-xs" onClick={() => setFiles((current) => current.filter((item) => item !== file))}>
                  {file.name}
                  <X className="size-3" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <div
          ref={bodyRef}
          contentEditable
          role="textbox"
          aria-label="Bericht"
          onPaste={(event) => {
            event.preventDefault();
            const text = event.clipboardData.getData("text/plain");
            document.execCommand("insertText", false, text);
          }}
          className="min-h-56 flex-1 rounded-2xl border border-line bg-surface p-4 text-sm leading-relaxed focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
        />
      </div>
    </form>
  );
}

function CountPill({ value, label }: { value: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-page px-2.5 py-1 text-xs text-muted">
      <span className="font-semibold text-ihh-blue">{value}</span>
      {label}
    </span>
  );
}

function FormatButton({ command, label }: { command: string; label: string }) {
  return (
    <button
      type="button"
      className="h-9 rounded-xl border border-line bg-surface px-3 text-sm font-semibold hover:bg-ihh-blue-soft"
      onMouseDown={(event) => {
        event.preventDefault();
        document.execCommand(command);
      }}
    >
      {label}
    </button>
  );
}

function fold(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function chipTone(kind: PersonKind): string {
  if (kind === "teacher") return "bg-ihh-orange-soft text-ihh-orange-ink";
  if (kind === "parent") return "bg-chip text-ink";
  return "bg-ihh-blue-soft text-ihh-blue";
}

function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
}

function groupKind(id: string): "Automatisch" | "Handmatig" {
  return /^(klas|vak|jaar|graad)-/.test(id) ? "Automatisch" : "Handmatig";
}

function GroupAdd({ groups, onPick }: { groups: MailGroup[]; onPick: (group: MailGroup) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const boxRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    function close(event: MouseEvent) {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  if (groups.length === 0) return null;
  const needle = query.trim().toLowerCase();
  const found = groups.filter((group) => group.name.toLowerCase().includes(needle));
  const shown = found.slice(0, 8);
  return (
    <span className="relative" ref={boxRef}>
      <button
        type="button"
        aria-label="Groep toevoegen"
        title="Groep toevoegen"
        className="inline-flex size-8 items-center justify-center rounded-full border border-line bg-surface text-ihh-blue"
        onClick={() => setOpen((value) => !value)}
      >
        <Plus className="size-4" aria-hidden />
      </button>
      {open ? (
        <div className="absolute right-0 z-30 mt-1 w-72 rounded-xl border border-line bg-surface p-2 shadow-card">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Naam, klas of vak"
            className="h-9 w-full rounded-lg border border-line px-2 text-sm"
            autoFocus
          />
          {needle ? <p className="px-2 pt-1 text-xs text-muted">{found.length} resultaten</p> : null}
          <ul className="mt-1 max-h-52 overflow-auto">
            {shown.length === 0 ? <li className="px-2 py-1.5 text-sm text-muted">Geen groep.</li> : null}
            {shown.map((group) => (
              <li key={group.id}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft"
                  onClick={() => { onPick(group); setOpen(false); setQuery(""); }}
                >
                  <span className="truncate">{group.name}</span>
                  <span className="shrink-0 text-xs text-muted">{groupKind(group.id)} · {group.members.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </span>
  );
}

function kindName(kind: PersonKind): string {
  if (kind === "teacher") return "Leerkracht";
  if (kind === "parent") return "Ouder";
  return "Leerling";
}

function RecipientField({
  label,
  hint,
  people,
  directory,
  autoFocus = false,
  aside,
  chips = [],
  onRemoveChip,
  onActivate,
  onAdd,
  onRemove,
}: {
  label: string;
  hint?: string;
  people: MailRecipient[];
  directory: DirectoryPerson[];
  autoFocus?: boolean;
  aside?: ReactNode;
  chips?: { id: string; name: string }[];
  onRemoveChip?: (id: string) => void;
  onActivate: () => void;
  onAdd: (person: DirectoryPerson) => void;
  onRemove: (personId: string, kind: PersonKind) => void;
}) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const fieldRef = useRef<HTMLInputElement>(null);
  const chosen = new Set(people.map((person) => `${person.kind}:${person.personId}`));
  const needle = fold(text.trim());
  const found = directory
    .filter((person) => !chosen.has(`${person.kind}:${person.id}`))
    .filter((person) => {
      if (!needle) return true;
      const name = fold(person.name);
      const detail = fold(person.detail);
      return name.includes(needle) || detail.includes(needle) || name.split(/[\s-]+/).some((part) => part.startsWith(needle));
    })
    .sort((a, b) => {
      const aName = fold(a.name);
      const bName = fold(b.name);
      const aFirst = aName.split(/[\s-]+/).some((part) => part.startsWith(needle)) ? 0 : 1;
      const bFirst = bName.split(/[\s-]+/).some((part) => part.startsWith(needle)) ? 0 : 1;
      return aFirst - bFirst || aName.localeCompare(bName, "nl");
    });
  const matches = found.slice(0, 8);
  const showList = open && needle.length > 0;

  function pick(person: DirectoryPerson) {
    onAdd(person);
    setText("");
    setCursor(0);
    setOpen(false);
  }

  return (
    <div className="grid items-start gap-2 border-b border-line py-2.5 sm:grid-cols-[4.5rem_1fr_auto]">
      <span className="pt-2 text-sm font-medium text-muted">
        {label}
        {hint ? <span className="mt-0.5 block text-[11px] font-normal leading-tight">{hint}</span> : null}
      </span>
      <div className="relative min-w-0">
        <div className="flex min-h-10 flex-wrap items-center gap-1 rounded-xl border border-line bg-page px-2 py-1 focus-within:border-ihh-blue focus-within:ring-2 focus-within:ring-ihh-blue">
          {chips.map((chip) => (
            <span key={chip.id} className="inline-flex items-center gap-1 rounded-full bg-ihh-blue py-0.5 pr-1.5 pl-2 text-xs font-medium text-on-primary">
              {chip.name}
              <button type="button" aria-label={`${chip.name} verwijderen`} onClick={() => onRemoveChip?.(chip.id)}>
                <X className="size-3" aria-hidden />
              </button>
            </span>
          ))}
          {people.map((person) => (
            <span key={`${person.kind}-${person.personId}`} className={`inline-flex items-center gap-1 rounded-full py-0.5 pr-1.5 pl-0.5 text-xs font-medium ${chipTone(person.kind)}`}>
              <span className="flex size-5 items-center justify-center rounded-full bg-surface/80 text-[10px]">{initials(person.name)}</span>
              {person.name}
              <button type="button" aria-label={`${person.name} verwijderen`} onClick={() => onRemove(person.personId, person.kind)}>
                <X className="size-3" aria-hidden />
              </button>
            </span>
          ))}
          <input
            ref={fieldRef}
            value={text}
            autoFocus={autoFocus}
            onChange={(event) => {
              setText(event.target.value);
              setCursor(0);
              setOpen(true);
            }}
            onFocus={() => onActivate()}
            onBlur={() => setOpen(false)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setOpen(true);
                setCursor((current) => Math.min(current + 1, Math.max(matches.length - 1, 0)));
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                setCursor((current) => Math.max(current - 1, 0));
              }
              if (event.key === "Enter") {
                event.preventDefault();
                const person = matches[cursor] ?? matches[0];
                if (person && needle) pick(person);
              }
              if (event.key === "Backspace" && text === "" && people.length > 0) {
                const last = people[people.length - 1];
                if (last) onRemove(last.personId, last.kind);
              }
              if (event.key === "Escape") setOpen(false);
            }}
            placeholder={people.length === 0 ? "Naam, klas of vak" : ""}
            autoComplete="off"
            role="combobox"
            aria-expanded={showList}
            aria-autocomplete="list"
            className="h-8 min-w-32 flex-1 bg-transparent text-sm text-ink outline-none"
          />
        </div>
        {showList ? (
          <ul className="absolute top-full right-0 left-0 z-20 mt-1 max-h-60 overflow-auto rounded-xl border border-line bg-surface shadow-card" role="listbox">
            {directory.length === 0 ? <li className="px-3 py-2 text-sm text-muted">Nog niemand om te kiezen.</li> : null}
            {directory.length > 0 && matches.length === 0 ? <li className="px-3 py-2 text-sm text-muted">Geen {text.trim()} gevonden. 0 resultaten.</li> : null}
            {needle && matches.length > 0 ? <li className="px-3 py-1 text-xs text-muted">{found.length} resultaten</li> : null}
            {matches.map((person, index) => (
              <li key={`${person.kind}-${person.id}`}>
                <button
                  type="button"
                  role="option"
                  aria-selected={index === cursor}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${index === cursor ? "bg-ihh-blue-soft" : "hover:bg-ihh-blue-soft"}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setCursor(index)}
                  onClick={() => pick(person)}
                >
                  <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${chipTone(person.kind)}`}>{initials(person.name)}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{person.name}</span>
                    <span className="block truncate text-xs text-muted">{person.detail || kindName(person.kind)}</span>
                  </span>
                  <span className="ml-auto text-xs text-muted">{kindName(person.kind)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="flex items-center gap-1 pt-1">{aside}</div>
    </div>
  );
}

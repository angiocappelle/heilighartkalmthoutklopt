import { useEffect, useMemo, useState } from "react";
import { getDirectory, getMailGroupDesk, refreshClassGroups, removeMailGroup, saveMailGroup } from "@/features/messages/api";
import type { DirectoryPerson, MailGroup, MailGroupMember, PersonKind } from "@/features/messages/types";
import { SchoolFiles } from "@/features/intake/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function groupKind(id: string): "Automatisch" | "Handmatig" {
  return /^(klas|vak|jaar|graad)-/.test(id) ? "Automatisch" : "Handmatig";
}

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function MailGroupsAdmin() {
  const [groups, setGroups] = useState<MailGroup[]>([]);
  const [subjects, setSubjects] = useState<{ name: string; teachers: { id: string; name: string }[] }[]>([]);
  const [classes, setClasses] = useState<{ id: string; name: string; teachers: { id: string; name: string }[]; students: { id: string; name: string }[] }[]>([]);
  const [classId, setClassId] = useState("");
  const [directory, setDirectory] = useState<DirectoryPerson[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [members, setMembers] = useState<MailGroupMember[]>([]);
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function load() {
    Promise.all([getMailGroupDesk(), getDirectory()])
      .then(([desk, people]) => {
        setGroups(desk.groups);
        setSubjects(desk.subjects);
        setClasses(desk.classes);
        setDirectory(people);
      })
      .catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => { load(); }, []);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (needle.length < 2) return [];
    const chosen = new Set(members.map((member) => `${member.kind}:${member.personId}`));
    return directory
      .filter((person) => !chosen.has(`${person.kind}:${person.id}`))
      .filter((person) => `${person.name} ${person.detail}`.toLowerCase().includes(needle))
      .slice(0, 8);
  }, [directory, members, query]);

  function openGroup(group: MailGroup | null) {
    setEditing(group?.id ?? "");
    setName(group?.name ?? "");
    setMembers(group?.members ?? []);
    setQuery("");
    setSubject("");
    setError(null);
  }

  function addMember(kind: PersonKind, personId: string, memberName: string) {
    setMembers((current) => current.some((member) => member.kind === kind && member.personId === personId) ? current : [...current, { kind, personId, name: memberName }]);
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Mailgroepen</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">Groepen voor een klas, een vak, een jaar en een graad ontstaan vanzelf. Hieronder kun je ze bekijken of zelf een extra groep maken.</p>
        </div>
        <Button type="button" onClick={() => openGroup(null)}>Nieuwe groep</Button>
      </div>
      <SchoolFiles onDone={load} />
      {error ? <p className="mt-3 text-sm text-danger" role="alert">{error}</p> : null}
      <ClassLists
        classes={classes}
        classId={classId}
        onClass={setClassId}
        onRefresh={(id) => {
          setBusy(true);
          refreshClassGroups({ data: id })
            .then(() => load())
            .catch((caught) => setError(errorText(caught)))
            .finally(() => setBusy(false));
        }}
      />
      <ul className="mt-4 flex flex-col gap-2">
        {groups.length === 0 ? <li className="text-sm text-muted">Nog geen groepen.</li> : null}
        {groups.map((group) => (
          <li key={group.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2">
            <div className="min-w-0">
              <p className="font-medium">{group.name}</p>
              <p className="text-xs text-muted">{groupKind(group.id)} · {group.members.length} {group.members.length === 1 ? "lid" : "leden"}</p>
              {group.members.length > 0 ? (
                <p className="mt-1 text-xs text-muted">{group.members.slice(0, 12).map((member) => member.name).join(", ")}{group.members.length > 12 ? ` en ${group.members.length - 12} anderen` : ""}</p>
              ) : null}
            </div>
            <Button type="button" variant="outline" onClick={() => openGroup(group)}>Aanpassen</Button>
          </li>
        ))}
      </ul>
      {editing !== null ? (
        <form
          className="mt-4 flex flex-col gap-3 rounded-2xl border border-dashed border-ihh-blue/40 p-3"
          onSubmit={(event) => {
            event.preventDefault();
            setBusy(true);
            setError(null);
            saveMailGroup({ data: { id: editing || undefined, name, members: members.map((member) => ({ kind: member.kind, personId: member.personId })) } })
              .then(() => { setEditing(null); load(); })
              .catch((caught) => setError(errorText(caught)))
              .finally(() => setBusy(false));
          }}
        >
          <Input label="Naam" value={name} onChange={(event) => setName(event.target.value)} placeholder="Bijvoorbeeld Secretariaat of Wiskunde" />
          <label className="text-sm text-muted">
            Leerkrachten van een vak
            <span className="mt-1 flex flex-wrap gap-2">
              <select className="h-10 rounded-xl border border-line bg-surface px-2 text-sm text-ink" value={subject} onChange={(event) => setSubject(event.target.value)}>
                <option value="">Kies een vak</option>
                {subjects.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
              </select>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const chosen = subjects.find((item) => item.name === subject);
                  if (!chosen) return;
                  for (const teacher of chosen.teachers) addMember("teacher", teacher.id, teacher.name);
                }}
              >
                Zet ze in de groep
              </Button>
            </span>
          </label>
          <label className="text-sm text-muted">
            Iemand zoeken
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Naam, klas of vak"
              className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink"
            />
          </label>
          {query.trim().length >= 2 ? <p className="text-xs text-muted">{matches.length} resultaten</p> : null}
          {matches.length > 0 ? (
            <ul className="rounded-xl border border-line">
              {matches.map((person) => (
                <li key={`${person.kind}-${person.id}`}>
                  <button type="button" className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-ihh-blue-soft" onClick={() => { addMember(person.kind, person.id, person.name); setQuery(""); }}>
                    <span>{person.name}</span>
                    <span className="text-xs text-muted">{person.detail}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <ul className="flex flex-wrap gap-2">
            {members.map((member) => (
              <li key={`${member.kind}-${member.personId}`}>
                <button type="button" className="rounded-full bg-ihh-blue-soft px-3 py-1 text-xs font-medium text-ihh-blue" onClick={() => setMembers((current) => current.filter((item) => !(item.kind === member.kind && item.personId === member.personId)))}>
                  {member.name} ×
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" loading={busy}>Bewaren</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Sluiten</Button>
            {editing ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setBusy(true);
                  removeMailGroup({ data: editing })
                    .then(() => { setEditing(null); load(); })
                    .catch((caught) => setError(errorText(caught)))
                    .finally(() => setBusy(false));
                }}
              >
                Groep wissen
              </Button>
            ) : null}
          </div>
        </form>
      ) : null}
    </section>
  );
}

function ClassLists({
  classes,
  classId,
  onClass,
  onRefresh,
}: {
  classes: { id: string; name: string; teachers: { id: string; name: string }[]; students: { id: string; name: string }[] }[];
  classId: string;
  onClass: (id: string) => void;
  onRefresh: (id: string) => void;
}) {
  const chosen = classes.find((item) => item.id === classId) ?? classes[0] ?? null;
  if (!chosen) return null;
  return (
    <div className="mt-4 rounded-2xl border border-line bg-page p-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <label className="text-sm font-medium">
          Klas
          <select className="mt-1 block h-10 rounded-xl border border-line bg-surface px-2 font-normal" value={chosen.id} onChange={(event) => onClass(event.target.value)}>
            {classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => onRefresh(chosen.id)}>Mailgroepen van deze klas</Button>
          <Button type="button" variant="outline" onClick={() => onRefresh("all")}>Alle klassen</Button>
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-sm font-semibold">Leerkrachten · {chosen.teachers.length}</p>
          <ul className="mt-1 text-sm">
            {chosen.teachers.length === 0 ? <li className="text-muted">Nog niemand gekoppeld aan deze klas.</li> : chosen.teachers.map((person) => <li key={person.id}>{person.name}</li>)}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">Leerlingen · {chosen.students.length}</p>
          <ul className="mt-1 max-h-48 overflow-auto text-sm">
            {chosen.students.length === 0 ? <li className="text-muted">Geen leerlingen in deze klas.</li> : chosen.students.map((person) => <li key={person.id}>{person.name}</li>)}
          </ul>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">De knop ververst alle automatische groepen: klas, vak, jaar en graad. Eigen groepen blijven staan. Bestaande mails ook.</p>
    </div>
  );
}

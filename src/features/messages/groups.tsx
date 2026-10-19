import { useEffect, useMemo, useState } from "react";
import { getDirectory, getMailGroupDesk, removeMailGroup, saveMailGroup } from "@/features/messages/api";
import type { DirectoryPerson, MailGroup, MailGroupMember, PersonKind } from "@/features/messages/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function MailGroupsAdmin() {
  const [groups, setGroups] = useState<MailGroup[]>([]);
  const [subjects, setSubjects] = useState<{ name: string; teachers: { id: string; name: string }[] }[]>([]);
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
          <p className="mt-1 max-w-2xl text-sm text-muted">Maak een kleine groep, bijvoorbeeld alle leerkrachten van een vak, het secretariaat of ICT. In een bericht kies je de groep in één keer.</p>
        </div>
        <Button type="button" onClick={() => openGroup(null)}>Nieuwe groep</Button>
      </div>
      {error ? <p className="mt-3 text-sm text-danger" role="alert">{error}</p> : null}
      <ul className="mt-4 flex flex-col gap-2">
        {groups.length === 0 ? <li className="text-sm text-muted">Nog geen groepen.</li> : null}
        {groups.map((group) => (
          <li key={group.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2">
            <div>
              <p className="font-medium">{group.name}</p>
              <p className="text-xs text-muted">{group.members.length} {group.members.length === 1 ? "persoon" : "personen"}</p>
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
              placeholder="Naam"
              className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink"
            />
          </label>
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

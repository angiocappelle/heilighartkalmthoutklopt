import { useEffect, useState } from "react";
import { getParentWelcome, getSchoolDesk, getStudentGuardians, linkParent, listParents, resetParentPassword, saveGuardians, sendParentWelcomes } from "@/features/profile/api";
import type { GuardianSlot, KnownParent, ParentLogin, WelcomeBatch } from "@/features/profile/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

const blank = (): GuardianSlot[] => [
  { slot: 1, name: "", email: "", hasLogin: false, also: [] },
  { slot: 2, name: "", email: "", hasLogin: false, also: [] },
  { slot: 3, name: "", email: "", hasLogin: false, also: [] },
];

function slipKey(studentId: string) {
  return `klopt-ouder-${studentId}`;
}

function readSlips(studentId: string): ParentLogin[] {
  try {
    const raw = sessionStorage.getItem(slipKey(studentId));
    const parsed = raw ? JSON.parse(raw) as ParentLogin[] : [];
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.email === "string" && item.password) : [];
  } catch {
    return [];
  }
}

function storeSlips(studentId: string, logins: ParentLogin[]) {
  try {
    const fresh = logins.filter((item) => item.password);
    if (fresh.length === 0) sessionStorage.removeItem(slipKey(studentId));
    else sessionStorage.setItem(slipKey(studentId), JSON.stringify(fresh));
  } catch {
    /* private mode */
  }
}

function childLine(children: string[]): string {
  return children.length > 0 ? children.join(", ") : "dit kind";
}

function LoginCards({
  logins,
  busy,
  onRenew,
  onDismiss,
}: {
  logins: ParentLogin[];
  busy: boolean;
  onRenew: (email: string) => void;
  onDismiss: () => void;
}) {
  if (logins.length === 0) return null;
  const fresh = logins.filter((item) => item.password);
  const known = logins.filter((item) => !item.password);
  return (
    <div className="flex flex-col gap-3">
      {fresh.map((item) => (
        <article key={item.email} className="rounded-2xl border border-ihh-orange/40 bg-ihh-orange-soft p-3">
          <h3 className="font-semibold">Login voor {item.name}</h3>
          <p className="mt-1 text-sm">Zelfde account voor {childLine(item.children)}.</p>
          <p className="mt-2 text-sm">E-mail: <span className="font-semibold">{item.email}</span></p>
          <p className="text-sm">Tijdelijk wachtwoord: <span className="font-mono text-base font-semibold">{item.password}</span></p>
          <p className="mt-1 text-sm text-muted">
            {item.mailed
              ? "De mail is verstuurd. Noteer het wachtwoord toch, voor als de mail niet aankomt."
              : "De mail is niet vertrokken. Noteer dit wachtwoord en geef het aan de ouder."}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => navigator.clipboard?.writeText(`E-mail: ${item.email}\nWachtwoord: ${item.password}`).catch(() => undefined)}>Kopieer</Button>
            <Button type="button" variant="secondary" onClick={onDismiss}>Ik heb het genoteerd</Button>
          </div>
        </article>
      ))}
      {known.map((item) => (
        <p key={item.email} className="text-sm text-muted">
          {item.name} ({item.email}) heeft al een login. Die geldt voor {childLine(item.children)}.
          <button type="button" className="ml-2 font-semibold text-ihh-blue" disabled={busy} onClick={() => onRenew(item.email)}>Nieuw tijdelijk wachtwoord</button>
        </p>
      ))}
    </div>
  );
}

export function GuardianEditor({ studentId, onSaved }: { studentId: string; onSaved?: () => void }) {
  const [slots, setSlots] = useState<GuardianSlot[]>(blank);
  const [known, setKnown] = useState<KnownParent[]>([]);
  const [third, setThird] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [logins, setLogins] = useState<ParentLogin[]>([]);

  useEffect(() => {
    if (!studentId) return;
    let live = true;
    setReady(false);
    setError(null);
    setLogins(readSlips(studentId));
    Promise.all([getStudentGuardians({ data: studentId }), listParents()])
      .then(([rows, parents]) => {
        if (!live) return;
        const next = blank();
        for (const row of rows) {
          if (row.slot === 1 || row.slot === 2 || row.slot === 3) next[row.slot - 1] = { ...next[row.slot - 1], ...row, slot: row.slot };
        }
        setSlots(next);
        setKnown(parents);
        setThird(Boolean(next[2]?.name || next[2]?.email));
        setReady(true);
      })
      .catch((caught) => {
        if (live) setError(errorText(caught));
      });
    return () => { live = false; };
  }, [studentId]);

  function patch(index: number, field: "name" | "email", value: string) {
    setSlots((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
  }

  function takeExisting(email: string) {
    const parent = known.find((item) => item.email === email);
    if (!parent) return;
    setSlots((current) => {
      const index = current.findIndex((item) => !item.email.trim());
      if (index < 0) return current;
      if (index === 2) setThird(true);
      const also = parent.children.filter((child) => child.id !== studentId).map((child) => child.className ? `${child.name} · ${child.className}` : child.name);
      return current.map((item, itemIndex) => itemIndex === index ? { ...item, name: parent.name, email: parent.email, hasLogin: parent.hasLogin, also } : item);
    });
  }

  function renew(email: string) {
    setBusy(true);
    setError(null);
    resetParentPassword({ data: email })
      .then((slip) => {
        setLogins((current) => {
          const next = [slip, ...current.filter((item) => item.email !== slip.email)];
          storeSlips(studentId, next);
          return next;
        });
      })
      .catch((caught) => setError(errorText(caught)))
      .finally(() => setBusy(false));
  }

  if (!studentId) return <p className="mt-3 text-sm text-muted">Kies eerst een leerling.</p>;
  const visible = third ? slots : slots.slice(0, 2);
  const freeParents = known.filter((parent) => !slots.some((slot) => slot.email.trim().toLowerCase() === parent.email));

  return (
    <form className="mt-3 flex flex-col gap-3" onSubmit={(event) => {
      event.preventDefault();
      if (!ready) return;
      setBusy(true);
      setError(null);
      saveGuardians({ data: { studentId, guardians: slots } })
        .then(async (result) => {
          setLogins(result.logins);
          storeSlips(studentId, result.logins);
          const [rows, parents] = await Promise.all([getStudentGuardians({ data: studentId }), listParents()]);
          const next = blank();
          for (const row of rows) {
            if (row.slot === 1 || row.slot === 2 || row.slot === 3) next[row.slot - 1] = { ...next[row.slot - 1], ...row, slot: row.slot };
          }
          setSlots(next);
          setKnown(parents);
          setThird(Boolean(next[2]?.name || next[2]?.email));
          onSaved?.();
        })
        .catch((caught) => setError(errorText(caught)))
        .finally(() => setBusy(false));
    }}>
      <p className="text-sm text-muted">Eén e-mailadres is één ouderaccount, ook als er broers of zussen op school zitten. Ouder 2 en 3 zijn niet verplicht.</p>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <LoginCards logins={logins} busy={busy} onRenew={renew} onDismiss={() => { storeSlips(studentId, []); setLogins([]); }} />
      {!ready ? <div className="h-24 animate-pulse rounded-xl bg-chip" /> : (
        <>
          {freeParents.length > 0 ? (
            <label className="flex max-w-md flex-col gap-1 text-sm font-medium">Bestaande ouder koppelen
              <select value="" onChange={(event) => takeExisting(event.target.value)} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
                <option value="">Kies een ouder die al bij een leerling staat</option>
                {freeParents.map((parent) => (
                  <option key={parent.email} value={parent.email}>{parent.name} · {parent.children.map((child) => child.name).join(", ")}</option>
                ))}
              </select>
            </label>
          ) : null}
          {visible.map((slot, index) => {
            const match = known.find((parent) => parent.email === slot.email.trim().toLowerCase());
            const also = match
              ? match.children.filter((child) => child.id !== studentId).map((child) => child.className ? `${child.name} · ${child.className}` : child.name)
              : slot.also ?? [];
            return (
              <fieldset key={slot.slot} className="flex flex-col gap-3 rounded-2xl border border-line p-3">
                <legend className="px-1 text-sm font-semibold">Ouder {slot.slot}{slot.slot > 1 ? " · niet verplicht" : ""}</legend>
                <Input label="Naam" value={slot.name} onChange={(event) => patch(index, "name", event.target.value)} />
                <Input label="E-mail" type="email" value={slot.email} onChange={(event) => patch(index, "email", event.target.value)} />
                {also.length > 0 ? <p className="text-sm text-ihh-blue">Ook ouder van {also.join(", ")}. Zelfde login.</p> : null}
                {slot.slot > 1 ? (
                  <button type="button" className="self-start text-sm font-semibold text-muted" onClick={() => {
                    patch(index, "name", "");
                    patch(index, "email", "");
                    if (index === 2) setThird(false);
                  }}>Leegmaken</button>
                ) : null}
              </fieldset>
            );
          })}
          {!third ? (
            <button type="button" className="self-start text-sm font-semibold text-ihh-blue" onClick={() => setThird(true)}>Derde ouder toevoegen</button>
          ) : null}
          <Button type="submit" loading={busy} disabled={!ready}>Ouders bewaren</Button>
        </>
      )}
    </form>
  );
}

function WelcomeMail({ onSent }: { onSent: (note: string) => void }) {
  const [waiting, setWaiting] = useState<number | null>(null);
  const [mailReady, setMailReady] = useState(true);
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logins, setLogins] = useState<ParentLogin[]>([]);

  function load() {
    getParentWelcome().then((desk) => {
      setWaiting(desk.waiting);
      setMailReady(desk.mailReady);
    }).catch((caught) => setError(errorText(caught)));
  }
  useEffect(() => { load(); }, []);

  function finish(batch: WelcomeBatch) {
    setLogins(batch.logins);
    setAsk(false);
    const parts = [`${batch.sent} welkomstmails verstuurd.`];
    if (batch.failed > 0) parts.push(`${batch.failed} niet vertrokken. Die ouders blijven in de lijst.`);
    if (batch.left > 0) parts.push(`Nog ${batch.left}. Klik opnieuw voor de volgende lichting.`);
    if (batch.logins.length > 0) parts.push("Noteer de wachtwoorden hieronder. Die staan niet in de mailgeschiedenis.");
    onSent(parts.join(" "));
    load();
  }

  const count = waiting ?? 0;
  return (
    <section className="rounded-2xl border border-line bg-page p-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          {waiting === null ? "Welkomstmail nakijken…" : count === 0 ? "Elke ouder met een adres kreeg al een mail over Klopt." : `${count} ${count === 1 ? "ouder kreeg" : "ouders kregen"} nog geen mail over Klopt.`}
          {!mailReady ? " Koppel eerst de mailserver onder Beveiliging." : ""}
        </p>
        <Button type="button" variant="secondary" disabled={count === 0 || !mailReady || busy} loading={busy} onClick={() => { setAsk(true); setError(null); }}>
          Welkomstmail sturen
        </Button>
      </div>
      {ask ? (
        <div className="mt-3 rounded-xl border border-line bg-surface p-3">
          <p className="text-sm">De mail legt Klopt uit: agenda, punten, afwezigheden, berichten en oudercontact. Ouders die al een wachtwoord hebben, houden dat. Wie nog geen login heeft, krijgt in die mail een tijdelijk wachtwoord. We sturen er hoogstens 20 per keer.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" loading={busy} onClick={() => {
              setBusy(true);
              setError(null);
              sendParentWelcomes()
                .then(finish)
                .catch((caught) => setError(errorText(caught)))
                .finally(() => setBusy(false));
            }}>Verstuur naar {Math.min(count, 20)} ouders</Button>
            <Button type="button" variant="outline" disabled={busy} onClick={() => setAsk(false)}>Annuleren</Button>
          </div>
        </div>
      ) : null}
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      {logins.length > 0 ? <div className="mt-3"><LoginCards logins={logins} busy={false} onRenew={() => undefined} onDismiss={() => setLogins([])} /></div> : null}
    </section>
  );
}

export function GuardianPicker() {
  const [students, setStudents] = useState<{ id: string; name: string; className: string | null }[]>([]);
  const [studentId, setStudentId] = useState("");
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");
  const [mode, setMode] = useState<"leerling" | "ouder">("leerling");
  const [tick, setTick] = useState(0);
  useEffect(() => {
    getSchoolDesk().then((desk) => {
      setStudents(desk.students);
      setStudentId(desk.students[0]?.id ?? "");
    }).catch(() => setStudents([]));
  }, []);
  const needle = query.trim().toLowerCase();
  const shown = students.filter((student) => !needle || `${student.name} ${student.className ?? ""}`.toLowerCase().includes(needle) || student.id === studentId);
  const index = students.findIndex((student) => student.id === studentId);
  return (
    <div className="mt-4 flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setMode("leerling")} className={`h-10 rounded-full px-3 text-sm font-semibold ${mode === "leerling" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`}>Per leerling</button>
        <button type="button" onClick={() => setMode("ouder")} className={`h-10 rounded-full px-3 text-sm font-semibold ${mode === "ouder" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`}>Per ouder</button>
      </div>
      <WelcomeMail onSent={(text) => { setNote(text); setTick((value) => value + 1); }} />
      {mode === "ouder" && note ? <p className="text-sm text-ok">{note}</p> : null}
      {mode === "ouder" ? <ParentDesk key={tick} students={students} /> : (
        <>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-medium">Zoek leerling
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Naam of klas" className="h-11 rounded-xl border border-line bg-surface px-3 font-normal" />
            </label>
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-medium">Leerling
              <select value={studentId} onChange={(event) => { setStudentId(event.target.value); setNote(""); }} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
                {shown.map((student) => <option key={student.id} value={student.id}>{student.name}{student.className ? ` · ${student.className}` : ""}</option>)}
              </select>
            </label>
            <div className="flex gap-2">
              <Button type="button" variant="outline" disabled={index <= 0} onClick={() => { const prev = students[index - 1]; if (prev) { setStudentId(prev.id); setNote(""); } }}>Vorige</Button>
              <Button type="button" variant="outline" disabled={index < 0 || index >= students.length - 1} onClick={() => { const next = students[index + 1]; if (next) { setStudentId(next.id); setNote(""); } }}>Volgende</Button>
            </div>
          </div>
          {note ? <p className="text-sm text-ok">{note}</p> : null}
          <GuardianEditor studentId={studentId} onSaved={() => setNote("Bewaard. Nieuwe ouders krijgen hier meteen hun login.")} />
        </>
      )}
    </div>
  );
}

function ParentDesk({ students }: { students: { id: string; name: string; className: string | null }[] }) {
  const [parents, setParents] = useState<KnownParent[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [logins, setLogins] = useState<ParentLogin[]>([]);
  const [pick, setPick] = useState<Record<string, string>>({});

  function load() {
    listParents().then(setParents).catch((caught) => setError(errorText(caught)));
  }
  useEffect(() => { load(); }, []);

  const needle = query.trim().toLowerCase();
  const shown = parents.filter((parent) => !needle || `${parent.name} ${parent.email} ${parent.children.map((child) => `${child.name} ${child.className ?? ""}`).join(" ")}`.toLowerCase().includes(needle));

  return (
    <div className="flex flex-col gap-3">
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Zoek op ouder, e-mail of kind" className="h-11 rounded-xl border border-line bg-surface px-3 text-sm" />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <LoginCards logins={logins} busy={Boolean(busy)} onRenew={(email) => {
        setBusy(email);
        setError(null);
        resetParentPassword({ data: email })
          .then((slip) => setLogins((current) => [slip, ...current.filter((item) => item.email !== slip.email)]))
          .catch((caught) => setError(errorText(caught)))
          .finally(() => setBusy(""));
      }} onDismiss={() => setLogins((current) => current.filter((item) => !item.password))} />
      {shown.length === 0 ? <p className="text-sm text-muted">Nog geen ouders. Kies Per leerling en vul een adres in.</p> : shown.map((parent) => {
        const linked = new Set(parent.children.map((child) => child.id));
        const free = students.filter((student) => !linked.has(student.id));
        const studentId = pick[parent.email] || free[0]?.id || "";
        return (
          <article key={parent.email} className="rounded-2xl border border-line p-3">
            <h3 className="font-semibold">{parent.name}</h3>
            <p className="text-sm text-muted">{parent.email} · {parent.hasLogin ? "heeft een login" : "nog geen wachtwoord"} · {parent.welcomed ? "welkomstmail verstuurd" : "nog geen welkomstmail"}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {parent.children.map((child) => (
                <li key={child.id} className="rounded-full bg-ihh-blue-soft px-3 py-1 text-sm text-ihh-blue">{child.name}{child.className ? ` · ${child.className}` : ""}</li>
              ))}
            </ul>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <select value={studentId} onChange={(event) => setPick((current) => ({ ...current, [parent.email]: event.target.value }))} className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-2 text-sm">
                {free.length === 0 ? <option value="">Alle leerlingen zijn gekoppeld</option> : free.map((student) => (
                  <option key={student.id} value={student.id}>{student.name}{student.className ? ` · ${student.className}` : ""}</option>
                ))}
              </select>
              <Button type="button" variant="outline" disabled={!studentId || busy === parent.email} loading={busy === parent.email} onClick={() => {
                setBusy(parent.email);
                setError(null);
                linkParent({ data: { studentId, email: parent.email } })
                  .then((slip) => {
                    setLogins((current) => [slip, ...current.filter((item) => item.email !== slip.email)]);
                    load();
                  })
                  .catch((caught) => setError(errorText(caught)))
                  .finally(() => setBusy(""));
              }}>Ook bij deze leerling</Button>
              <Button type="button" variant="secondary" disabled={busy === `${parent.email}-pw`} loading={busy === `${parent.email}-pw`} onClick={() => {
                setBusy(`${parent.email}-pw`);
                setError(null);
                resetParentPassword({ data: parent.email })
                  .then((slip) => {
                    setLogins((current) => [slip, ...current.filter((item) => item.email !== slip.email)]);
                    load();
                  })
                  .catch((caught) => setError(errorText(caught)))
                  .finally(() => setBusy(""));
              }}>Tijdelijk wachtwoord</Button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

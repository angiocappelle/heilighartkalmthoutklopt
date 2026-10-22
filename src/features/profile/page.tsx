import { Bell, KeyRound, UserRound, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { getMyAccount, getSchoolDesk, noteOwnPassword, saveGrade, saveGuardians, savePlannerItem, saveProfile, saveSettings, saveStudentPhoto } from "@/features/profile/api";
import type { GuardianSlot, MyAccount, SchoolDesk } from "@/features/profile/types";
import { WipeBox } from "@/features/profile/passwords";
import { ContactBoard } from "@/features/contacts/board";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient, changePassword } from "@/lib/auth/client";
import { ViewAs } from "@/features/preview/view-as";

type Panel = "personal" | "password" | "notices" | "parents" | "school" | "wipe";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  const raw = String(error ?? "");
  if (/INVALID_PASSWORD/i.test(raw)) return "Het huidige wachtwoord klopt niet.";
  if (/PASSWORD_TOO_SHORT/i.test(raw)) return "Het nieuwe wachtwoord is te kort.";
  if (/CREDENTIAL_ACCOUNT_NOT_FOUND/i.test(raw)) return "Dit account heeft geen wachtwoord. Je meldt aan via Google of X.";
  return "Er ging iets mis. Probeer opnieuw.";
}

export function MyProfile({ onOpenAdmin }: { onOpenAdmin: () => void }) {
  const [account, setAccount] = useState<MyAccount | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function reload() {
    const next = await getMyAccount();
    setAccount(next);
    document.documentElement.lang = "nl";
  }

  useEffect(() => {
    reload().catch((caught) => setError(errorText(caught)));
  }, []);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      await reload();
      setPanel(null);
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  }

  if (!account) {
    return <div className="mx-auto max-w-3xl px-4 py-6"><div className="h-40 animate-pulse rounded-2xl bg-chip" /></div>;
  }

  const parentsReady = account.student ? account.guardians.every((slot) => slot.email && slot.name) : false;
  const named = account.role === "student" || account.role === "teacher";
  const roleLabel = account.viewing
    ? account.viewing.kind === "student" ? "Leerling" : "Leerkracht"
    : account.role === "admin" ? account.duty === "secretariaat" ? "Secretariaat" : account.duty === "directie" ? "Directie" : "Beheerder"
    : account.role === "teacher" ? "Leerkracht"
    : account.role === "student" ? "Leerling"
    : account.role === "parent" ? "Ouder"
    : "Account";
  const wipePerson = account.viewing && account.personId && (account.personKind === "student" || account.personKind === "teacher")
    ? { kind: account.personKind, id: account.personId, name: account.name, email: account.email }
    : null;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-3 py-5 sm:px-4">
      <header>
        <p className="text-sm font-medium text-ihh-blue">Profiel</p>
        <h1 className="text-2xl font-semibold tracking-tight">{account.viewing ? `Profiel van ${account.name}` : "Mijn profiel"}</h1>
        <p className="mt-1 text-sm text-muted">
          {account.viewing
            ? "Zo ziet deze persoon het. Foto, gegevens en meldingen die je bewaart, gelden voor dit account."
            : "Bekijk je gegevens en wijzig je foto, meldingen en wachtwoord. Je e-mailadres blijft gekoppeld aan dit account."}
        </p>
      </header>

      {account.role === "admin" && !account.viewing ? (
        <button type="button" onClick={onOpenAdmin} className="h-11 rounded-xl border border-line bg-surface text-sm font-semibold hover:bg-ihh-blue-soft">
          Naar de administratie
        </button>
      ) : null}

      {account.role === "admin" && !account.viewing ? <ViewAs /> : null}

      {account.viewing ? (
        <p className="rounded-2xl bg-ihh-orange-soft px-4 py-3 text-sm text-ink">
          Je bekijkt {account.name}. Wat je hier wijzigt, wijzigt voor deze persoon. Je eigen account blijft onaangeroerd.
        </p>
      ) : null}

      <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <PhotoForm
            photo={account.photo}
            name={account.name}
            canEdit={named}
            confirmName={account.viewing ? account.name : ""}
            hint={account.role === "student" ? "Deze foto staat op de aanwezigheidslijst." : "Deze foto hoort bij je profiel."}
            onSaved={() => reload().catch((caught) => setError(errorText(caught)))}
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted">{roleLabel}</p>
            <h2 className="text-xl font-semibold">{account.name}</h2>
            <dl className="mt-3 grid gap-1 text-sm">
              <Fact label="E-mail" value={account.email} />
              {account.className ? <Fact label="Klas" value={account.className} /> : null}
              {account.studentNumber ? <Fact label="Leerlingnummer" value={account.studentNumber} /> : null}
              {account.code ? <Fact label="Code" value={account.code} /> : null}
              <Fact label="Telefoon" value={account.phone || "Nog niet ingevuld"} />
            </dl>
            {account.assignments.length > 0 ? (
              <div className="mt-3">
                <p className="text-sm font-medium">Vakken en klassen</p>
                <ul className="mt-1 text-sm text-muted">
                  {account.assignments.map((line) => <li key={line}>{line}</li>)}
                </ul>
              </div>
            ) : null}
            {account.student ? (
              <p className="mt-3 text-sm text-muted">
                Ouder 1: {account.guardians[0].name || "nog leeg"}{account.guardians[0].email ? ` · ${account.guardians[0].email}` : ""}
                {" · "}
                Ouder 2: {account.guardians[1].name || "nog leeg"}{account.guardians[1].email ? ` · ${account.guardians[1].email}` : ""}
              </p>
            ) : null}
            <p className="mt-2 text-xs text-muted">E-mail en klas past de school aan. Naam, telefoon, foto en meldingen wijzig je zelf.</p>
          </div>
        </div>
      </section>

      {account.student && !account.viewing && !parentsReady ? (
        <p className="rounded-2xl bg-ihh-orange-soft px-4 py-3 text-sm text-ink">Vul de twee ouderaccounts in. Dat doet de leerling zelf, met naam en e-mailadres.</p>
      ) : null}

      {account.student && !account.viewing ? (
        <button
          type="button"
          onClick={() => setPanel("parents")}
          className="flex items-center justify-between rounded-2xl bg-ihh-orange px-4 py-3 text-left text-sm font-semibold text-white hover:bg-ihh-orange-hover"
        >
          <span>{parentsReady ? "Ouderaccounts wijzigen" : "2 ouderaccounts toevoegen"}</span>
          <Users className="size-5" aria-hidden />
        </button>
      ) : null}

      {panel ? (
        <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
          <button type="button" className="text-sm font-medium text-ihh-blue" onClick={() => setPanel(null)}>Terug</button>
          {error ? <p className="mt-3 text-sm text-ihh-orange">{error}</p> : null}
          {panel === "personal" ? <PersonalForm account={account} busy={busy} named={named} onSave={(firstName, lastName, phone) => void run(async () => {
            await saveProfile({ data: { firstName, lastName, phone } });
            if (!account.viewing) await authClient.updateUser({ name: `${firstName} ${lastName}`.trim() });
          })} /> : null}
          {panel === "password" && !account.viewing ? <PasswordForm hasPassword={account.hasPassword} busy={busy} onSave={(currentPassword, newPassword) => void run(async () => { await changePassword(currentPassword, newPassword); await noteOwnPassword(); })} /> : null}
          {panel === "wipe" && wipePerson ? <WipeBox person={wipePerson} /> : null}
          {panel === "notices" ? <NoticeForm account={account} busy={busy} onSave={(notifyMail, notifyPlanner, notifyGrades) => void run(() => saveSettings({ data: { phone: account.phone, language: "nl", notifyMail, notifyPlanner, notifyGrades } }))} /> : null}
          {panel === "parents" ? <ParentForm account={account} busy={busy} onSave={(guardians) => void run(() => saveGuardians({ data: { guardians } }))} /> : null}
          {panel === "school" && account.role === "admin" && !account.viewing ? <SchoolForm /> : null}
        </section>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          <Tile icon={UserRound} title="Gegevens" text="Naam en telefoon. E-mail en klas blijven staan." onClick={() => setPanel("personal")} />
          {wipePerson ? (
            <Tile icon={KeyRound} title="Wachtwoord wissen" text="Het oude wachtwoord stopt. Er vertrekt een mail met een code." onClick={() => setPanel("wipe")} />
          ) : (
            <Tile icon={KeyRound} title="Wachtwoord" text="Wijzig je wachtwoord. Andere sessies worden afgemeld." onClick={() => setPanel("password")} />
          )}
          <Tile icon={Bell} title="Belletje" text="Wat er bovenaan in het belletje staat. Er gaat geen mail uit." onClick={() => setPanel("notices")} />
          {account.role === "admin" && !account.viewing ? (
            <li className="sm:col-span-2">
              <button type="button" onClick={() => setPanel("school")} className="h-full w-full rounded-2xl border border-line bg-surface p-4 text-left shadow-card hover:bg-ihh-blue-soft">
                <p className="font-semibold">Agenda en punten</p>
                <p className="mt-1 text-sm text-muted">Wat je hier zet, zien de ouders van die klas of leerling. Iemand anders zijn wachtwoord wissen doe je onder Administratie, bij Beveiliging.</p>
              </button>
            </li>
          ) : null}
        </ul>
      )}

      {account.role !== "student" && account.children.length > 0 && !account.viewing ? <ContactBoard mode="parent" /> : null}
      {(account.role === "teacher" || account.viewing?.kind === "teacher") ? <ContactBoard mode="teacher" /> : null}
      {account.children.length > 0 ? (
        <Family children={account.children} mail={account.notifyMail} planner={account.notifyPlanner} grades={account.notifyGrades} />
      ) : null}
      {error && !panel ? <p className="text-sm text-ihh-orange">{error}</p> : null}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-28 shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 break-words">{value}</dd>
    </div>
  );
}

function Tile({ icon: Icon, title, text, onClick }: { icon: typeof UserRound; title: string; text: string; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex h-full w-full gap-3 rounded-2xl border border-line bg-surface p-4 text-left shadow-card hover:bg-ihh-blue-soft">
        <Icon className="size-5 shrink-0 text-ihh-blue" aria-hidden />
        <span>
          <span className="block font-semibold">{title}</span>
          <span className="mt-1 block text-sm text-muted">{text}</span>
        </span>
      </button>
    </li>
  );
}

function PersonalForm({ account, busy, named, onSave }: { account: MyAccount; busy: boolean; named: boolean; onSave: (firstName: string, lastName: string, phone: string) => void }) {
  const [firstName, setFirstName] = useState(named ? account.firstName : account.name);
  const [lastName, setLastName] = useState(account.lastName);
  const [phone, setPhone] = useState(account.phone);
  return (
    <form className="mt-4 flex flex-col gap-3" onSubmit={(event) => {
      event.preventDefault();
      onSave(firstName.trim(), named ? lastName.trim() : "", phone);
    }}>
      {named ? (
        <>
          <Input label="Voornaam" value={firstName} onChange={(event) => setFirstName(event.target.value)} required minLength={2} maxLength={80} />
          <Input label="Achternaam" value={lastName} onChange={(event) => setLastName(event.target.value)} required minLength={2} maxLength={80} />
        </>
      ) : (
        <Input label="Naam" value={firstName} onChange={(event) => setFirstName(event.target.value)} required minLength={2} maxLength={80} />
      )}
      <Input label="E-mail" value={account.email} disabled hint="Dit adres gebruik je om aan te melden. De school wijzigt het." />
      {account.className ? <Input label="Klas" value={account.className} disabled /> : null}
      {account.studentNumber ? <Input label="Leerlingnummer" value={account.studentNumber} disabled /> : null}
      <Input label="Telefoon" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" autoComplete="tel" />
      <Button type="submit" loading={busy}>Bewaren</Button>
    </form>
  );
}

function PhotoForm({ photo, name, canEdit, confirmName, hint, onSaved }: { photo: string; name: string; canEdit: boolean; confirmName: string; hint: string; onSaved: () => void }) {
  const [current, setCurrent] = useState(photo);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  useEffect(() => setCurrent(photo), [photo]);

  async function pick(file: File | undefined) {
    if (!file) return;
    if (confirmName && !sure) {
      setError(`Vink eerst aan dat je de foto van ${confirmName} wijzigt.`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const data = await shrinkPhoto(file);
      await saveStudentPhoto({ data });
      setCurrent(data);
      onSaved();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "De foto lukte niet.");
    } finally {
      setBusy(false);
    }
  }

  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase() || "IK";
  return (
    <div className="flex items-center gap-3">
      {current ? <img src={current} alt="" className="size-20 rounded-2xl object-cover" /> : <span className="flex size-20 items-center justify-center rounded-2xl bg-ihh-blue-soft text-sm font-semibold text-ihh-blue">{initials}</span>}
      {canEdit ? (
        <div className="text-sm">
          {confirmName ? (
            <label className="mb-2 flex items-start gap-2 text-ink">
              <input type="checkbox" checked={sure} onChange={(event) => setSure(event.target.checked)} className="mt-0.5 size-4 accent-ihh-blue" />
              Ik wijzig de foto van {confirmName}.
            </label>
          ) : null}
          <label className="font-medium text-ihh-blue">
            {busy ? "Bezig…" : current ? "Foto wijzigen" : "Foto kiezen"}
            <input type="file" accept="image/*" className="sr-only" disabled={busy || Boolean(confirmName && !sure)} onChange={(event) => void pick(event.target.files?.[0])} />
            <span className="mt-1 block font-normal text-muted">{hint}</span>
          </label>
        </div>
      ) : null}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}

async function shrinkPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("Deze foto kan niet gelezen worden."));
      element.src = url;
    });
    const size = 240;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Deze foto kan niet gelezen worden.");
    const scale = Math.max(size / image.width, size / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
    return canvas.toDataURL("image/jpeg", 0.72);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function PasswordForm({ hasPassword, busy, onSave }: { hasPassword: boolean; busy: boolean; onSave: (currentPassword: string, newPassword: string) => void }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  if (!hasPassword) {
    return <p className="mt-4 text-sm text-muted">Je meldt aan met Google of X. Een schoolwachtwoord vraag je via de knop op het aanmeldscherm, of de beheerder stuurt een mail.</p>;
  }
  return (
    <form
      className="mt-4 flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (nextPassword.length < 10 || !/[A-Za-z]/.test(nextPassword) || !/\d/.test(nextPassword)) {
          setLocalError("Kies minstens 10 tekens, met een letter en een cijfer.");
          return;
        }
        if (nextPassword !== confirm) {
          setLocalError("De twee nieuwe wachtwoorden verschillen.");
          return;
        }
        if (nextPassword === currentPassword) {
          setLocalError("Kies een ander wachtwoord dan het huidige.");
          return;
        }
        setLocalError(null);
        onSave(currentPassword, nextPassword);
      }}
    >
      <p className="text-sm text-muted">We vragen je huidige wachtwoord. Daarna worden andere sessies afgemeld. Het wachtwoord wordt versleuteld bewaard, nooit als tekst.</p>
      <Input label="Huidig wachtwoord" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
      <Input label="Nieuw wachtwoord" type="password" autoComplete="new-password" value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} required />
      <Input label="Herhaal het nieuwe wachtwoord" type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} required />
      {localError ? <p className="text-sm text-ihh-orange">{localError}</p> : null}
      <Button type="submit" loading={busy}>Wachtwoord wijzigen</Button>
    </form>
  );
}

function NoticeForm({
  account,
  busy,
  onSave,
}: {
  account: MyAccount;
  busy: boolean;
  onSave: (mail: boolean, planner: boolean, grades: boolean) => void;
}) {
  const [mail, setMail] = useState(account.notifyMail);
  const [planner, setPlanner] = useState(account.notifyPlanner);
  const [grades, setGrades] = useState(account.notifyGrades);
  return (
    <form className="mt-4 flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); onSave(mail, planner, grades); }}>
      <p className="text-sm text-muted">Dit bepaalt alleen het belletje bovenaan. Uit zetten verbergt het seintje. Er gaat geen mail uit. Berichten, agenda en punten blijven wel bereikbaar.</p>
      <Check label="Berichten in het belletje" hint="Ongelezen mails. Er gaat geen extra mail uit." checked={mail} onChange={setMail} />
      <Check label="Agenda in het belletje" hint="Taken en toetsen van de komende dagen." checked={planner} onChange={setPlanner} />
      <Check label="Punten in het belletje" hint="Nieuwe resultaten van de laatste weken." checked={grades} onChange={setGrades} />
      <Button type="submit" loading={busy}>Bewaren</Button>
    </form>
  );
}

function Check({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-start gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 size-4 accent-ihh-blue" />
      <span>
        <span className="font-medium">{label}</span>
        {hint ? <span className="mt-0.5 block text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

function ParentForm({ account, busy, onSave }: { account: MyAccount; busy: boolean; onSave: (guardians: GuardianSlot[]) => void }) {
  const [slots, setSlots] = useState<GuardianSlot[]>(account.guardians);
  if (!account.student) {
    return <p className="mt-4 text-sm text-muted">De twee ouderaccounts vult de leerling zelf in, met het leerlingenaccount. De school zet daarvoor eerst het e-mailadres van de leerling.</p>;
  }
  return (
    <form className="mt-4 flex flex-col gap-4" onSubmit={(event) => { event.preventDefault(); onSave(slots); }}>
      <p className="text-sm text-muted">Deze twee adressen krijgen toegang. Ouders zien berichten die naar hen zijn gestuurd, plus de agenda en de punten van {account.student.name}.</p>
      {slots.map((slot, index) => (
        <fieldset key={slot.slot} className="flex flex-col gap-3 rounded-2xl border border-line p-3">
          <legend className="px-1 text-sm font-semibold">Ouder {slot.slot}</legend>
          <Input label="Naam" value={slot.name} onChange={(event) => setSlots((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item))} required />
          <Input label="E-mail" type="email" value={slot.email} onChange={(event) => setSlots((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, email: event.target.value } : item))} required />
        </fieldset>
      ))}
      <Button type="submit" loading={busy}>Ouderaccounts bewaren</Button>
    </form>
  );
}

function Family({ children, mail, planner, grades }: { children: MyAccount["children"]; mail: boolean; planner: boolean; grades: boolean }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">Ouderoverzicht</h2>
      {children.map((child) => (
        <article key={child.id} className="rounded-2xl border border-line bg-surface p-4">
          <h3 className="font-semibold">{child.name}</h3>
          <p className="text-sm text-muted">{child.className ?? "Nog geen klas"}</p>
          {planner ? (
            <>
              <h4 className="mt-3 text-sm font-semibold">Agenda</h4>
              {child.planner.length === 0 ? <p className="text-sm text-muted">Nog niets gepland.</p> : (
                <ul className="mt-1 text-sm">
                  {child.planner.map((item) => <li key={item.id}>{item.dueOn ? `${item.dueOn} · ` : ""}{item.title}</li>)}
                </ul>
              )}
            </>
          ) : null}
          {grades ? (
            <>
              <h4 className="mt-3 text-sm font-semibold">Punten</h4>
              {child.grades.length === 0 ? <p className="text-sm text-muted">Nog geen punten.</p> : (
                <ul className="mt-1 text-sm">
                  {child.grades.map((item) => <li key={item.id}>{item.subject}: {item.score}/{item.maxScore}</li>)}
                </ul>
              )}
            </>
          ) : null}
          {mail ? <a href="/berichten" className="mt-3 inline-block text-sm font-medium text-ihh-blue">Berichten naar jou</a> : null}
        </article>
      ))}
    </section>
  );
}

function SchoolForm() {
  const [desk, setDesk] = useState<SchoolDesk | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [classId, setClassId] = useState("");
  const [title, setTitle] = useState("");
  const [dueOn, setDueOn] = useState("");
  const [studentId, setStudentId] = useState("");
  const [subject, setSubject] = useState("");
  const [score, setScore] = useState("");
  const [maxScore, setMaxScore] = useState("10");

  async function load() {
    const next = await getSchoolDesk();
    setDesk(next);
    setClassId((current) => current || next.classes[0]?.id || "");
    setStudentId((current) => current || next.students[0]?.id || "");
  }

  useEffect(() => {
    load().catch((caught) => setError(errorText(caught)));
  }, []);

  if (!desk) return <p className="mt-4 text-sm text-muted">{error ?? "Laden…"}</p>;

  return (
    <div className="mt-4 flex flex-col gap-6">
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      <form className="flex flex-col gap-3" onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        savePlannerItem({ data: { classId, title, body: "", dueOn } })
          .then(load)
          .then(() => setTitle(""))
          .catch((caught) => setError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>
        <h3 className="font-semibold">Agenda voor een klas</h3>
        <label className="flex flex-col gap-1.5 text-sm font-medium">Klas
          <select value={classId} onChange={(event) => setClassId(event.target.value)} className="h-11 rounded-xl border border-line px-3 font-normal">
            {desk.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <Input label="Titel" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <Input label="Datum" type="date" value={dueOn} onChange={(event) => setDueOn(event.target.value)} />
        <Button type="submit" loading={busy}>Op de agenda zetten</Button>
      </form>
      <form className="flex flex-col gap-3" onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        saveGrade({ data: { studentId, subject, score: Number(score), maxScore: Number(maxScore), note: "" } })
          .then(load)
          .then(() => { setSubject(""); setScore(""); })
          .catch((caught) => setError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>
        <h3 className="font-semibold">Punten voor een leerling</h3>
        <label className="flex flex-col gap-1.5 text-sm font-medium">Leerling
          <select value={studentId} onChange={(event) => setStudentId(event.target.value)} className="h-11 rounded-xl border border-line px-3 font-normal">
            {desk.students.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <Input label="Vak" value={subject} onChange={(event) => setSubject(event.target.value)} required />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Punten" inputMode="decimal" value={score} onChange={(event) => setScore(event.target.value)} required />
          <Input label="Op" inputMode="decimal" value={maxScore} onChange={(event) => setMaxScore(event.target.value)} required />
        </div>
        <Button type="submit" loading={busy}>Punten bewaren</Button>
      </form>
    </div>
  );
}

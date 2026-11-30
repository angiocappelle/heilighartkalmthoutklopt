import { KeyRound, School, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { HeadingMark } from "@/components/ui/heading";
import { Link } from "@tanstack/react-router";
import { getMyAccount, getSchoolCard, noteOwnPassword, saveProfile, saveSchoolCard, saveSettings, saveStudentPhoto, type SchoolCard } from "@/features/profile/api";
import { getPasswordDue, setFirstPassword } from "@/features/join/api";
import { passwordProblem } from "@/features/profile/password-rules";
import { WipeBox } from "@/features/profile/passwords";
import type { Language, MyAccount } from "@/features/profile/types";
import { ViewAs } from "@/features/preview/view-as";
import { MfaSetup, SchoolMailCard } from "@/features/mfa/gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NoticeCenter } from "@/features/profile/notice-center";
import { changePassword } from "@/lib/auth/client";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

function roleLabel(account: MyAccount): string {
  if (account.viewing?.kind === "student" || account.role === "student") return "Leerling";
  if (account.viewing?.kind === "parent" || account.role === "parent") return "Ouder";
  if (account.viewing?.kind === "teacher" || account.role === "teacher") return "Leerkracht";
  if (account.duty === "secretariaat") return "Secretariaat";
  if (account.duty === "directie") return "Directie";
  if (account.role === "admin") return "Beheerder";
  return "Account";
}

function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Die foto kan ik niet lezen."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Die foto kan ik niet lezen."));
      image.onload = () => {
        const scale = Math.min(1, 480 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Die foto kan ik niet lezen."));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function MyProfile() {
  const [account, setAccount] = useState<MyAccount | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [part, setPart] = useState<"gegevens" | "aanmelden" | "school">("gegevens");

  useEffect(() => {
    let active = true;
    getMyAccount()
      .then((next) => { if (active) setAccount(next); })
      .catch((caught) => { if (active) setError(errorText(caught)); });
    return () => { active = false; };
  }, [tick]);

  useEffect(() => {
    if (window.location.hash === "#tweestaps") setPart("aanmelden");
  }, [account?.email]);

  if (!account) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-6">
        {error ? <p className="text-sm text-danger">{error}</p> : <div className="h-64 animate-pulse rounded-2xl bg-chip" />}
      </div>
    );
  }

  const viewing = account.viewing;
  const ownAdmin = account.role === "admin" && !viewing;
  const tabs = ownAdmin
    ? ([["gegevens", "Gegevens"], ["aanmelden", "Aanmelden"], ["school", "School"]] as const)
    : ([["gegevens", "Gegevens"], ["aanmelden", "Aanmelden"]] as const);

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-col gap-4 overflow-x-clip px-3 py-5 sm:px-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-ihh-blue">Profiel</p>
          <HeadingMark icon={UserRound} className="text-xl sm:text-2xl">{viewing ? `Profiel van ${account.name}` : "Mijn profiel"}</HeadingMark>
          <p className="mt-1 text-sm text-muted">
            {viewing
              ? "Je bekijkt iemand anders. Het postvak blijft van jouw account."
              : ownAdmin
                ? "Gegevens, aanmelden en de school staan apart."
                : "Gegevens en aanmelden staan apart."}
          </p>
        </div>
        {ownAdmin ? (
          <Link to="/admin/$tab" params={{ tab: "leerlingen" }} className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold sm:w-auto">
            Naar de administratie
          </Link>
        ) : null}
      </header>

      {viewing ? (
        <p className="rounded-xl border border-ihh-orange/40 bg-ihh-orange-soft px-3 py-2 text-sm text-ihh-orange-ink">
          Je bekijkt {viewing.name}. De oranje balk bovenaan blijft staan tot je stopt.
        </p>
      ) : (
        <div className={`grid gap-1 rounded-2xl bg-chip p-1 ${ownAdmin ? "grid-cols-3" : "grid-cols-2"}`} role="tablist" aria-label="Profiel">
          {tabs.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={part === id} onClick={() => setPart(id)} className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold ${part === id ? "bg-surface text-ink shadow-soft" : "text-muted"}`}>
              {id === "gegevens" ? <UserRound className="size-4" aria-hidden /> : id === "aanmelden" ? <KeyRound className="size-4" aria-hidden /> : <School className="size-4" aria-hidden />}
              {label}
            </button>
          ))}
        </div>
      )}

      {viewing || part === "gegevens" ? <ProfileCard account={account} onSaved={() => setTick((value) => value + 1)} /> : null}
      {!viewing && part === "gegevens" ? <NoticeCenter /> : null}
      {!viewing && part === "aanmelden" ? <PasswordForm /> : null}
      {!viewing && part === "aanmelden" ? <SchoolMailCard /> : null}
      {!viewing && part === "aanmelden" ? <MfaSetup /> : null}

      {viewing && account.personId && account.personKind ? (
        <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
          <h2 className="font-semibold">Wachtwoord van {account.name}</h2>
          <p className="mt-1 text-sm text-muted">Iemand anders zijn wachtwoord wissen doe je hier, of onder Administratie bij Beveiliging.</p>
          <WipeBox person={{ kind: account.personKind, id: account.personId, name: account.name, email: account.email }} />
        </section>
      ) : null}

      {viewing?.kind === "parent" && account.children[0] ? (
        <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
          <h2 className="font-semibold">Als ouder</h2>
          <p className="mt-1 text-sm text-muted">
            {account.children.length > 1 ? "Kinderen: " : "Kind: "}
            {account.children.map((child) => `${child.name}${child.className ? ` · ${child.className}` : ""}`).join(", ")}.
            {account.children.length > 1 ? " Wissel van kind met de knoppen bovenaan." : ""} Een afspraak vanuit dit voorbeeld wordt niet bewaard.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/oudercontact" className="inline-flex h-10 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary">Oudercontact bekijken</Link>
            <Link to="/rapporten" search={{ period: "", classes: "", afdruk: "" }} className="inline-flex h-10 items-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold">Rapport bekijken</Link>
          </div>
        </section>
      ) : null}

      {ownAdmin && part === "school" ? (
        <>
          <ViewAs />
          <SchoolForm />
        </>
      ) : null}
    </div>
  );
}

function ProfileCard({ account, onSaved }: { account: MyAccount; onSaved: () => void }) {
  const [firstName, setFirstName] = useState(account.firstName);
  const [lastName, setLastName] = useState(account.lastName);
  const [phone, setPhone] = useState(account.phone);
  const [language, setLanguage] = useState<Language>(account.language);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const locked = account.viewing?.kind === "parent";

  useEffect(() => {
    setFirstName(account.firstName);
    setLastName(account.lastName);
    setPhone(account.phone);
    setLanguage(account.language);
  }, [account]);

  const initials = `${account.firstName.slice(0, 1)}${account.lastName.slice(0, 1)}`.toUpperCase() || account.name.slice(0, 1);

  return (
    <section className="min-w-0 max-w-full overflow-x-clip rounded-2xl border border-line bg-surface p-4 shadow-card">
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative size-20 overflow-hidden rounded-full bg-ihh-blue-soft">
          {account.photo ? <img src={account.photo} alt="" className="size-full object-cover" /> : <span className="flex size-full items-center justify-center text-xl font-semibold text-ihh-blue">{initials}</span>}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{account.name}</h2>
            <Badge variant="blue">{roleLabel(account)}</Badge>
            {account.className ? <span className="text-sm text-muted">{account.className}</span> : null}
          </div>
          {account.code ? <p className="text-sm text-muted">Code {account.code}</p> : null}
          {!locked ? (
            <label className="mt-2 inline-flex h-9 cursor-pointer items-center text-sm font-medium text-ihh-blue">
              Foto wijzigen
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  setError(null);
                  setBusy(true);
                  readPhoto(file)
                    .then((data) => saveStudentPhoto({ data }))
                    .then(() => { setNote("Foto bewaard."); onSaved(); })
                    .catch((caught) => setError(errorText(caught)))
                    .finally(() => setBusy(false));
                }}
              />
            </label>
          ) : null}
        </div>
      </div>
      {account.assignments.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {account.assignments.map((line) => <li key={line} className="rounded-full bg-chip px-3 py-1 text-xs">{line}</li>)}
        </ul>
      ) : null}
      <form className="mt-4 flex flex-col gap-3" onSubmit={(event) => {
        event.preventDefault();
        if (locked) return;
        setBusy(true);
        setError(null);
        setNote(null);
        saveProfile({ data: { firstName, lastName, phone } })
          .then(() => saveSettings({ data: { phone, language, keepNotices: true } }))
          .then(() => { setNote("Gegevens bewaard."); onSaved(); })
          .catch((caught) => setError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>
        <Input label="E-mail" value={account.email} readOnly />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Voornaam" value={firstName} onChange={(event) => setFirstName(event.target.value)} disabled={locked} required />
          <Input label="Achternaam" value={lastName} onChange={(event) => setLastName(event.target.value)} disabled={locked} />
        </div>
        <Input label="Telefoon" value={phone} onChange={(event) => setPhone(event.target.value)} disabled={locked} />
        <label className="flex flex-col gap-1.5 text-sm font-medium">Taal
          <select value={language} disabled={locked} onChange={(event) => setLanguage(event.target.value as Language)} className="h-11 w-full min-w-0 max-w-full rounded-xl border border-line bg-surface px-3 font-normal">
            <option value="nl">Nederlands</option>
            <option value="fr">Frans</option>
            <option value="en">Engels</option>
          </select>
        </label>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {note ? <p className="text-sm text-ok">{note}</p> : null}
        {locked ? null : <Button type="submit" loading={busy}>Gegevens bewaren</Button>}
      </form>
    </section>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [first, setFirst] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    getPasswordDue().then((result) => setFirst(result.due)).catch(() => setFirst(false));
  }, []);
  return (
    <form className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card" onSubmit={(event) => {
      event.preventDefault();
      const problem = passwordProblem(next);
      if (problem) { setError(problem); return; }
      if (next !== again) { setError("De twee nieuwe wachtwoorden verschillen."); return; }
      setBusy(true);
      setError(null);
      setNote(null);
      const save = first ? setFirstPassword({ data: next }).then(() => undefined) : changePassword(current, next).then(() => noteOwnPassword());
      save
        .then(() => { setCurrent(""); setNext(""); setAgain(""); setFirst(false); setNote("Wachtwoord bewaard. Outlook en Smartschool blijven ook werken."); })
        .catch((caught) => setError(errorText(caught)))
        .finally(() => setBusy(false));
    }}>
      <h2 className="font-semibold">Wachtwoord</h2>
      <p className="text-sm text-muted">{first ? "Je meldt nu aan via Outlook of Smartschool. Een eigen wachtwoord is niet verplicht. Je kan er hier toch een kiezen." : "Kies een nieuw wachtwoord voor Klopt. Aanmelden via Outlook of Smartschool blijft werken."}</p>
      {first ? null : <Input label="Huidig wachtwoord" type="password" value={current} onChange={(event) => setCurrent(event.target.value)} autoComplete="current-password" required />}
      <Input label="Nieuw wachtwoord" type="password" value={next} onChange={(event) => setNext(event.target.value)} autoComplete="new-password" required />
      <Input label="Herhaal" type="password" value={again} onChange={(event) => setAgain(event.target.value)} autoComplete="new-password" required />
      <p className="text-xs text-muted">Minstens 10 tekens, met een letter en een cijfer.</p>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {note ? <p className="text-sm text-ok">{note}</p> : null}
      <Button type="submit" variant="secondary" loading={busy}>Wachtwoord bewaren</Button>
    </form>
  );
}

function SchoolForm() {
  const [card, setCard] = useState<SchoolCard | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    getSchoolCard().then(setCard).catch((caught) => setError(errorText(caught)));
  }, []);
  if (!card) return error ? <p className="text-sm text-danger">{error}</p> : null;
  return (
    <form className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      setError(null);
      setNote(null);
      saveSchoolCard({ data: card })
        .then(() => setNote("School bewaard."))
        .catch((caught) => setError(errorText(caught)))
        .finally(() => setBusy(false));
    }}>
      <h2 className="font-semibold">Schoolgegevens</h2>
      <p className="text-sm text-muted">Naam, adres, telefoon en website van de school.</p>
      <Input label="Naam" value={card.name} onChange={(event) => setCard({ ...card, name: event.target.value })} required />
      <Input label="Adres" value={card.address} onChange={(event) => setCard({ ...card, address: event.target.value })} />
      <Input label="Telefoon" value={card.phone} onChange={(event) => setCard({ ...card, phone: event.target.value })} />
      <Input label="Website" value={card.website} onChange={(event) => setCard({ ...card, website: event.target.value })} />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {note ? <p className="text-sm text-ok">{note}</p> : null}
      <Button type="submit" loading={busy}>School bewaren</Button>
    </form>
  );
}
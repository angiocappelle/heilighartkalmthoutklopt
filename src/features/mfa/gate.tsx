import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { beginMfa, confirmMfa, disableMfa, getMfaStatus, replaceOwnerPassword, verifyMfa, type MfaState } from "@/features/mfa/api";
import { confirmMailCode, getMailConfirm, resendMailCode } from "@/features/profile/api";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signOut } from "@/lib/auth/client";
import { hasGateSessionMarker } from "@/lib/auth/gate-session-marker";
import { clearSchoolLogin, hasSchoolLogin } from "@/lib/auth/school-login";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

type GatePass = { userId: string; pass: boolean };
let gatePass: GatePass | null = null;
let mfaWord: "beheren" | "instellen" | null = null;

function mayPass(state: MfaState, mailNeeded: boolean): boolean {
  if (mailNeeded) return false;
  if (state.microsoft) return true;
  if ((state.staff || state.owner) && state.enrolled && !state.verified) return false;
  if (state.owner && state.rescue) return false;
  if (!state.staff && !state.owner) return !(hasGateSessionMarker() && !hasSchoolLogin());
  return true;
}

function MailCode({ email, mailed, onDone }: { email: string; mailed: boolean; onDone: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(mailed);
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-3 px-4 py-10">
      <img src="/logo-ihh.png" alt="Instituut Heilig Hart. Klopt voor jou." className="h-24 w-auto" />
      <p className="text-sm font-medium text-ihh-blue">Eerste keer</p>
      <h1 className="text-2xl font-semibold tracking-tight">Bevestig je schoolmail</h1>
      <p className="text-sm text-muted">
        {sent
          ? `We stuurden een code naar ${email}. Kopieer de 6 cijfers hier. Daarna kom je binnen met je wachtwoord.`
          : `De mail naar ${email} is nog niet vertrokken. Het secretariaat ziet de code en geeft die alleen aan jou.`}
      </p>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          confirmMailCode({ data: code })
            .then(onDone)
            .catch((caught) => setError(errorText(caught)))
            .finally(() => setBusy(false));
        }}
      >
        <Input label="Code uit de mail" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value)} required />
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Button type="submit" loading={busy} disabled={sending}>{busy ? "Bezig met controleren…" : "Code bevestigen"}</Button>
      </form>
      <button
        type="button"
        disabled={busy || sending}
        className="text-left text-sm font-medium text-ihh-blue disabled:opacity-50"
        onClick={() => {
          setSending(true);
          setError(null);
          resendMailCode()
            .then((next) => setSent(next.mailed))
            .catch((caught) => setError(errorText(caught)))
            .finally(() => setSending(false));
        }}
      >
        Stuur de code opnieuw
      </button>
    </section>
  );
}

function OwnerPassword() {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-3 px-4 py-10">
      <img src="/logo-ihh.png" alt="Instituut Heilig Hart. Klopt voor jou." className="h-24 w-auto" />
      <p className="text-sm font-medium text-ihh-blue">Beheerder</p>
      <h1 className="text-2xl font-semibold tracking-tight">Kies je eigen wachtwoord</h1>
      <p className="text-sm text-muted">Je bent binnen als beheerder. Kies nu een wachtwoord dat alleen jij kent. Minstens 10 tekens, met een letter en een cijfer.</p>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (password !== again) {
            setError("De twee wachtwoorden verschillen.");
            return;
          }
          setBusy(true);
          setError(null);
          replaceOwnerPassword({ data: password })
            .then(() => window.location.assign("/profiel"))
            .catch((caught) => setError(errorText(caught)))
            .finally(() => setBusy(false));
        }}
      >
        <Input label="Nieuw wachtwoord" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        <Input label="Herhaal het wachtwoord" type="password" autoComplete="new-password" value={again} onChange={(event) => setAgain(event.target.value)} required />
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Button type="submit" loading={busy}>Wachtwoord bewaren</Button>
      </form>
    </section>
  );
}

function SchoolSignIn() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-3 px-4 py-10">
      <img src="/logo-ihh.png" alt="Instituut Heilig Hart. Klopt voor jou." className="h-24 w-auto" />
      <p className="text-sm font-medium text-ihh-blue">Eerst aanmelden</p>
      <h1 className="text-2xl font-semibold tracking-tight">Aanmelden</h1>
      <p className="text-sm text-muted">Meld aan met Microsoft 365 als de school dat aanzet, of met je Klopt-wachtwoord. Wie het wachtwoord gebruikt, vult daarna de authenticator in.</p>
      <OutlookSignIn callbackURL="/" initialEmail="angiocappelle@gmail.com" />
    </section>
  );
}

function backToLogin() {
  clearSchoolLogin();
  void signOut("/login").catch(() => {
    window.location.href = "/login";
  });
}

export function MfaGate({ chrome, children }: { chrome?: ReactNode; children: ReactNode }) {
  const signedIn = useCurrentUserState();
  const [state, setState] = useState<MfaState | null>(null);
  const [mail, setMail] = useState<{ needed: boolean; email: string; mailed: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [freshQr, setFreshQr] = useState(false);

  function reload() {
    setError(null);
    getMfaStatus().then(setState).catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => {
    if (!signedIn.user) return;
    let live = true;
    getMailConfirm()
      .then((next) => { if (live) setMail(next); })
      .catch((caught) => { if (live) setError(errorText(caught)); });
    return () => { live = false; };
  }, [signedIn.user?.id]);

  useEffect(() => {
    if (!signedIn.user || !mail || mail.needed) return;
    reload();
  }, [signedIn.user?.id, mail?.needed]);

  useEffect(() => {
    if (!signedIn.user || !mail || !state) return;
    const pass = mayPass(state, mail.needed);
    gatePass = { userId: signedIn.user.id, pass };
    if (!state.microsoft) mfaWord = state.enrolled ? "beheren" : "instellen";
  }, [signedIn.user?.id, mail, state]);

  if (!signedIn.user) return <>{chrome}{children}</>;
  const cachedPass = gatePass?.userId === signedIn.user.id && gatePass.pass;
  const waiting = (!mail && !error) || (mail && !mail.needed && !state && !error);
  if (waiting) {
    return cachedPass ? <>{chrome}{children}</> : <>{chrome}<div className="mx-auto h-16 max-w-3xl animate-pulse bg-chip" /></>;
  }
  if (!mail) {
    return (
      <section className="mx-auto flex max-w-md flex-col gap-3 px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Schoolmail</h1>
        <p className="text-sm text-danger">{error}</p>
        <Button type="button" onClick={() => window.location.reload()}>Opnieuw proberen</Button>
      </section>
    );
  }
  if (mail.needed) {
    return (
      <MailCode
        email={mail.email}
        mailed={mail.mailed}
        onDone={() => getMailConfirm().then(setMail).catch((caught) => setError(errorText(caught)))}
      />
    );
  }
  if (!state) {
    return (
      <section className="mx-auto flex max-w-md flex-col gap-3 px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Tweestapsverificatie</h1>
        <p className="text-sm text-danger">{error}</p>
        <Button type="button" onClick={reload}>Opnieuw proberen</Button>
      </section>
    );
  }
  if (state.microsoft) return <>{chrome}{children}</>;
  const mustCode = (state.staff || state.owner) && state.enrolled && !state.verified;
  if (mustCode && !freshQr) {
    return (
      <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-3 px-4 py-10">
        <img src="/logo-ihh.png" alt="Instituut Heilig Hart. Klopt voor jou." className="h-24 w-auto" />
        <p className="text-sm font-medium text-ihh-blue">Dit toestel</p>
        <h1 className="text-2xl font-semibold tracking-tight">Code nog eens invullen</h1>
        <p className="text-sm text-muted">De authenticator staat al aan, maar dit toestel is nog niet bevestigd. Zonder die 6 cijfers blijven beheer en leerkrachtenpagina's dicht.</p>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Verify onDone={reload} onError={setError} />
        <button type="button" className="text-left text-sm font-medium text-ihh-blue" onClick={() => setFreshQr(true)}>Geen toegang meer tot die app? Nieuwe QR-code</button>
        <button type="button" className="text-left text-sm font-medium text-ihh-blue" onClick={backToLogin}>Terug naar het aanmeldscherm</button>
      </section>
    );
  }
  if (mustCode || freshQr) {
    return (
      <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-3 px-4 py-10">
        <img src="/logo-ihh.png" alt="Instituut Heilig Hart. Klopt voor jou." className="h-24 w-auto" />
        <p className="text-sm font-medium text-ihh-blue">Opnieuw koppelen</p>
        <h1 className="text-2xl font-semibold tracking-tight">Nieuwe QR-code</h1>
        <p className="text-sm text-muted">De oude code op je telefoon werkt daarna niet meer. Scan de nieuwe en vul de 6 cijfers in.</p>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Enroll initial={null} onDone={() => { setFreshQr(false); reload(); }} onError={setError} />
        <button type="button" className="text-left text-sm font-medium text-ihh-blue" onClick={() => setFreshQr(false)}>Terug naar de code</button>
      </section>
    );
  }
  if (state.owner && state.rescue) return <OwnerPassword />;
  if (!state.staff && !state.owner && hasGateSessionMarker() && !hasSchoolLogin()) return <SchoolSignIn />;
  const setupDue = state.staff && !state.microsoft && !state.enrolled;
  return (
    <>
      {state.emailDue || setupDue ? (
        <div className="border-b border-ihh-orange/30 bg-ihh-orange-soft px-3 py-3 text-sm text-ihh-orange-ink">
          <p className="font-semibold">Nog één stap voor je leerkrachtenwerk</p>
          <p className="mt-1">
            {state.emailDue ? "Bevestig je schoolmail. " : ""}
            {setupDue ? "Stel daarna de authenticator in. " : ""}
            Je blijft aangemeld. De startpagina blijft open. Punten, zorg, rapporten en beheer wachten tot dit klaar is.
          </p>
          <Link to="/profiel" hash="tweestaps" className="mt-2 inline-flex h-10 items-center font-semibold text-ihh-blue">Naar je profiel</Link>
        </div>
      ) : null}
      {chrome}{children}
    </>
  );
}

type Setup = { secret: string; qr: string; email: string };

function SetupForm({
  setup,
  code,
  onCode,
  onSubmit,
}: {
  setup: Setup;
  code: string;
  onCode: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="flex flex-col items-center gap-2 rounded-2xl bg-page p-4">
        <img src={setup.qr} alt="QR-code om Klopt toe te voegen in je authenticator" width={220} height={220} className="rounded-xl bg-white p-2" />
        <p className="text-center text-sm text-muted">Scan met Google Authenticator, Microsoft Authenticator of 1Password. De sleutel hoef je niet over te tikken.</p>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer font-medium text-ihh-blue">Lukt scannen niet? Toon de sleutel</summary>
        <p className="mt-2 break-all rounded-xl bg-page px-3 py-2 font-mono text-sm tracking-widest">{setup.secret}</p>
        <p className="mt-1 text-xs text-muted">Account: {setup.email || "Klopt"} · Uitgever: Klopt</p>
      </details>
      <Input label="Code uit de app" value={code} onChange={(event) => onCode(event.target.value)} inputMode="numeric" autoComplete="one-time-code" required />
      <Button type="submit">Bevestigen</Button>
    </form>
  );
}
function RecoverySheet({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">Schrijf deze 8 codes op papier. Elk werkt één keer als je telefoon weg is. Ze worden niet opnieuw getoond.</p>
      <ul className="grid grid-cols-2 gap-2 rounded-2xl bg-page p-3 font-mono text-sm">
        {codes.map((code) => <li key={code}>{code}</li>)}
      </ul>
      <Button type="button" onClick={onDone}>Ik heb ze genoteerd</Button>
    </div>
  );
}
export function MfaReminder() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    getMfaStatus()
      .then((next) => setShow((next.staff || next.owner) && !next.enrolled))
      .catch(() => setShow(false));
  }, []);
  if (!show) return null;
  return (
    <p className="rounded-xl bg-ihh-blue-soft px-3 py-2 text-sm">
      Tweestapsverificatie staat uit. In je profiel, onder Aanmelden, kies je Authenticator instellen. <Link to="/profiel" hash="tweestaps" className="font-semibold text-ihh-blue">Naar die stap</Link>
    </p>
  );
}

export function SchoolMailCard() {
  const [state, setState] = useState<MfaState | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getMfaStatus().then(setState).catch((caught) => setError(errorText(caught)));
  }, []);

  if (!state?.emailDue) return null;
  return (
    <section id="schoolmail" className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="font-semibold">Schoolmail bevestigen</h2>
      <p className="mt-1 text-sm text-muted">Leerkrachten en het secretariaat doen dit één keer. Een Microsoft 365-aanmelding telt als bevestigd adres. Leerlingen en ouders hebben deze extra stap niet.</p>
      {note ? <p className="mt-2 text-sm text-ok">{note}</p> : null}
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      <div className="mt-3 flex flex-col gap-3">
        <Button type="button" variant="outline" loading={busy} onClick={() => {
          setBusy(true);
          setError(null);
          resendMailCode()
            .then((next) => setNote(next.mailed ? `De code is onderweg naar ${state.email}.` : "De mail is niet vertrokken. Het secretariaat ziet de code en geeft die alleen aan jou."))
            .catch((caught) => setError(errorText(caught)))
            .finally(() => setBusy(false));
        }}>Stuur een code</Button>
        <form className="flex flex-col gap-3" onSubmit={(event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          confirmMailCode({ data: code })
            .then(() => window.location.assign("/profiel"))
            .catch((caught) => setError(errorText(caught)))
            .finally(() => setBusy(false));
        }}>
          <Input label="Code uit de mail" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value)} />
          <Button type="submit" loading={busy}>Code bevestigen</Button>
        </form>
      </div>
    </section>
  );
}

export function MfaSetup() {
  const [open, setOpen] = useState(false);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<MfaState | null>(null);

  useEffect(() => {
    getMfaStatus().then((next) => {
      setState(next);
      if (!next.microsoft) mfaWord = next.enrolled ? "beheren" : "instellen";
      if (open && !next.enrolled && !next.microsoft) {
        beginMfa().then(setSetup).catch((caught) => setError(errorText(caught)));
      }
    }).catch((caught) => setError(errorText(caught)));
  }, [open]);

  if (!state) {
    if (!error) return null;
    return (
      <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
        <h2 className="font-semibold">Tweestapsverificatie</h2>
        <p className="mt-1 text-sm text-danger">{error}</p>
      </section>
    );
  }
  if (!state.staff && !state.owner) return null;
  if (!open) {
    return (
      <section id="tweestaps" className="rounded-2xl border border-line bg-surface p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Tweestapsverificatie</h2>
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${state.enrolled ? "bg-ok-soft text-ok" : "bg-ihh-orange-soft text-ihh-orange-ink"}`}>
            {state.enrolled ? "Actief" : "Nog niet actief"}
          </span>
        </div>
        <ol className="mt-2 list-decimal pl-5 text-sm text-muted">
          <li>Kies Authenticator instellen en maak een QR-code.</li>
          <li>Scan die met Google Authenticator, Microsoft Authenticator of 1Password.</li>
          <li>Vul de 6 cijfers in en schrijf de 8 herstelcodes op papier.</li>
        </ol>
        <p className="mt-2 text-sm text-muted">Telefoon kwijt? Een herstelcode werkt één keer. Zonder codes zet een andere beheerder de authenticator uit onder Beveiliging, waarna je ze opnieuw koppelt.</p>
        <p className="mt-2 text-sm">{state.enrolled ? (state.verified ? "Dit toestel is bevestigd." : "Dit toestel moet nog een code invullen.") : "De startpagina blijft open. Punten, zorg, rapporten en beheer blijven dicht tot de authenticator aan staat."}</p>
        <Button type="button" className="mt-3" onClick={() => setOpen(true)}>{state.enrolled ? "Authenticator beheren" : "Authenticator instellen"}</Button>
      </section>
    );
  }
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="font-semibold">Authenticator</h2>
      <p className="mt-1 text-sm text-muted">De code blijft 4 uur geldig op dit toestel. Na 4 uur zonder gebruik, of op een ander toestel, vul je ze opnieuw in. Een andere telefoon koppel je door de code hier uit te zetten en daarna opnieuw te scannen.</p>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      {codes ? <div className="mt-3"><RecoverySheet codes={codes} onDone={() => window.location.reload()} /></div> : !state?.enrolled || setup ? (
        <div className="mt-3 flex flex-col gap-2">
          {setup ? (
            <SetupForm
              setup={setup}
              code={code}
              onCode={setCode}
              onSubmit={() => confirmMfa({ data: code }).then((result) => setCodes(result.codes)).catch((caught) => setError(errorText(caught)))}
            />
          ) : (
            <Button type="button" variant="outline" onClick={() => beginMfa().then(setSetup).catch((caught) => setError(errorText(caught)))}>QR-code maken</Button>
          )}
        </div>
      ) : state.mode === "required" ? (
        <p className="mt-3 text-sm text-muted">Uitzetten kan niet. Een andere beheerder doet dat onder Beveiliging als je telefoon weg is.</p>
      ) : (
        <form className="mt-3 flex flex-col gap-2" onSubmit={(event) => {
          event.preventDefault();
          disableMfa({ data: code }).then(() => window.location.reload()).catch((caught) => setError(errorText(caught)));
        }}>
          <Input label="Code uit de app, of een herstelcode" value={code} onChange={(event) => setCode(event.target.value)} autoComplete="one-time-code" />
          <Button type="submit" variant="outline">Uitzetten</Button>
          <button type="button" className="text-left text-sm font-medium text-ihh-blue" onClick={() => beginMfa().then(setSetup).catch((caught) => setError(errorText(caught)))}>
            Nieuwe QR-code maken
          </button>
        </form>
      )}
    </section>
  );
}

function Enroll({ initial, onDone, onError }: { initial: Setup | null; onDone: () => void; onError: (value: string) => void }) {
  const [setup, setSetup] = useState<Setup | null>(initial);
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[] | null>(null);
  useEffect(() => {
    if (initial) return;
    let live = true;
    beginMfa().then((next) => { if (live) setSetup(next); }).catch((caught) => { if (live) onError(errorText(caught)); });
    return () => { live = false; };
  }, [initial]);
  if (codes) return <RecoverySheet codes={codes} onDone={onDone} />;
  if (!setup) return <p className="text-sm text-muted">QR-code maken…</p>;
  return (
    <SetupForm
      setup={setup}
      code={code}
      onCode={setCode}
      onSubmit={() => confirmMfa({ data: code }).then((result) => setCodes(result.codes)).catch((caught) => onError(errorText(caught)))}
    />
  );
}

function Verify({ onDone, onError }: { onDone: () => void; onError: (value: string) => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form className="flex flex-col gap-2" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      verifyMfa({ data: code }).then(onDone).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
    }}>
      <Input label="Code uit de app, of een herstelcode" value={code} onChange={(event) => setCode(event.target.value)} autoComplete="one-time-code" required />
      <Button type="submit" loading={busy}>{busy ? "Bezig met controleren…" : "Verder"}</Button>
    </form>
  );
}

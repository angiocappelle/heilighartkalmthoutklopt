import { useEffect, useState, type ReactNode } from "react";
import { beginMfa, confirmMfa, disableMfa, getMfaStatus, verifyMfa, type MfaState } from "@/features/mfa/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function MfaGate({ chrome, children }: { chrome?: ReactNode; children: ReactNode }) {
  const signedIn = useCurrentUserState();
  const [state, setState] = useState<MfaState | null>(null);
  const [error, setError] = useState<string | null>(null);

  function reload() {
    setError(null);
    getMfaStatus().then(setState).catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => {
    if (!signedIn.user) return;
    reload();
  }, [signedIn.user?.id]);

  if (!signedIn.user) return <>{chrome}{children}</>;
  if (!state && !error) return <div className="mx-auto h-16 max-w-3xl animate-pulse bg-chip" />;
  if (!state) {
    return (
      <section className="mx-auto flex max-w-md flex-col gap-3 px-4 py-10">
        <h1 className="text-2xl font-semibold tracking-tight">Tweestapsverificatie</h1>
        <p className="text-sm text-danger">{error}</p>
        <Button type="button" onClick={reload}>Opnieuw proberen</Button>
      </section>
    );
  }
  if (!state.staff) return <>{chrome}{children}</>;
  if (!state.enrolled || !state.verified) {
    return (
      <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-3 px-4 py-10">
        <p className="text-sm font-medium text-ihh-blue">Na het aanmelden</p>
        <h1 className="text-2xl font-semibold tracking-tight">Tweestapsverificatie</h1>
        <p className="text-sm text-muted">
          {state.enrolled
            ? "Vul de 6 cijfers uit je authenticator-app. Zonder deze code kom je niet in Klopt. Dit geldt opnieuw bij elke aanmelding. Leerlingen en ouders slaan deze stap over."
            : "Beheerders en leerkrachten koppelen eerst een authenticator. Scan de code en vul daarna de 6 cijfers in. Daarna vraagt Klopt die code bij elke aanmelding."}
        </p>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {state.enrolled ? <Verify onDone={reload} onError={setError} /> : <Enroll initial={state.qr ? { secret: state.secret, qr: state.qr, email: state.email } : null} onDone={reload} onError={setError} />}
      </section>
    );
  }
  return (
    <>
      {chrome}
      <MfaSetup />
      {children}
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
function MfaSetup() {
  const [open, setOpen] = useState(false);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<MfaState | null>(null);

  useEffect(() => {
    getMfaStatus().then(setState).catch(() => setState(null));
  }, [open]);

  if (!open) {
    return (
      <div className="px-3 pt-3">
        <button type="button" className="text-sm font-medium text-ihh-blue" onClick={() => setOpen(true)}>Tweestapsverificatie {state?.enrolled ? "beheren" : "instellen"}</button>
      </div>
    );
  }
  return (
    <section className="mx-3 mt-3 max-w-lg rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Authenticator</h2>
      <p className="mt-1 text-sm text-muted">Verplicht bij elke aanmelding. Een andere telefoon koppel je door de code hier uit te zetten en daarna opnieuw te scannen.</p>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      {codes ? <div className="mt-3"><RecoverySheet codes={codes} onDone={() => window.location.reload()} /></div> : state?.enrolled ? (
        <form className="mt-3 flex flex-col gap-2" onSubmit={(event) => {
          event.preventDefault();
          disableMfa({ data: code }).then(() => window.location.reload()).catch((caught) => setError(errorText(caught)));
        }}>
          <Input label="Code uit de app, of een herstelcode" value={code} onChange={(event) => setCode(event.target.value)} autoComplete="one-time-code" />
          <Button type="submit" variant="outline">Uitzetten</Button>
        </form>
      ) : (
        <div className="mt-3 flex flex-col gap-2">
          {setup ? null : (
            <Button type="button" variant="outline" onClick={() => beginMfa().then(setSetup).catch((caught) => setError(errorText(caught)))}>QR-code maken</Button>
          )}
          {setup ? (
            <SetupForm
              setup={setup}
              code={code}
              onCode={setCode}
              onSubmit={() => confirmMfa({ data: code }).then((result) => setCodes(result.codes)).catch((caught) => setError(errorText(caught)))}
            />
          ) : null}
        </div>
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
  return (
    <form className="flex flex-col gap-2" onSubmit={(event) => {
      event.preventDefault();
      verifyMfa({ data: code }).then(onDone).catch((caught) => onError(errorText(caught)));
    }}>
      <Input label="Code uit de app, of een herstelcode" value={code} onChange={(event) => setCode(event.target.value)} autoComplete="one-time-code" required />
      <Button type="submit">Verder</Button>
    </form>
  );
}

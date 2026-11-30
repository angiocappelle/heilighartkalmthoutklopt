import { useEffect, useState, type FormEvent } from "react";
import { applyMailedCode, askPasswordMail } from "@/features/profile/api";
import { getSmartschoolReady } from "@/features/smartschool/api";
import { passwordProblem } from "@/features/profile/password-rules";
import { signInWithEmail } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";

export function OutlookSignIn({ callbackURL, initialEmail = "", justSet = false }: { callbackURL: string; initialEmail?: string; justSet?: boolean }) {
  const [mode, setMode] = useState<"in" | "code">("in");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [smartschool, setSmartschool] = useState(false);
  useEffect(() => {
    if (initialEmail) setEmail(initialEmail);
  }, [initialEmail]);
  useEffect(() => {
    getSmartschoolReady().then(setSmartschool).catch(() => setSmartschool(false));
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (!address.includes("@") || !address.includes(".")) {
      setError("Vul een geldig schooladres in.");
      return;
    }
    if (mode !== "in") {
      const problem = passwordProblem(password);
      if (problem) {
        setError(problem);
        return;
      }
      if (password !== again) {
        setError("De twee wachtwoorden verschillen.");
        return;
      }
    } else if (password.length < 1) {
      setError("Vul je wachtwoord in.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (mode === "code") {
        await applyMailedCode({ data: { email: address, code, password } });
        await signInWithEmail(address, password, callbackURL);
      } else {
        await signInWithEmail(address, password, callbackURL);
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "";
      if (/already|exists|USER_ALREADY/i.test(message)) {
        setError("Dit adres heeft al een account. Meld je aan met het wachtwoord, of gebruik Wachtwoord vergeten.");
        setMode("in");
      } else if (/invalid email or password|INVALID_EMAIL_OR_PASSWORD/i.test(message)) {
        setError("Adres of wachtwoord klopt niet. Vergeten? Gebruik Wachtwoord vergeten hieronder.");
      } else if (/tekens|letter|cijfer|staat nog niet|code klopt|verlopen|Te veel/i.test(message)) {
        setError(message);
      } else if (/FORBIDDEN/i.test(message)) {
        setError("Dit adres staat nog niet in de school. Vraag de beheerder om je eerst toe te voegen.");
      } else {
        setError("Aanmelden lukte niet. Controleer het adres en probeer opnieuw.");
      }
      setBusy(false);
    }
  }

  const intro = justSet
    ? "Je wachtwoord is ingesteld. Meld je aan met het nieuwe."
    : mode === "code"
      ? "Kijk in je schoolmail. Vul de code van 6 cijfers in en kies een nieuw wachtwoord. De knop in die mail doet hetzelfde."
      : "Of meld aan met je e-mail en het wachtwoord van Klopt.";

  function startProvider(url: string) {
    if (window.top && window.top !== window.self) window.open(url, "klopt-school", "popup,width=480,height=720");
    else window.location.assign(url);
  }

  return (
    <div className="flex flex-col gap-4">
      <button type="button" className="inline-flex h-12 items-center justify-center rounded-xl bg-ihh-blue px-4 text-base font-semibold text-on-primary" onClick={() => startProvider("/api/microsoft/start")}>
        Aanmelden met Outlook
      </button>
      {smartschool ? (
        <button type="button" className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink" onClick={() => startProvider("/api/smartschool/start")}>
          Aanmelden met Smartschool
        </button>
      ) : null}
      <form className="flex flex-col gap-3" onSubmit={(event) => void submit(event)}>
        <p className="text-sm text-muted">{intro}</p>
        <label className="flex flex-col gap-1 text-sm">
          Schooladres
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="naam@school.be"
            autoComplete="username"
            className="h-11 rounded-xl border border-line bg-surface px-3 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
          />
        </label>
        {mode === "code" ? (
          <label className="flex flex-col gap-1 text-sm">
            Code uit de mail
            <input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" autoComplete="one-time-code" placeholder="123456" className="h-11 rounded-xl border border-line bg-surface px-3 text-sm tracking-widest focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none" />
          </label>
        ) : null}
        <label className="flex flex-col gap-1 text-sm">
          {mode === "in" ? "Wachtwoord" : "Nieuw wachtwoord"}
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={mode === "in" ? "current-password" : "new-password"}
            className="h-11 rounded-xl border border-line bg-surface px-3 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
          />
        </label>
        {mode !== "in" ? <p className="text-xs text-muted">Minstens 10 tekens, met een letter en een cijfer.</p> : null}
        {mode !== "in" ? (
          <label className="flex flex-col gap-1 text-sm">
            Herhaal het wachtwoord
            <input
              type="password"
              required
              value={again}
              onChange={(event) => setAgain(event.target.value)}
              autoComplete="new-password"
              className="h-11 rounded-xl border border-line bg-surface px-3 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
            />
          </label>
        ) : null}
        {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
        {sent ? <p className="text-sm text-muted">Geen mail na een paar minuten? Kijk bij ongewenste mail. Vraag daarna het secretariaat om een nieuwe code. Je account blijft gewoon bruikbaar.</p> : null}
        <Button type="submit" loading={busy}>
          {mode === "code" ? "Nieuw wachtwoord bewaren" : "Aanmelden"}
        </Button>
        {mode === "in" ? (
          <button
            type="button"
            className="text-left text-sm font-medium text-ihh-blue"
            onClick={() => {
              const address = email.trim().toLowerCase();
              if (!address.includes("@")) {
                setError("Vul eerst je e-mailadres in.");
                return;
              }
              setError(null);
              setBusy(true);
              askPasswordMail({ data: address })
                .then(() => {
                  setPassword("");
                  setAgain("");
                  setCode("");
                  setSent(true);
                  setMode("code");
                })
                .catch(() => setError("De mail kon niet klaargezet worden. Probeer opnieuw, of vraag het secretariaat om een nieuwe code."))
                .finally(() => setBusy(false));
            }}
          >
            Wachtwoord vergeten?
          </button>
        ) : (
          <button type="button" className="text-left text-sm font-medium text-ihh-blue" onClick={() => { setMode("in"); setError(null); setSent(false); }}>
            Terug naar aanmelden
          </button>
        )}
      </form>
      <p className="text-sm text-muted">Sta je nog niet in de school? Meld aan via Outlook of Smartschool. Je vult dan een aanvraag in en wacht tot het secretariaat je toelaat.</p>
    </div>
  );
}
import { useEffect, useState, type FormEvent } from "react";
import { askPasswordMail } from "@/features/profile/api";
import { GROK_PROVIDERS, signIn, signInWithEmail, signUpWithEmail } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";

export function OutlookSignIn({ callbackURL, initialEmail = "", justSet = false }: { callbackURL: string; initialEmail?: string; justSet?: boolean }) {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (initialEmail) setEmail(initialEmail);
  }, [initialEmail]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (!address.includes("@") || !address.includes(".")) {
      setError("Vul een geldig schooladres in.");
      return;
    }
    if (password.length < 8) {
      setError("Het wachtwoord heeft minstens 8 tekens nodig.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (mode === "up") {
        const label = name.trim() || address.split("@")[0] || "Leerkracht";
        await signUpWithEmail({ email: address, password, name: label, callbackURL });
      } else {
        await signInWithEmail(address, password, callbackURL);
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "";
      if (/already|exists|USER_ALREADY/i.test(message)) {
        setError("Dit adres heeft al een account. Meld je aan met het wachtwoord.");
        setMode("in");
      } else if (/invalid email or password|INVALID_EMAIL_OR_PASSWORD/i.test(message)) {
        setError("Adres of wachtwoord klopt niet. Eerste keer? Maak hieronder een account.");
      } else {
        setError("Aanmelden lukte niet. Controleer het adres en probeer opnieuw.");
      }
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <form className="flex flex-col gap-3" onSubmit={(event) => void submit(event)}>
        <p className="text-sm text-muted">
          {justSet ? "Je wachtwoord is ingesteld. Meld je aan met het nieuwe." : mode === "in" ? "Meld aan met je schoolaccount. Dit is het wachtwoord van Klopt, niet dat van Microsoft." : "Eerste keer: maak een account met je schooladres."}
        </p>
        {mode === "up" ? (
          <label className="flex flex-col gap-1 text-sm">
            Naam
            <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="h-11 rounded-xl border border-line bg-surface px-3 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none" />
          </label>
        ) : null}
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
        <label className="flex flex-col gap-1 text-sm">
          Wachtwoord
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={mode === "up" ? "new-password" : "current-password"}
            className="h-11 rounded-xl border border-line bg-surface px-3 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
          />
        </label>
        {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
        {sent ? <p className="text-sm text-muted">Als dit adres een account heeft, sturen we een mail met een knop. Geen mail? Vraag de beheerder om je wachtwoord te wissen.</p> : null}
        <Button type="submit" loading={busy}>
          {mode === "in" ? "Aanmelden" : "Account maken"}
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
                .then(() => setSent(true))
                .catch(() => setError("De mail kon niet klaargezet worden."))
                .finally(() => setBusy(false));
            }}
          >
            Wachtwoord vergeten?
          </button>
        ) : null}
        <button
          type="button"
          className="text-left text-sm font-medium text-ihh-blue"
          onClick={() => {
            setMode(mode === "in" ? "up" : "in");
            setError(null);
          }}
        >
          {mode === "in" ? "Nog geen account? Maak er een met dit adres." : "Ik heb al een account."}
        </button>
      </form>
      <div className="flex flex-col gap-2">
        {GROK_PROVIDERS.map((provider) => (
          <button
            key={provider.providerId}
            type="button"
            onClick={() => signIn(provider.providerId, { callbackURL })}
            className="h-11 rounded-xl border border-line text-sm font-semibold hover:bg-ihh-blue-soft"
          >
            Verder met {provider.label}
          </button>
        ))}
      </div>
    </div>
  );
}

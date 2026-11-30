import { KeyRound, LogIn } from "lucide-react";
import { useEffect, useState } from "react";
import { HeadingMark } from "@/components/ui/heading";
import { createFileRoute } from "@tanstack/react-router";
import { setPasswordFromMail } from "@/features/profile/api";
import { authEnabled } from "@/lib/auth/client";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Aanmelden — Klopt" }] }),
  component: Login,
});

function Login() {
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") ?? "");
    setReady(true);
  }, []);
  return (
    <main className="grid min-h-screen place-items-center bg-page px-4">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-surface p-6 shadow-card">
        <img src="/logo-ihh.png" alt="Instituut Heilig Hart. Klopt voor jou." className="mx-auto mb-4 h-28 w-auto" />
        <HeadingMark icon={token ? KeyRound : LogIn}>{token ? "Nieuw wachtwoord" : "Aanmelden"}</HeadingMark>
        {!token ? <p className="mt-2 text-sm text-muted">De eerste keer bevestig je je schoolmail met een code als de school die stuurt. Leerkrachten, het secretariaat en beheerders vullen daarna een code uit hun authenticator in. Leerlingen en ouders slaan die extra stap over.</p> : null}
        <div className="mt-5">
          {!ready ? null : token ? (
            <ResetForm
              token={token}
              onDone={(address) => {
                setEmail(address);
                setToken("");
                window.history.replaceState({}, "", "/login");
              }}
            />
          ) : authEnabled ? (
            <OutlookSignIn callbackURL="/profiel" initialEmail={email} justSet={Boolean(email)} />
          ) : (
            <p className="text-sm text-muted">Aanmelden staat uit.</p>
          )}
        </div>
      </div>
    </main>
  );
}

function ResetForm({ token, onDone }: { token: string; onDone: (email: string) => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (password.length < 10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
          setError("Kies minstens 10 tekens, met een letter en een cijfer.");
          return;
        }
        if (password !== confirm) {
          setError("De twee wachtwoorden verschillen.");
          return;
        }
        setBusy(true);
        setError(null);
        setPasswordFromMail({ data: { token, password } })
          .then((result) => onDone(result.email))
          .catch((caught) => setError(caught instanceof Error ? caught.message : "Het lukte niet."))
          .finally(() => setBusy(false));
      }}
    >
      <p className="text-sm text-muted">Kies zelf een wachtwoord van minstens 10 tekens, met een letter en een cijfer. Deze knop werkt één keer. Daarna meld je aan.</p>
      <Input label="Nieuw wachtwoord" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
      <Input label="Herhaal het wachtwoord" type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} required />
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      <Button type="submit" loading={busy}>Wachtwoord instellen</Button>
    </form>
  );
}
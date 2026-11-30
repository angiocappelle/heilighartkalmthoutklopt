import { KeyRound } from "lucide-react";
import { useState } from "react";
import { HeadingMark } from "@/components/ui/heading";
import { setFirstPassword } from "@/features/join/api";
import { passwordProblem } from "@/features/profile/password-rules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PasswordCard() {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center gap-3 px-4 py-10">
      <p className="text-sm font-medium text-ihh-blue">Eerste keer</p>
      <HeadingMark icon={KeyRound}>Kies je wachtwoord</HeadingMark>
      <p className="text-sm text-muted">Je staat al in de school, in de juiste klas. Kies nog een wachtwoord voor Klopt. Outlook blijft daarna ook werken. Minstens 10 tekens, met een letter en een cijfer.</p>
      <form className="flex flex-col gap-3" onSubmit={(event) => {
        event.preventDefault();
        const problem = passwordProblem(password);
        if (problem) {
          setError(problem);
          return;
        }
        if (password !== again) {
          setError("De twee wachtwoorden verschillen.");
          return;
        }
        setBusy(true);
        setError(null);
        setFirstPassword({ data: password })
          .then(() => window.location.assign("/"))
          .catch((caught) => setError(caught instanceof Error ? caught.message : "Het lukte niet."))
          .finally(() => setBusy(false));
      }}>
        <Input label="Wachtwoord" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        <Input label="Herhaal" type="password" autoComplete="new-password" value={again} onChange={(event) => setAgain(event.target.value)} required />
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Button type="submit" loading={busy}>Wachtwoord bewaren</Button>
      </form>
    </section>
  );
}

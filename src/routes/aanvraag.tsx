import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { readJoinTicket, sendJoinRequest } from "@/features/join/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/aanvraag")({
  head: () => ({ meta: [{ title: "Aanvraag — Klopt" }] }),
  component: JoinAsk,
});

function JoinAsk() {
  const [ticket, setTicket] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [kind, setKind] = useState<"leerling" | "leerkracht">("leerling");
  const [classHint, setClassHint] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const value = params.get("ticket") ?? "";
    if (params.get("wacht") === "1" || value === "wacht") {
      setWaiting(true);
      setReady(true);
      return;
    }
    setTicket(value);
    readJoinTicket({ data: value })
      .then((view) => {
        if (!view) {
          setError("Deze Outlook-aanmelding is verlopen. Meld opnieuw aan via Outlook.");
          return;
        }
        if ("waiting" in view) {
          setWaiting(true);
          return;
        }
        setEmail(view.email);
        if (view.pending) setDone(true);
        const parts = view.name.split(" ").filter(Boolean);
        setFirstName(parts[0] ?? "");
        setLastName(parts.slice(1).join(" "));
      })
      .catch(() => setError("De aanvraag kon niet geladen worden."))
      .finally(() => setReady(true));
  }, []);

  if (!ready) return <main className="grid min-h-screen place-items-center bg-page px-4"><p className="text-sm text-muted">Laden…</p></main>;

  return (
    <main className="grid min-h-screen place-items-center bg-page px-4 py-8">
      <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-card">
        <img src="/logo-ihh.png" alt="Instituut Heilig Hart. Klopt voor jou." className="mx-auto mb-4 h-24 w-auto" />
        <h1 className="text-xl font-semibold tracking-tight">{waiting || done ? "Nog geen toegang" : "Gegevens voor de school"}</h1>
        {waiting || done ? (
          <p className="mt-2 text-sm text-muted">Je Outlook-adres staat nog niet als leerling of leerkracht in Klopt. Een beheerder voegt je toe in de juiste klas. Daarna krijg je een welkomstmail. Tot dan kom je het platform niet in.</p>
        ) : (
          <form className="mt-4 flex flex-col gap-3" onSubmit={(event) => {
            event.preventDefault();
            setBusy(true);
            setError(null);
            sendJoinRequest({ data: { ticket, firstName, lastName, kind, classHint } })
              .then(() => setDone(true))
              .catch((caught) => setError(caught instanceof Error ? caught.message : "Het lukte niet."))
              .finally(() => setBusy(false));
          }}>
            <p className="text-sm text-muted">Dit Outlook-adres staat nog niet in de school. Vul je gegevens in. Je krijgt pas toegang als een beheerder je toevoegt. Daarna komt de welkomstmail vanzelf.</p>
            {email ? <p className="text-sm font-medium">{email}</p> : null}
            <Input label="Voornaam" value={firstName} onChange={(event) => setFirstName(event.target.value)} required />
            <Input label="Achternaam" value={lastName} onChange={(event) => setLastName(event.target.value)} required />
            <label className="flex flex-col gap-1 text-sm font-medium">Ik ben
              <select value={kind} onChange={(event) => setKind(event.target.value === "leerkracht" ? "leerkracht" : "leerling")} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
                <option value="leerling">Leerling</option>
                <option value="leerkracht">Leerkracht</option>
              </select>
            </label>
            {kind === "leerling" ? <Input label="Klas" value={classHint} onChange={(event) => setClassHint(event.target.value)} placeholder="3MT" required /> : null}
            {error ? <p className="text-sm text-danger">{error}</p> : null}
            <Button type="submit" loading={busy}>Aanvraag versturen</Button>
          </form>
        )}
        {error && (waiting || done) ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
        <Link to="/login" className="mt-4 inline-flex text-sm font-semibold text-ihh-blue">Terug naar aanmelden</Link>
      </div>
    </main>
  );
}

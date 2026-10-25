import { useEffect, useState } from "react";
import { getMicrosoftSettings, saveMicrosoftSettings } from "@/features/microsoft/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function MicrosoftForm() {
  const [tenant, setTenant] = useState("");
  const [clientId, setClientId] = useState("");
  const [secret, setSecret] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [hasSecret, setHasSecret] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const redirect = typeof window === "undefined" ? "" : `${window.location.origin}/api/microsoft/callback`;

  useEffect(() => {
    getMicrosoftSettings().then((next) => {
      setTenant(next.tenant);
      setClientId(next.clientId);
      setEnabled(next.enabled);
      setHasSecret(next.hasSecret);
    }).catch((caught) => setError(errorText(caught)));
  }, []);

  return (
    <form className="mt-4 border-t border-line pt-4" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      setSaved(false);
      setError(null);
      saveMicrosoftSettings({ data: { tenant, clientId, secret, enabled } })
        .then(() => getMicrosoftSettings())
        .then((next) => {
          setHasSecret(next.hasSecret);
          setSecret("");
          setSaved(true);
        })
        .catch((caught) => setError(errorText(caught)))
        .finally(() => setBusy(false));
    }}>
      <h3 className="text-sm font-semibold">Microsoft 365</h3>
      <p className="mt-1 text-sm text-muted">Leerkrachten en leerlingen melden aan met hun schoolaccount. Het wachtwoord van Klopt blijft werken, ook voor de beheerder. Wie via Microsoft binnenkomt, slaat de mailcode en de extra authenticator over. Microsoft zelf kan die extra controle al vragen.</p>
      <ol className="mt-2 list-decimal pl-5 text-sm text-muted">
        <li>Maak in Entra ID een app-registratie voor Klopt.</li>
        <li>Zet deze omleidings-URL erbij: {redirect || "/api/microsoft/callback"}</li>
        <li>Vul hier de directory-id, de application-id en het clientgeheim in. Zet daarna de knop aan.</li>
      </ol>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      {saved ? <p className="mt-2 text-sm text-ok">Bewaard. De knop Aanmelden met Microsoft 365 staat op het aanmeldscherm als dit aan staat.</p> : null}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Input label="Directory-id (tenant)" value={tenant} onChange={(event) => setTenant(event.target.value)} placeholder="organizations of een id" />
        <Input label="Application-id" value={clientId} onChange={(event) => setClientId(event.target.value)} />
        <Input label={hasSecret ? "Nieuw geheim (leeg laat het oude staan)" : "Clientgeheim"} type="password" value={secret} onChange={(event) => setSecret(event.target.value)} />
        <label className="flex items-center gap-2 self-end text-sm font-medium">
          <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
          Aanmelden met Microsoft 365
        </label>
      </div>
      <Button type="submit" className="mt-3" loading={busy}>Microsoft bewaren</Button>
    </form>
  );
}

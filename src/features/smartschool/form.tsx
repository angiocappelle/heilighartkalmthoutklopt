import { useEffect, useState } from "react";
import { getSmartschoolSettings, saveSmartschoolSettings } from "@/features/smartschool/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function SmartschoolForm() {
  const [platform, setPlatform] = useState("");
  const [clientId, setClientId] = useState("");
  const [secret, setSecret] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [hasSecret, setHasSecret] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const redirect = typeof window === "undefined" ? "" : `${window.location.origin}/api/smartschool/callback`;

  useEffect(() => {
    getSmartschoolSettings().then((next) => {
      setPlatform(next.platform);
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
      saveSmartschoolSettings({ data: { platform, clientId, secret, enabled } })
        .then(() => getSmartschoolSettings())
        .then((next) => {
          setHasSecret(next.hasSecret);
          setPlatform(next.platform);
          setSecret("");
          setSaved(true);
        })
        .catch((caught) => setError(errorText(caught)))
        .finally(() => setBusy(false));
    }}>
      <h3 className="text-sm font-semibold">Smartschool</h3>
      <p className="mt-1 text-sm text-muted">Leerlingen en leerkrachten kunnen aanmelden met hun Smartschool-account. De knop verschijnt pas als dit aan staat. Wie al in Klopt staat, komt meteen binnen. Wie niet gekend is, vult een aanvraag in.</p>
      <ol className="mt-2 list-decimal pl-5 text-sm text-muted">
        <li>Vraag bij Smartschool een client-id en een geheim, met de scopes userinfo en fulluserinfo.</li>
        <li>Zet dit terugkeeradres exact in die aanvraag: {redirect || "/api/smartschool/callback"}</li>
        <li>Vul hier het platformadres in, bijvoorbeeld school.smartschool.be. Zet daarna de knop aan.</li>
      </ol>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      {saved ? <p className="mt-2 text-sm text-ok">Bewaard. De knop Aanmelden met Smartschool staat op het aanmeldscherm als dit aan staat.</p> : null}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Input label="Platformadres" value={platform} onChange={(event) => setPlatform(event.target.value)} placeholder="school.smartschool.be" />
        <Input label="Client-id" value={clientId} onChange={(event) => setClientId(event.target.value)} />
        <Input label={hasSecret ? "Nieuw geheim (leeg laat het oude staan)" : "Clientgeheim"} type="password" value={secret} onChange={(event) => setSecret(event.target.value)} />
        <label className="flex items-center gap-2 self-end text-sm font-medium">
          <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
          Aanmelden met Smartschool
        </label>
      </div>
      <Button type="submit" className="mt-3" loading={busy}>Smartschool bewaren</Button>
    </form>
  );
}

import { useEffect, useState } from "react";
import { getAuditLog, type AuditLine } from "@/features/audit/api";
import { clearStaffMfa, getMfaStatus, listMfaStaff, setMfaMode, type MfaPerson } from "@/features/mfa/api";
import { getToolbox, runDueToolboxSync, saveToolbox, syncToolbox, syncToolboxFile, type ToolboxState } from "@/features/toolbox/api";
import { Button } from "@/components/ui/button";
import { HelpNote } from "@/components/ui/help-note";
import { Input } from "@/components/ui/input";
import { PasswordDesk } from "@/features/profile/passwords";
import { MicrosoftForm } from "@/features/microsoft/form";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function ToolboxPanel() {
  const [link, setLink] = useState<ToolboxState | null>(null);
  const [host, setHost] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [every, setEvery] = useState<ToolboxState["every"]>("weekly");
  const [report, setReport] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getToolbox().then((next) => {
      setLink(next);
      setHost(next.host);
      setUsername(next.username);
      setEvery(next.every);
      setReport(next.lastReport);
    }).catch((caught) => setError(errorText(caught)));
    runDueToolboxSync().then((text) => { if (text) setReport(text); }).catch(() => undefined);
  }, []);

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Toolbox</h2>
      <HelpNote>
        <p>Toolbox leest Informat of Wisa en is de bron voor klassen en leerlingen. Klopt haalt die lijst op via de leerlingenkaarten-API. Punten, foto's en commentaar blijven van deze site.</p>
        <ol className="mt-2 list-decimal pl-5">
          <li>Vraag bij de Toolbox-helpdesk een API-gebruiker voor leerlingenkaarten.</li>
          <li>Zet hier het https-adres van jullie Toolbox, die gebruiker en het wachtwoord.</li>
          <li>Kies dagelijks of wekelijks. Bij het openen van dit scherm loopt een sync als de termijn voorbij is. Je kunt ook meteen synchroniseren.</li>
        </ol>
      </HelpNote>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {report ? <p className="text-sm text-ok">{report}</p> : null}
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        saveToolbox({ data: { host, username, password, every } })
          .then(() => getToolbox())
          .then((next) => { setLink(next); setPassword(""); })
          .catch((caught) => setError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>
        <Input label="Adres" value={host} onChange={(event) => setHost(event.target.value)} placeholder="https://school.tbvs.be" />
        <Input label="API-gebruiker" value={username} onChange={(event) => setUsername(event.target.value)} />
        <Input label={link?.hasPassword ? "Nieuw wachtwoord (leeg laat het oude staan)" : "Wachtwoord"} type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        <label className="flex flex-col gap-1.5 text-sm font-medium">Herhaling
          <select value={every} onChange={(event) => setEvery(event.target.value as ToolboxState["every"])} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
            <option value="daily">Elke dag</option>
            <option value="weekly">Elke week</option>
            <option value="off">Enkel als ik op de knop duw</option>
          </select>
        </label>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit" loading={busy}>Koppeling bewaren</Button>
          <Button type="button" variant="secondary" onClick={() => {
            setBusy(true);
            syncToolbox().then(setReport).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
          }}>Nu synchroniseren</Button>
        </div>
      </form>
      <label className="text-sm font-medium">Of een bestand uit Toolbox (JSON of CSV)
        <input type="file" accept=".json,.csv,text/csv,application/json" className="mt-1 block text-sm font-normal" onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          file.text().then((text) => syncToolboxFile({ data: text })).then(setReport).catch((caught) => setError(errorText(caught)));
        }} />
      </label>
      {link?.lastSyncAt ? <p className="text-xs text-muted">Laatste sync: {new Date(link.lastSyncAt).toLocaleString("nl-BE")}</p> : null}
    </section>
  );
}

export function SecurityPanel() {
  const [mode, setMode] = useState<"pilot" | "required">("pilot");
  const [staff, setStaff] = useState<MfaPerson[]>([]);
  const [lines, setLines] = useState<AuditLine[]>([]);
  const [error, setError] = useState<string | null>(null);
  function reload() {
    return Promise.all([getMfaStatus(), listMfaStaff(), getAuditLog()]).then(([state, people, audit]) => {
      setMode(state.mode);
      setStaff(people);
      setLines(audit);
    });
  }
  useEffect(() => {
    reload().catch((caught) => setError(errorText(caught)));
  }, []);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Beveiliging</h2>
      <HelpNote label="Uitleg over accounts">
        <p>Zorgdossiers van minderjarigen horen op een server die de directie of de DPO goedkeurt. Zet dat vast vóór er echte dossiers in staan.</p>
        <ul className="mt-2 flex flex-col gap-1">
          <li>Een nieuw account kiest zelf een wachtwoord en bevestigt daarna de code uit de schoolmail. Zonder die code komt niemand binnen, ook niet als iemand het adres raadt. Vertrok de mail niet, dan staat de code bij Wachtwoorden.</li>
          <li>Elke pagina vraagt een aangemeld account. Beheeracties kijken nog eens na of je beheerder bent.</li>
          <li>Een notitie of afspraak in het leerlingvolgsysteem ziet de leerling, tenzij je Intern houden aanvinkt. Dan zien enkel de auteur, het zorgteam en de directie die.</li>
          <li>Rapporten voor leerlingen en ouders verschijnen pas als de periode gepubliceerd is.</li>
          <li>Wachtwoorden van accounts, de mailserver en Toolbox worden versleuteld bewaard. Een wijziging meldt andere sessies af. Wissen van iemand anders stuurt een mail met een code; jij ziet het nieuwe wachtwoord niet.</li>
          <li>Beheerders en leerkrachten vullen een code in. Die blijft 4 uur geldig op dit toestel. Daarna, of op een ander toestel, volgt de code opnieuw. Leerlingen en ouders slaan die stap over.</li>
          <li>Bij het aanzetten krijg je 8 herstelcodes. Schrijf ze op papier. Elk werkt één keer als de telefoon weg is.</li>
        </ul>
      </HelpNote>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      <label className="mt-3 flex max-w-md flex-col gap-1.5 text-sm font-medium">Zelf uitzetten
        <select value={mode} onChange={(event) => {
          const next = event.target.value === "required" ? "required" : "pilot";
          setMfaMode({ data: next }).then(() => setMode(next)).catch((caught) => setError(errorText(caught)));
        }} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
          <option value="pilot">Iemand mag de code zelf uitzetten</option>
          <option value="required">Niemand mag de code zelf uitzetten</option>
        </select>
      </label>
      {staff.length > 0 ? (
        <div className="mt-4">
          <h3 className="text-sm font-semibold">Authenticator uitzetten</h3>
          <p className="mt-1 text-sm text-muted">Voor iemand die telefoon en herstelcodes kwijt is. Jij zet je eigen code niet hier uit.</p>
          <ul className="mt-2 flex flex-col gap-2">
            {staff.map((person) => (
              <li key={person.userId} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>{person.name}<span className="text-muted"> · {person.email}</span></span>
                <Button size="sm" variant="outline" onClick={() => {
                  clearStaffMfa({ data: person.userId }).then(reload).catch((caught) => setError(errorText(caught)));
                }}>Uitzetten</Button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <PasswordDesk />
      <MicrosoftForm />
      <div className="mt-4 border-t border-line pt-4">
        <h3 className="text-sm font-semibold">Logboek</h3>
        <p className="mt-1 text-sm text-muted">Wie een punt, een afwezigheid, een zorgfiche of een wachtwoord wijzigde.</p>
        {lines.length === 0 ? <p className="mt-2 text-sm text-muted">Nog niets genoteerd.</p> : (
          <ul className="mt-2 flex flex-col gap-2">
            {lines.map((line) => (
              <li key={line.id} className="text-sm">
                <span className="font-medium">{line.actor}</span>
                <span className="text-muted"> · {line.area} · {new Date(line.at).toLocaleString("nl-BE")}</span>
                <span className="block text-muted">{line.action}{line.target ? ` · ${line.target}` : ""}{line.detail ? ` · ${line.detail}` : ""}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

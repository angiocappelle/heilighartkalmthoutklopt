import { useEffect, useState } from "react";
import { getAuditLog, type AuditLine } from "@/features/audit/api";
import { clearStaffMfa, listMfaStaff, type MfaPerson } from "@/features/mfa/api";
import { getSchoolSwitches, setCalculatorOpen } from "@/features/school/switches";
import { getToolbox, runDueToolboxSync, saveToolbox, syncToolbox, syncToolboxFile, type ToolboxState } from "@/features/toolbox/api";
import { Button } from "@/components/ui/button";
import { HelpNote } from "@/components/ui/help-note";
import { Input } from "@/components/ui/input";
import { PasswordDesk } from "@/features/profile/passwords";
import { MicrosoftForm } from "@/features/microsoft/form";
import { SmartschoolForm } from "@/features/smartschool/form";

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
  const [staff, setStaff] = useState<MfaPerson[]>([]);
  const [lines, setLines] = useState<AuditLine[]>([]);
  const [calculator, setCalculator] = useState(false);
  const [error, setError] = useState<string | null>(null);
  function reload() {
    return Promise.all([listMfaStaff(), getAuditLog(), getSchoolSwitches()]).then(([people, audit, switches]) => {
      setStaff(people);
      setLines(audit);
      setCalculator(switches.calculator);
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
          <li>De startpagina blijft open zonder aanmelden. Daar staan mededelingen en schoolinfo, geen dossiers of punten.</li>
          <li>Leerkrachten en het secretariaat bevestigen hun schoolmail. Microsoft 365 telt als bevestigd adres. Leerlingen en ouders krijgen geen extra verificatieplicht.</li>
          <li>Leerkrachten, het secretariaat en beheerders stellen een authenticator in. Ze blijven aangemeld. Punten, zorg, rapporten en beheer blijven dicht tot dat klaar is. De code blijft 4 uur geldig op dit toestel.</li>
          <li>Bij het aanzetten krijg je 8 herstelcodes. Schrijf ze op papier. Elk werkt één keer. Zonder telefoon en zonder codes zet een andere beheerder de authenticator uit.</li>
          <li>Een notitie of afspraak in het leerlingvolgsysteem ziet de leerling, tenzij je Intern houden aanvinkt. Dan zien enkel de auteur, het zorgteam en de directie die.</li>
          <li>Rapporten voor leerlingen en ouders verschijnen pas als de periode gepubliceerd is.</li>
          <li>Wachtwoorden van accounts, de mailserver en Toolbox worden versleuteld bewaard. Een wijziging meldt andere sessies af. Wissen van iemand anders stuurt een mail met een code; jij ziet het nieuwe wachtwoord niet.</li>
        </ul>
      </HelpNote>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-3 py-3">
        <div>
          <p className="text-sm font-semibold">Rekentoestel</p>
          <p className="text-sm text-muted">{calculator ? "Zichtbaar voor leerlingen en leerkrachten." : "Uit voor iedereen. De knop en de pagina zijn verborgen."}</p>
        </div>
        <Button type="button" variant={calculator ? "outline" : "primary"} onClick={() => {
          const next = !calculator;
          setCalculatorOpen({ data: next }).then((saved) => setCalculator(saved.calculator)).catch((caught) => setError(errorText(caught)));
        }}>{calculator ? "Uitzetten" : "Aanzetten"}</Button>
      </div>
      <p className="mt-3 text-sm text-muted">De authenticator is verplicht. Zelf uitzetten kan niet. Een andere beheerder zet ze hier uit als telefoon en herstelcodes weg zijn.</p>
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
      <SmartschoolForm />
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

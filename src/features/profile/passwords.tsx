import { useEffect, useMemo, useState } from "react";
import { getMailLink, listAccessPeople, listPasswordMails, saveMailLink, wipePassword } from "@/features/profile/api";
import type { AccessPerson, MailLink, MailLog, SentMail } from "@/features/profile/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

function MailCard({ mail }: { mail: SentMail }) {
  return (
    <article className="rounded-2xl border border-line bg-page p-4">
      <p className="text-xs font-medium text-muted">
        Aan {mail.to} · {mail.status === "sent" ? "verstuurd" : "klaargezet"}
      </p>
      <h3 className="mt-1 font-semibold">{mail.subject}</h3>
      <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{mail.text}</p>
      {mail.link ? (
        mail.link.startsWith("http") ? (
          <>
            <p className="mt-3 rounded-xl bg-ihh-orange-soft px-3 py-2 text-sm">De mail is niet vertrokken. Deze knop is het wachtwoord. Geef hem alleen aan die persoon.</p>
            <a href={mail.link} className="inline-flex h-11 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary">
              Nieuw wachtwoord kiezen
            </a>
          </>
        ) : (
          <p className="mt-3 rounded-xl bg-ihh-orange-soft px-3 py-2 text-sm">
            De mail is niet vertrokken. Deze code is het bewijs. Geef hem alleen aan die persoon.
            <span className="mt-1 block font-mono text-lg font-semibold tracking-widest">{mail.link}</span>
          </p>
        )
      ) : (
        <p className="mt-3 text-sm text-muted">{mail.status === "sent" ? "De code zit in de mail. Hij staat hier niet." : "Deze code is al gebruikt of verlopen."}</p>
      )}
      <p className="mt-2 text-sm text-muted">{mail.note}</p>
    </article>
  );
}

export function WipeBox({ person }: { person: { kind: "student" | "teacher"; id: string; name: string; email: string } }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mail, setMail] = useState<SentMail | null>(null);
  const [sure, setSure] = useState(false);
  const ready = person.email.includes("@");
  return (
    <div className="mt-4 flex flex-col gap-3">
      <p className="text-sm text-muted">
        Het huidige wachtwoord van {person.name} werkt daarna niet meer. We sturen een mail naar {ready ? person.email : "het schooladres"} met een code. Daarmee kiest die persoon zelf een nieuw wachtwoord. De code werkt 48 uur en één keer.
      </p>
      {!ready ? <p className="text-sm text-ihh-orange">Er is nog geen e-mailadres. Vul dat eerst in bij de administratie.</p> : null}
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      {mail ? <MailCard mail={mail} /> : (
        <>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={sure} onChange={(event) => setSure(event.target.checked)} className="mt-0.5 size-4 accent-ihh-blue" />
            Ik wis het wachtwoord van {person.name}.
          </label>
          <Button
            type="button"
            variant="secondary"
            disabled={!ready || !sure}
            loading={busy}
            onClick={() => {
              setBusy(true);
              setError(null);
              wipePassword({ data: { kind: person.kind, id: person.id } })
                .then(setMail)
                .catch((caught) => setError(errorText(caught)))
                .finally(() => setBusy(false));
            }}
          >
            Wachtwoord wissen en mail sturen
          </Button>
        </>
      )}
    </div>
  );
}

export function PasswordDesk() {
  const [people, setPeople] = useState<AccessPerson[]>([]);
  const [logs, setLogs] = useState<MailLog[]>([]);
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<AccessPerson | null>(null);
  const [sure, setSure] = useState(false);
  const [mail, setMail] = useState<SentMail | null>(null);
  const [link, setLink] = useState<MailLink | null>(null);
  const [host, setHost] = useState("");
  const [port, setPort] = useState("587");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [from, setFrom] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function reload() {
    return Promise.all([listAccessPeople(), listPasswordMails(), getMailLink()]).then(([nextPeople, nextLogs, nextLink]) => {
      setPeople(nextPeople);
      setLogs(nextLogs);
      setLink(nextLink);
      setHost(nextLink.host);
      setPort(String(nextLink.port || 587));
      setUsername(nextLink.username);
      setFrom(nextLink.from);
    });
  }

  useEffect(() => {
    reload().catch((caught) => setError(errorText(caught)));
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? people.filter((person) => `${person.name} ${person.email} ${person.detail}`.toLowerCase().includes(needle)) : people;
  }, [people, query]);
  const shown = filtered.slice(0, 12);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4">
      <div>
        <h2 className="font-semibold">Wachtwoorden</h2>
        <p className="mt-1 text-sm text-muted">
          Wissen stopt het oude wachtwoord meteen. De persoon krijgt een mail met een code en kiest zelf een nieuw wachtwoord. Jij ziet het nieuwe wachtwoord niet.
        </p>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <Input label="Zoek een leerling, leerkracht of ouder" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Naam, klas of e-mail" />
      {query.trim() ? <p className="text-xs text-muted">{filtered.length} resultaten{filtered.length > 12 ? ", de eerste 12 staan hier" : ""}</p> : null}
      <ul className="flex flex-col gap-2">
        {shown.length === 0 ? <li className="text-sm text-muted">Niemand met een e-mailadres gevonden.</li> : null}
        {shown.map((person) => (
          <li key={`${person.kind}-${person.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-3 py-2">
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{person.name}</span>
              <span className="block text-xs text-muted">{person.detail} · {person.email}</span>
            </span>
            <Button size="sm" variant="outline" onClick={() => { setPending(person); setMail(null); setSure(false); }}>
              Wissen
            </Button>
          </li>
        ))}
      </ul>
      {pending ? (
        <div className="rounded-2xl bg-ihh-orange-soft p-3">
          <p className="text-sm">
            Wachtwoord van {pending.name} wissen en een mail sturen naar {pending.email}?
          </p>
          <label className="mt-2 flex items-start gap-2 text-sm">
            <input type="checkbox" checked={sure} onChange={(event) => setSure(event.target.checked)} className="mt-0.5 size-4 accent-ihh-blue" />
            Ik wis het wachtwoord van {pending.name}.
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              loading={busy}
              disabled={!sure}
              onClick={() => {
                setBusy(true);
                setError(null);
                wipePassword({ data: { kind: pending.kind, id: pending.id } })
                  .then((sent) => {
                    setMail(sent);
                    setPending(null);
                    return reload();
                  })
                  .catch((caught) => setError(errorText(caught)))
                  .finally(() => setBusy(false));
              }}
            >
              Wissen en mail sturen
            </Button>
            <Button size="sm" variant="outline" onClick={() => setPending(null)}>Annuleren</Button>
          </div>
        </div>
      ) : null}
      {mail ? <MailCard mail={mail} /> : null}
      {logs.length > 0 ? (
        <div>
          <h3 className="text-sm font-semibold">Laatste mails</h3>
          <ul className="mt-2 flex flex-col gap-2">
            {logs.map((item) => (
              <li key={item.id} className="text-sm">
                <span className="font-medium">{item.to}</span>
                <span className="text-muted"> · {item.status === "sent" ? "verstuurd" : "klaargezet"} · {item.fresh ? "code nog geldig" : "verlopen"}</span>
                {item.fresh && item.link && !item.link.startsWith("http") ? (
                  <span className="mt-1 block text-ihh-orange">Code zichtbaar omdat de mail niet vertrok. Geef hem alleen aan die persoon. <span className="font-mono text-base font-semibold tracking-widest">{item.link}</span></span>
                ) : null}
                {item.fresh && item.link.startsWith("http") ? (
                  <span className="mt-1 block text-ihh-orange">Knop zichtbaar omdat de mail niet vertrok. Die link is het wachtwoord.</span>
                ) : null}
                {item.fresh && item.link.startsWith("http") ? (
                  <a href={item.link} className="font-medium text-ihh-blue">Open de knop</a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <form
        className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          saveMailLink({ data: { host, port: Number(port), username, password, from } })
            .then(() => reload())
            .then(() => setPassword(""))
            .catch((caught) => setError(errorText(caught)))
            .finally(() => setBusy(false));
        }}
      >
        <h3 className="font-semibold sm:col-span-2">Mailserver</h3>
        {link && !host.trim() ? <p className="rounded-xl bg-ihh-orange/15 px-3 py-2 text-sm text-ihh-orange-ink sm:col-span-2">De mailserver is nog leeg. Welkomstmails en wachtwoordcodes vertrekken niet. Ze blijven hier staan tot je de SMTP van de school invult.</p> : null}
        <p className="text-sm text-muted sm:col-span-2">
          Zonder server blijft de code hier staan. Dat is alleen om te testen: die code is het wachtwoord. Met de SMTP van de school (vaak smtp.office365.com, poort 587) vertrekt de mail echt, en dan staat de code hier niet meer. Het wachtwoord van de mailserver wordt versleuteld bewaard.
        </p>
        <Input label="Server" value={host} onChange={(event) => setHost(event.target.value)} placeholder="smtp.office365.com" />
        <Input label="Poort" value={port} onChange={(event) => setPort(event.target.value)} inputMode="numeric" />
        <Input label="Gebruiker" value={username} onChange={(event) => setUsername(event.target.value)} />
        <Input label={link?.hasPassword ? "Nieuw wachtwoord (leeg laat het oude staan)" : "Wachtwoord"} type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        <Input label="Afzender" value={from} onChange={(event) => setFrom(event.target.value)} placeholder="school@hhartkalmthout.be" />
        <div className="sm:col-span-2">
          <Button type="submit" loading={busy}>Mailserver bewaren</Button>
        </div>
      </form>
    </section>
  );
}

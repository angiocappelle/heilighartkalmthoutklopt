import { useEffect, useState } from "react";
import { PlatformShell } from "@/features/platform/shell";
import { addBookable, cancelBooking, getReservations, removeBookable, saveBookable, saveBooking, saveTicket, setTicketStatus } from "@/features/reservations/api";
import type { ReservationDesk } from "@/features/reservations/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { SignInGate } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

const kindLabel: Record<string, string> = { lokaal: "Lokaal", kar: "Kar", materiaal: "Materiaal" };

export function ReservationsPage() {
  const { isPending } = useCurrentUserState();
  return (
    <PlatformShell>
      {isPending ? <div className="h-64 animate-pulse bg-chip" /> : (
        <SignInGate fallback={<SignedOut />}>
          <Desk />
        </SignInGate>
      )}
    </PlatformShell>
  );
}

function SignedOut() {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4 px-4 py-16">
      <h1 className="text-2xl font-semibold tracking-tight">Reservaties</h1>
      <p className="text-sm text-muted">Meld je aan om een lokaal te reserveren of een kapot toestel te melden.</p>
      <OutlookSignIn callbackURL="/reservaties" />
    </section>
  );
}

function Desk() {
  const [home, setHome] = useState<ReservationDesk | null>(null);
  const [error, setError] = useState<string | null>(null);
  function load() {
    getReservations().then(setHome).catch((caught) => setError(errorText(caught)));
  }
  useEffect(() => { load(); }, []);
  if (!home) return <div className="mx-auto max-w-5xl px-4 py-6"><div className="h-64 animate-pulse rounded-2xl bg-chip" /></div>;
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-4 sm:px-4">
      <header>
        <p className="text-sm font-medium text-ihh-blue">Reservaties</p>
        <h1 className="text-2xl font-semibold tracking-tight">ICT, werkman en secretariaat</h1>
      </header>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <IctDesk home={home} onDone={load} onError={setError} />
      <RequestDesk home={home} desk="werkman" title="Werkman" hint="Wat is er stuk, en in welk lokaal?" onDone={load} onError={setError} />
      <RequestDesk home={home} desk="secretariaat" title="Secretariaat" hint="Een vraag of een aanvraag voor het secretariaat." onDone={load} onError={setError} />
    </div>
  );
}

function pick(items: ReservationDesk["items"], pattern: RegExp) {
  return items.filter((item) => pattern.test(`${item.id} ${item.name}`));
}

function IctDesk({ home, onDone, onError }: { home: ReservationDesk; onDone: () => void; onError: (value: string) => void }) {
  const rooms = home.items.filter((item) => item.kind === "lokaal");
  const ipads = pick(home.items, /ipad/i);
  const macs = pick(home.items, /mac/i);
  const [soort, setSoort] = useState<"lokaal" | "ipad" | "mac">("lokaal");
  const [roomId, setRoomId] = useState(rooms[0]?.id ?? "");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [slot, setSlot] = useState("voormiddag");
  const [note, setNote] = useState("");
  const [spot, setSpot] = useState("");
  const [device, setDevice] = useState("iPad");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const itemId = soort === "lokaal" ? roomId : soort === "ipad" ? (ipads[0]?.id ?? "") : (macs[0]?.id ?? "");
  const missing = soort === "lokaal" ? rooms.length === 0 : soort === "ipad" ? ipads.length === 0 : macs.length === 0;
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="text-lg font-semibold">ICT</h2>
      <p className="mt-1 text-sm text-muted">Een lokaal, de iPads of de MacBooks. Bij een lokaal kies je welk lokaal.</p>
      {home.canBook ? (
        <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={(event) => {
          event.preventDefault();
          if (!itemId) {
            onError(soort === "lokaal" ? "Kies een lokaal." : "Dat materiaal staat nog niet in de lijst.");
            return;
          }
          setBusy(true);
          saveBooking({ data: { itemId, date, slot, note } })
            .then(() => { setNote(""); onDone(); })
            .catch((caught) => onError(errorText(caught)))
            .finally(() => setBusy(false));
        }}>
          <label className="flex flex-col gap-1 text-sm font-medium">Wat
            <select value={soort} onChange={(event) => setSoort(event.target.value as "lokaal" | "ipad" | "mac")} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
              <option value="lokaal">Lokaal</option>
              <option value="ipad">iPad</option>
              <option value="mac">MacBooks</option>
            </select>
          </label>
          {soort === "lokaal" ? (
            <label className="flex flex-col gap-1 text-sm font-medium">Lokaal
              <select value={roomId} onChange={(event) => setRoomId(event.target.value)} required className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
                {rooms.map((item) => <option key={item.id} value={item.id}>{item.name}{item.detail ? ` · ${item.detail}` : ""}</option>)}
              </select>
            </label>
          ) : (
            <p className="self-end text-sm text-muted">{soort === "ipad" ? (ipads[0] ? `${ipads[0].name}${ipads[0].detail ? ` · ${ipads[0].detail}` : ""}` : "Nog geen iPad-kar.") : (macs[0] ? `${macs[0].name}${macs[0].detail ? ` · ${macs[0].detail}` : ""}` : "Nog geen MacBooks.")}</p>
          )}
          <Input label="Datum" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
          <label className="flex flex-col gap-1 text-sm font-medium">Wanneer
            <select value={slot} onChange={(event) => setSlot(event.target.value)} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
              <option value="voormiddag">Voormiddag</option>
              <option value="namiddag">Namiddag</option>
              <option value="hele dag">Hele dag</option>
            </select>
          </label>
          <Input label="Opmerking (niet verplicht)" value={note} onChange={(event) => setNote(event.target.value)} />
          <div className="flex items-end"><Button type="submit" loading={busy} disabled={missing}>{busy ? "Bezig…" : "Reserveren"}</Button></div>
        </form>
      ) : <p className="mt-2 text-sm text-muted">Leerlingen reserveren niet. Een kapot toestel melden kan hieronder.</p>}
      <form className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2" onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        saveTicket({ data: { desk: "ict", device, place: spot, problem } })
          .then(() => { setProblem(""); setSpot(""); onDone(); })
          .catch((caught) => onError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>
        <h3 className="sm:col-span-2 text-sm font-semibold">Toestel stuk</h3>
        <label className="flex flex-col gap-1 text-sm font-medium">Toestel
          <select value={device} onChange={(event) => setDevice(event.target.value)} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
            <option>iPad</option>
            <option>MacBook</option>
            <option>Laptop</option>
            <option>Beamer</option>
            <option>Ander</option>
          </select>
        </label>
        <Input label="Waar staat het?" value={spot} onChange={(event) => setSpot(event.target.value)} />
        <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">Wat is er stuk?
          <textarea value={problem} onChange={(event) => setProblem(event.target.value)} required className="min-h-20 rounded-xl border border-line bg-surface px-3 py-2 font-normal" />
        </label>
        <Button type="submit" variant="outline" loading={busy}>Melding sturen</Button>
      </form>
      <BookingList home={home} onDone={onDone} onError={onError} />
      <TicketList home={home} desk="ict" onDone={onDone} onError={onError} />
    </section>
  );
}

function RequestDesk({ home, desk, title, hint, onDone, onError }: { home: ReservationDesk; desk: "werkman" | "secretariaat"; title: string; hint: string; onDone: () => void; onError: (value: string) => void }) {
  const rooms = home.items.filter((item) => item.kind === "lokaal");
  const [place, setPlace] = useState(desk === "werkman" ? rooms[0]?.name ?? "" : "");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted">{hint}</p>
      <form className="mt-3 flex flex-col gap-3" onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        saveTicket({ data: { desk, place, problem } })
          .then(() => { setProblem(""); onDone(); })
          .catch((caught) => onError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>
        {desk === "werkman" ? (
          rooms.length > 0 ? (
            <label className="flex flex-col gap-1 text-sm font-medium">Lokaal
              <select value={place} onChange={(event) => setPlace(event.target.value)} required className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
                {rooms.map((item) => <option key={item.id} value={item.name}>{item.name}{item.detail ? ` · ${item.detail}` : ""}</option>)}
              </select>
            </label>
          ) : <Input label="Lokaal" value={place} onChange={(event) => setPlace(event.target.value)} required />
        ) : null}
        <label className="flex flex-col gap-1 text-sm font-medium">{desk === "werkman" ? "Wat is er mis?" : "Aanvraag"}
          <textarea value={problem} onChange={(event) => setProblem(event.target.value)} required className="min-h-24 rounded-xl border border-line bg-surface px-3 py-2 font-normal" />
        </label>
        <Button type="submit" loading={busy}>{busy ? "Bezig…" : "Versturen"}</Button>
      </form>
      <TicketList home={home} desk={desk} onDone={onDone} onError={onError} />
    </section>
  );
}

function BookingList({ home, onDone, onError }: { home: ReservationDesk; onDone: () => void; onError: (value: string) => void }) {
  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold">Komende reservaties</h3>
      {home.bookings.length === 0 ? <p className="mt-1 text-sm text-muted">Nog niets gereserveerd.</p> : (
        <ul className="mt-2 flex flex-col gap-2">
          {home.bookings.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2 text-sm">
              <span>{item.date} · {item.slot} · {item.itemName}<span className="block text-muted">{item.who}{item.note ? ` · ${item.note}` : ""}</span></span>
              {item.mine || home.canManage ? (
                <button type="button" className="text-sm font-medium text-ihh-blue" onClick={() => cancelBooking({ data: item.id }).then(onDone).catch((caught) => onError(errorText(caught)))}>Annuleren</button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TicketList({ home, desk, onDone, onError }: { home: ReservationDesk; desk: "ict" | "werkman" | "secretariaat"; onDone: () => void; onError: (value: string) => void }) {
  const tickets = home.tickets.filter((item) => item.desk === desk);
  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold">{home.canManage ? "Meldingen" : "Jouw meldingen"}</h3>
      {tickets.length === 0 ? <p className="mt-1 text-sm text-muted">Geen open meldingen.</p> : (
        <ul className="mt-2 flex flex-col gap-2">
          {tickets.map((item) => (
            <li key={item.id} className="rounded-xl bg-page px-3 py-2 text-sm">
              <p className="font-medium">{item.device}{item.place ? ` · ${item.place}` : ""} <span className="font-normal text-muted">· {item.status}</span></p>
              <p className="text-muted">{item.problem}</p>
              <p className="text-xs text-muted">{item.who} · {new Date(item.at).toLocaleString("nl-BE")}</p>
              {home.canManage ? (
                <div className="mt-2 flex gap-2">
                  {(["open", "bezig", "opgelost"] as const).map((status) => (
                    <button key={status} type="button" className="text-sm font-medium text-ihh-blue" onClick={() => setTicketStatus({ data: { id: item.id, status } }).then(onDone).catch((caught) => onError(errorText(caught)))}>{status}</button>
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function RoomsAdmin() {
  const [home, setHome] = useState<ReservationDesk | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [kind, setKind] = useState("lokaal");
  const [name, setName] = useState("");
  const [detail, setDetail] = useState("");
  const [busy, setBusy] = useState(false);
  function load() {
    getReservations().then(setHome).catch((caught) => setError(errorText(caught)));
  }
  useEffect(() => { load(); }, []);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="text-lg font-semibold">Lokalen en materiaal</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted">De naam is wat iemand kiest. De ondertitel staat erachter, bijvoorbeeld de verdieping of wat er in de kar zit. ICT gebruikt lokalen, de iPad-kar en de MacBooks.</p>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      {!home ? <div className="mt-3 h-24 animate-pulse rounded-xl bg-chip" /> : (
        <ul className="mt-3 flex flex-col gap-2">
          {home.items.map((item) => <RoomRow key={item.id} item={item} onDone={load} onError={setError} />)}
        </ul>
      )}
      <form className="mt-4 flex flex-wrap items-end gap-2 border-t border-line pt-4" onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        addBookable({ data: { kind, name, detail } })
          .then(() => { setName(""); setDetail(""); load(); })
          .catch((caught) => setError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>
        <label className="flex flex-col gap-1 text-sm font-medium">Soort
          <select value={kind} onChange={(event) => setKind(event.target.value)} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
            <option value="lokaal">Lokaal</option>
            <option value="kar">Kar</option>
            <option value="materiaal">Materiaal</option>
          </select>
        </label>
        <Input label="Naam" value={name} onChange={(event) => setName(event.target.value)} required />
        <Input label="Ondertitel" value={detail} onChange={(event) => setDetail(event.target.value)} />
        <Button type="submit" variant="outline" loading={busy}>Toevoegen</Button>
      </form>
    </section>
  );
}

function RoomRow({ item, onDone, onError }: { item: ReservationDesk["items"][number]; onDone: () => void; onError: (value: string) => void }) {
  const [name, setName] = useState(item.name);
  const [detail, setDetail] = useState(item.detail);
  const [busy, setBusy] = useState(false);
  return (
    <li className="grid items-end gap-2 rounded-xl bg-page p-3 sm:grid-cols-[8rem_1fr_1fr_auto]">
      <span className="pb-2 text-sm text-muted">{kindLabel[item.kind] ?? item.kind}</span>
      <Input label="Naam" value={name} onChange={(event) => setName(event.target.value)} />
      <Input label="Ondertitel" value={detail} onChange={(event) => setDetail(event.target.value)} />
      <div className="flex gap-2">
        <Button type="button" variant="outline" loading={busy} onClick={() => {
          setBusy(true);
          saveBookable({ data: { id: item.id, name, detail } }).then(onDone).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
        }}>Bewaren</Button>
        <button type="button" className="text-sm font-medium text-ihh-orange" onClick={() => {
          removeBookable({ data: item.id }).then(onDone).catch((caught) => onError(errorText(caught)));
        }}>Schrappen</button>
      </div>
    </li>
  );
}

import { Monitor } from "lucide-react";
import { useEffect, useState } from "react";
import { HeadingMark } from "@/components/ui/heading";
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
      <HeadingMark icon={Monitor}>Reservaties</HeadingMark>
      <p className="text-sm text-muted">Meld je aan om een lokaal te reserveren of een kapot toestel te melden.</p>
      <OutlookSignIn callbackURL="/reservaties" />
    </section>
  );
}

function Desk() {
  const [home, setHome] = useState<ReservationDesk | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  function load() {
    getReservations().then(setHome).catch((caught) => setError(errorText(caught)));
  }
  useEffect(() => { load(); }, []);
  if (!home) return <div className="mx-auto max-w-xl px-4 py-6"><div className="h-64 animate-pulse rounded-2xl bg-chip" /></div>;
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 px-3 py-4 sm:px-4">
      <header>
        <p className="text-sm font-medium text-ihh-blue">Reservaties</p>
        <HeadingMark icon={Monitor}>Aanvragen</HeadingMark>
        <p className="mt-1 text-sm text-muted">Kies eerst voor wie het is. Daarna reserveer je iets, of je meldt een probleem.</p>
      </header>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {note ? <p className="rounded-xl bg-ok-soft px-3 py-2 text-sm text-ok">{note}</p> : null}
      <Ask home={home} onDone={(message) => { setNote(message); setError(null); load(); }} onError={(value) => { setNote(null); setError(value); }} />
    </div>
  );
}

function pick(items: ReservationDesk["items"], pattern: RegExp) {
  return items.filter((item) => pattern.test(`${item.id} ${item.name}`));
}

type Who = "ict" | "werkman" | "secretariaat";
type Want = "reserve" | "problem";

function overlaps(booked: string, wanted: string): boolean {
  return booked === "hele dag" || wanted === "hele dag" || booked === wanted;
}

function takenFor(home: ReservationDesk, itemId: string, date: string, slot: string) {
  return home.bookings.filter((item) => item.itemId === itemId && item.date === date && overlaps(item.slot, slot));
}

function weekday(iso: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return 0;
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const value = date.getUTCDay();
  return value === 0 ? 7 : value;
}

function inHalf(period: number, slot: string): boolean {
  if (slot === "hele dag") return true;
  if (slot === "voormiddag") return period >= 1 && period <= 4;
  return period >= 5;
}

function lessonsFor(home: ReservationDesk, itemId: string, date: string, slot: string) {
  const day = weekday(date);
  if (day < 1 || day > 5) return [];
  return home.lessons.filter((item) => item.itemId === itemId && item.day === day && inHalf(item.period, slot));
}

function nice(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

const slotLabel: Record<string, string> = { voormiddag: "Voormiddag", namiddag: "Namiddag", "hele dag": "Hele dag" };

function Ask({ home, onDone, onError }: { home: ReservationDesk; onDone: (message: string) => void; onError: (value: string) => void }) {
  const rooms = home.items.filter((item) => item.kind === "lokaal");
  const ipads = pick(home.items, /ipad/i);
  const macs = pick(home.items, /mac/i);
  const [who, setWho] = useState<Who>("ict");
  const [want, setWant] = useState<Want>(home.canBook ? "reserve" : "problem");
  const [soort, setSoort] = useState<"lokaal" | "ipad" | "mac">("lokaal");
  const [roomId, setRoomId] = useState(rooms[0]?.id ?? "");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [slot, setSlot] = useState("voormiddag");
  const [comment, setComment] = useState("");
  const [place, setPlace] = useState(rooms[0]?.name ?? "");
  const [device, setDevice] = useState("iPad");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  const reserveOk = who === "ict" && home.canBook;
  const action: Want = who === "ict" ? (reserveOk ? want : "problem") : "problem";
  const itemId = soort === "lokaal" ? roomId : soort === "ipad" ? ipads[0]?.id ?? "" : macs[0]?.id ?? "";
  const chosen = home.items.find((item) => item.id === itemId);
  const clashes = action === "reserve" && itemId ? takenFor(home, itemId, date, slot) : [];
  const free = action === "reserve" && itemId ? clashes.length === 0 : false;

  function chooseWho(next: Who) {
    setWho(next);
    if (next !== "ict") setWant("problem");
    if (next === "werkman") setPlace((current) => current || rooms[0]?.name || "");
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <label className="flex flex-col gap-1 text-sm font-medium">Voor wie?
        <select value={who} onChange={(event) => chooseWho(event.target.value as Who)} className="h-12 rounded-xl border border-line bg-surface px-3 font-normal">
          <option value="ict">ICT</option>
          <option value="werkman">Werkman</option>
          <option value="secretariaat">Secretariaat</option>
        </select>
      </label>

      {who === "ict" ? (
        <label className="mt-3 flex flex-col gap-1 text-sm font-medium">Wat wil je doen?
          <select value={action} onChange={(event) => setWant(event.target.value as Want)} className="h-12 rounded-xl border border-line bg-surface px-3 font-normal">
            {home.canBook ? <option value="reserve">Reserveren</option> : null}
            <option value="problem">Probleem melden</option>
          </select>
        </label>
      ) : (
        <p className="mt-3 text-sm text-muted">{who === "werkman" ? "Je meldt wat er stuk is, en in welk lokaal." : "Je stuurt een aanvraag naar het secretariaat."}</p>
      )}

      {action === "reserve" ? (
        <form className="mt-4 flex flex-col gap-3" onSubmit={(event) => {
          event.preventDefault();
          if (!itemId) {
            onError(soort === "lokaal" ? "Kies een lokaal." : "Dat materiaal staat nog niet in de lijst.");
            return;
          }
          if (!free) {
            onError("Dat moment is niet vrij.");
            return;
          }
          setBusy(true);
          saveBooking({ data: { itemId, date, slot, note: comment } })
            .then(() => { setComment(""); onDone(`${chosen?.name ?? "Gereserveerd"} is vastgelegd op ${nice(date)}, ${slotLabel[slot] ?? slot}.`); })
            .catch((caught) => onError(errorText(caught)))
            .finally(() => setBusy(false));
        }}>
          <label className="flex flex-col gap-1 text-sm font-medium">Wat reserveer je?
            <select value={soort} onChange={(event) => setSoort(event.target.value as "lokaal" | "ipad" | "mac")} className="h-12 rounded-xl border border-line bg-surface px-3 font-normal">
              <option value="lokaal">Een lokaal</option>
              <option value="ipad">iPads</option>
              <option value="mac">MacBooks</option>
            </select>
          </label>
          {soort === "lokaal" ? (
            <label className="flex flex-col gap-1 text-sm font-medium">Welk lokaal?
              <select value={roomId} onChange={(event) => setRoomId(event.target.value)} required className="h-12 rounded-xl border border-line bg-surface px-3 font-normal">
                {rooms.length === 0 ? <option value="">Nog geen lokalen</option> : null}
                {rooms.map((item) => <option key={item.id} value={item.id}>{item.name}{item.detail ? ` · ${item.detail}` : ""}</option>)}
              </select>
            </label>
          ) : (
            <p className="text-sm text-muted">{chosen ? `${chosen.name}${chosen.detail ? ` · ${chosen.detail}` : ""}` : soort === "ipad" ? "De iPad-kar staat nog niet in de lijst." : "De MacBooks staan nog niet in de lijst."}</p>
          )}
          <Input label="Datum" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
          <label className="flex flex-col gap-1 text-sm font-medium">Wanneer
            <select value={slot} onChange={(event) => setSlot(event.target.value)} className="h-12 rounded-xl border border-line bg-surface px-3 font-normal">
              <option value="voormiddag">Voormiddag</option>
              <option value="namiddag">Namiddag</option>
              <option value="hele dag">Hele dag</option>
            </select>
          </label>
          {itemId ? <Availability home={home} itemId={itemId} date={date} slot={slot} /> : null}
          <Input label="Opmerking (niet verplicht)" value={comment} onChange={(event) => setComment(event.target.value)} />
          <Button type="submit" loading={busy} disabled={!itemId || !free}>{busy ? "Bezig…" : free ? "Reserveren" : "Niet vrij"}</Button>
        </form>
      ) : (
        <form className="mt-4 flex flex-col gap-3" onSubmit={(event) => {
          event.preventDefault();
          setBusy(true);
          const data = who === "ict"
            ? { desk: "ict" as const, device, place, problem }
            : who === "werkman"
              ? { desk: "werkman" as const, place, problem }
              : { desk: "secretariaat" as const, problem };
          saveTicket({ data })
            .then(() => { setProblem(""); onDone(who === "secretariaat" ? "Aanvraag verstuurd." : "Melding verstuurd."); })
            .catch((caught) => onError(errorText(caught)))
            .finally(() => setBusy(false));
        }}>
          {who === "ict" ? (
            <label className="flex flex-col gap-1 text-sm font-medium">Toestel
              <select value={device} onChange={(event) => setDevice(event.target.value)} className="h-12 rounded-xl border border-line bg-surface px-3 font-normal">
                <option>iPad</option>
                <option>MacBook</option>
                <option>Laptop</option>
                <option>Beamer</option>
                <option>Ander</option>
              </select>
            </label>
          ) : null}
          {who === "secretariaat" ? null : rooms.length > 0 ? (
            <label className="flex flex-col gap-1 text-sm font-medium">Lokaal
              <select value={place} onChange={(event) => setPlace(event.target.value)} required={who === "werkman"} className="h-12 rounded-xl border border-line bg-surface px-3 font-normal">
                {who === "ict" ? <option value="">Niet in een lokaal</option> : null}
                {rooms.map((item) => <option key={item.id} value={item.name}>{item.name}{item.detail ? ` · ${item.detail}` : ""}</option>)}
              </select>
            </label>
          ) : (
            <Input label="Lokaal" value={place} onChange={(event) => setPlace(event.target.value)} required={who === "werkman"} />
          )}
          <label className="flex flex-col gap-1 text-sm font-medium">{who === "secretariaat" ? "Wat vraag je?" : "Wat is er mis?"}
            <textarea value={problem} onChange={(event) => setProblem(event.target.value)} required className="min-h-28 rounded-xl border border-line bg-surface px-3 py-2 font-normal" />
          </label>
          <Button type="submit" loading={busy}>{busy ? "Bezig…" : who === "secretariaat" ? "Aanvraag sturen" : "Probleem melden"}</Button>
        </form>
      )}

      {who === "ict" ? <BookingList home={home} onDone={() => onDone("Reservatie geschrapt.")} onError={onError} /> : null}
      <TicketList home={home} desk={who} onDone={() => onDone("Status bijgewerkt.")} onError={onError} />
    </section>
  );
}

function Availability({ home, itemId, date, slot }: { home: ReservationDesk; itemId: string; date: string; slot: string }) {
  const moments = ["voormiddag", "namiddag", "hele dag"];
  const dayLessons = lessonsFor(home, itemId, date, "hele dag");
  return (
    <div className="rounded-xl bg-page p-3">
      <p className="text-sm font-semibold">Vrij op {nice(date)}?</p>
      <ul className="mt-2 flex flex-col gap-1">
        {moments.map((moment) => {
          const hits = takenFor(home, itemId, date, moment);
          const lessons = lessonsFor(home, itemId, date, moment);
          const on = moment === slot;
          return (
            <li key={moment} className={`flex items-start justify-between gap-3 rounded-lg px-2 py-1.5 text-sm ${on ? "bg-surface" : ""}`}>
              <span className={on ? "font-semibold" : ""}>{slotLabel[moment]}</span>
              {hits.length === 0 && lessons.length === 0 ? (
                <span className="font-medium text-ok">Vrij</span>
              ) : (
                <span className="text-right">
                  {hits.length > 0 ? <span className="block text-danger">{hits.map((item) => item.who).join(", ")}</span> : null}
                  {lessons.map((lesson) => (
                    <span key={`${lesson.period}-${lesson.className}`} className="block text-ihh-blue">
                      Uur {lesson.period} · {lesson.className} · {lesson.subject}{lesson.teacher ? ` · ${lesson.teacher}` : ""}
                    </span>
                  ))}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {dayLessons.length > 0 ? <p className="mt-2 text-xs text-muted">Dit is een gewone les uit het rooster, geen reservatie. Voormiddag is uur 1 tot 4, namiddag vanaf uur 5.</p> : null}
    </div>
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
              <span>{nice(item.date)} · {slotLabel[item.slot] ?? item.slot} · {item.itemName}<span className="block text-muted">{item.who}{item.note ? ` · ${item.note}` : ""}</span></span>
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

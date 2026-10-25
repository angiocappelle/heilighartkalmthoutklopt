import { useEffect, useState } from "react";
import { CalendarClock, Lock, Users } from "lucide-react";
import { askPause, bookContact, cancelContact, getContactDesk, withdrawPause, type ContactBooking, type ContactBlock, type ContactView } from "@/features/contacts/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

function slotsOf(start: string, end: string, step: number): string[] {
  const toMin = (value: string) => {
    const [hour, minute] = value.split(":").map(Number);
    return hour * 60 + minute;
  };
  const times: string[] = [];
  for (let cursor = toMin(start); cursor + step <= toMin(end); cursor += step) {
    const hour = Math.floor(cursor / 60);
    const minute = cursor % 60;
    times.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
  }
  return times;
}

type Pick = { eveningId: string; teacherId: string; studentId: string; at: string; childName: string; teacherName: string };

export function ContactBoard({ mode }: { mode: "parent" | "teacher" | "any" }) {
  const [view, setView] = useState<ContactView | null>(null);
  const [error, setError] = useState<string | null>(null);

  function load() {
    getContactDesk().then(setView).catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => { load(); }, []);

  if (!view) return <p className="text-sm text-muted">{error ?? "Laden…"}</p>;
  if (mode === "parent" && view.role !== "parent") return null;
  if (mode === "teacher" && view.role !== "teacher") return null;
  if (view.role === "teacher") return <TeacherSheet view={view} error={error} onChange={load} onError={setError} />;
  if (view.role === "parent") return <ParentSheet view={view} error={error} onChange={load} onError={setError} />;
  return null;
}

function ParentSheet({ view, error, onChange, onError }: { view: ContactView; error: string | null; onChange: () => void; onError: (value: string) => void }) {
  const [pick, setPick] = useState<Pick | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const open = view.evenings.filter((evening) => evening.open);
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <Users className="size-5 text-ihh-blue" aria-hidden />
        Afspraken maken
      </h2>
      <p className="text-sm text-muted">Je ziet de leerkrachten van je kind. Klik een vrij uur, vul je naam in en leg de afspraak vast. Een grijs uur is een pauze of al bezet. Ongeveer 24 uur op voorhand staat de afspraak in het belletje.</p>
      {view.preview ? <p className="rounded-xl bg-ihh-orange-soft px-3 py-2 text-sm">Dit is het scherm van de ouder. Een uur vastleggen kan niet, zodat er geen echte afspraak op het beheerdersaccount komt.</p> : null}
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      {open.length === 0 ? <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">De school heeft het oudercontact nog niet opengezet.</p> : null}
      {view.rows.length === 0 && open.length > 0 ? <p className="text-sm text-muted">Geen leerkracht gevonden voor de klas van je kind.</p> : null}
      {open.map((evening) => (
        <article key={evening.id} className="rounded-2xl border border-line bg-surface p-4">
          <h3 className="font-semibold">{evening.title}</h3>
          <p className="text-sm text-muted">{evening.occursOn} · {evening.startsAt}–{evening.endsAt}</p>
          {view.rows.filter((row) => row.eveningId === evening.id).map((row) => (
            <div key={`${row.childId}-${row.teacherId}`} className="mt-3">
              <p className="text-sm font-medium">{row.childName} · {row.teacherName}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {row.times.map((time) => {
                  const picked = pick?.eveningId === row.eveningId && pick.teacherId === row.teacherId && pick.studentId === row.childId && pick.at === time.at;
                  return (
                    <button
                      key={time.at}
                      type="button"
                      disabled={time.state !== "free" || view.preview}
                      aria-pressed={picked}
                      onClick={() => {
                        setPick({ eveningId: row.eveningId, teacherId: row.teacherId, studentId: row.childId, at: time.at, childName: row.childName, teacherName: row.teacherName });
                        onError("");
                      }}
                      className={`h-8 rounded-full px-3 text-xs font-medium ${picked ? "bg-ihh-orange text-ink" : time.state === "mine" ? "bg-ihh-blue text-white" : time.state === "free" ? "border border-line bg-surface hover:bg-ihh-blue-soft" : "bg-chip text-muted line-through"}`}
                    >
                      {time.at}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {pick && pick.eveningId === evening.id && !view.preview ? (
            <form className="mt-3 grid gap-2 rounded-xl bg-page p-3 sm:grid-cols-[1fr_auto]" onSubmit={(event) => {
              event.preventDefault();
              setBusy(true);
              bookContact({ data: { eveningId: pick.eveningId, teacherId: pick.teacherId, studentId: pick.studentId, startsAt: pick.at, parentName: name } })
                .then(() => { setPick(null); onChange(); })
                .catch((caught) => onError(errorText(caught)))
                .finally(() => setBusy(false));
            }}>
              <p className="text-sm font-medium sm:col-span-2">{pick.at} · {pick.childName} bij {pick.teacherName}</p>
              <Input label="Jouw naam" value={name} onChange={(event) => setName(event.target.value)} required />
              <div className="flex items-end gap-2">
                <Button type="submit" loading={busy}>Afspraak vastleggen</Button>
                <Button type="button" variant="ghost" onClick={() => setPick(null)}>Annuleren</Button>
              </div>
            </form>
          ) : null}
          <ul className="mt-3 flex flex-col gap-1">
            {view.bookings.filter((item) => item.eveningId === evening.id).map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>{item.time} · {item.parentName || item.parents || "Jij"} · {item.child} bij {item.teacher}</span>
                {item.canCancel ? <button type="button" className="text-xs font-medium text-ihh-blue" onClick={() => cancelContact({ data: item.id }).then(onChange).catch((caught) => onError(errorText(caught)))}>Schrappen</button> : null}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}

function TeacherSheet({ view, error, onChange, onError }: { view: ContactView; error: string | null; onChange: () => void; onError: (value: string) => void }) {
  const [startsAt, setStartsAt] = useState("18:00");
  const [endsAt, setEndsAt] = useState("18:30");
  const [eveningId, setEveningId] = useState(view.evenings[0]?.id ?? "");
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <CalendarClock className="size-5 text-ihh-blue" aria-hidden />
        Mijn oudercontact
      </h2>
      <p className="text-sm text-muted">Je ziet wie er geboekt heeft: uur, ouder en leerling. Een pauze vraag je aan. De administratie plant die in.</p>
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      {view.evenings.length === 0 ? <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">Je staat nog op geen oudercontact.</p> : view.evenings.map((evening) => (
        <article key={evening.id} className="rounded-2xl border border-line bg-surface p-4">
          <h3 className="font-semibold">{evening.title}</h3>
          <p className="text-sm text-muted">{evening.occursOn} · {evening.startsAt}–{evening.endsAt}{evening.open ? " · open voor ouders" : " · nog niet open voor ouders"}</p>
          <SlotCalendar
            evening={evening}
            bookings={view.bookings.filter((item) => item.eveningId === evening.id)}
            blocks={view.blocks.filter((item) => item.eveningId === evening.id)}
          />
          {view.pauses.filter((item) => item.eveningId === evening.id).length > 0 ? (
            <ul className="mt-3 flex flex-col gap-1">
              {view.pauses.filter((item) => item.eveningId === evening.id).map((pause) => (
                <li key={pause.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted">
                    {pause.status === "planned" ? "Pauze ingepland" : pause.status === "declined" ? "Niet ingepland" : "Pauze gevraagd"} van {pause.startsAt} tot {pause.endsAt}
                  </span>
                  {pause.status === "open" ? <button type="button" className="text-xs font-medium text-ihh-blue" onClick={() => withdrawPause({ data: pause.id }).then(onChange).catch((caught) => onError(errorText(caught)))}>Intrekken</button> : null}
                </li>
              ))}
            </ul>
          ) : null}
        </article>
      ))}
      {view.evenings.length > 0 ? (
        <form className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-[1fr_auto_auto_auto]" onSubmit={(event) => {
          event.preventDefault();
          askPause({ data: { eveningId, startsAt, endsAt } }).then(onChange).catch((caught) => onError(errorText(caught)));
        }}>
          <h3 className="font-semibold sm:col-span-4">Pauze vragen</h3>
          <p className="text-sm text-muted sm:col-span-4">Zelf een uur dichtdoen kan niet. De administratie plant de pauze, bijvoorbeeld een half uur.</p>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Avond
            <select value={eveningId} onChange={(event) => setEveningId(event.target.value)} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal">
              {view.evenings.map((evening) => <option key={evening.id} value={evening.id}>{evening.title} · {evening.occursOn}</option>)}
            </select>
          </label>
          <Input label="Van" type="time" value={startsAt} onChange={(event) => setStartsAt(event.target.value)} required />
          <Input label="Tot" type="time" value={endsAt} onChange={(event) => setEndsAt(event.target.value)} required />
          <div className="flex items-end"><Button type="submit" variant="outline">Vragen</Button></div>
        </form>
      ) : null}
    </section>
  );
}

function SlotCalendar({ evening, bookings, blocks }: { evening: ContactView["evenings"][number]; bookings: ContactBooking[]; blocks: ContactBlock[] }) {
  const times = slotsOf(evening.startsAt, evening.endsAt, evening.minutes || 15);
  const booked = bookings.length;
  return (
    <div className="mt-3">
      <p className="text-sm text-muted">{booked === 0 ? "Nog niemand heeft geboekt." : `${booked} afspra${booked === 1 ? "ak" : "ken"}`}</p>
      <ol className="mt-2 grid gap-1 sm:grid-cols-2">
        {times.map((at) => {
          const booking = bookings.find((item) => item.time === at);
          const paused = blocks.some((block) => block.startsAt <= at && block.endsAt > at);
          return (
            <li key={at} className={`flex min-h-10 items-center gap-3 rounded-xl px-3 py-1.5 text-sm ${booking ? "bg-ihh-blue-soft" : paused ? "bg-chip text-muted" : "text-muted"}`}>
              <span className="w-12 shrink-0 font-medium text-ink">{at}</span>
              {booking ? <span className="min-w-0">{booking.parentName || booking.parents || "Ouder"} · {booking.child}</span> : paused ? <span className="inline-flex items-center gap-1"><Lock className="size-3.5" aria-hidden /> Pauze</span> : <span>Vrij</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

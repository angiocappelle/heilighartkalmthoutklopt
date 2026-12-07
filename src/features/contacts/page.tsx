import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CalendarClock, Lock } from "lucide-react";
import { PlatformShell } from "@/features/platform/shell";
import { ContactBoard } from "@/features/contacts/board";
import { cancelContact, closeBlock, declinePause, getContactDesk, mailEvening, openBlock, planPause, removeEvening, saveEvening, setEveningOpen, setEveningRemind, type ContactBooking, type ContactView } from "@/features/contacts/api";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SignInGate } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function ContactPage() {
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
      <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
        <CalendarClock className="size-6 text-ihh-blue" aria-hidden />
        Oudercontact
      </h1>
      <p className="text-sm text-muted">Meld je aan. Ouders kiezen hun uur in hun profiel. Leerlingen zien hier geen afspraken.</p>
      <OutlookSignIn callbackURL="/oudercontact" />
    </section>
  );
}

function StudentAway() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate({ to: "/" });
  }, [navigate]);
  return null;
}

function Desk() {
  const [view, setView] = useState<ContactView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [title, setTitle] = useState("Oudercontact");
  const [occursOn, setOccursOn] = useState("");
  const [startsAt, setStartsAt] = useState("17:00");
  const [endsAt, setEndsAt] = useState("20:00");
  const [minutes, setMinutes] = useState(15);
  const [busy, setBusy] = useState(false);
  const [blockTeacher, setBlockTeacher] = useState("");
  const [blockFrom, setBlockFrom] = useState("18:00");
  const [blockTo, setBlockTo] = useState("19:00");
  const [dropId, setDropId] = useState<string | null>(null);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(new Date());

  function load() {
    getContactDesk().then((next) => {
      setView(next);
      setBlockTeacher((current) => current || next.teachers[0]?.id || "");
    }).catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => { load(); }, []);

  if (!view) return <p className="px-4 py-8 text-sm text-muted">{error ?? "Laden…"}</p>;
  if (view.role === "student") return <StudentAway />;
  if (view.role !== "admin") {
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6">
        {view.role === "member" ? <p className="text-sm text-muted">Oudercontact is voor ouders die aan een leerling gekoppeld zijn.</p> : <ContactBoard mode="any" />}
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <CalendarClock className="size-6 text-ihh-blue" aria-hidden />
          Oudercontact
        </h1>
        <p className="mt-1 text-sm text-muted">Zet eerst de dag en de uren klaar. De avond blijft dicht tot je pauzes hebt ingepland en ze openzet voor ouders.</p>
      </header>
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      {note ? <p className="rounded-2xl bg-ihh-blue-soft px-4 py-3 text-sm">{note}</p> : null}
      <form className="grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2" onSubmit={(event) => {
        event.preventDefault();
        setBusy(true);
        setNote(null);
        saveEvening({ data: { title, occursOn, startsAt, endsAt, minutes } })
          .then((result) => {
            setNote(result.fromRoster
              ? `${result.teachers} leerkrachten staan klaar, alleen wie lesgeeft aan een klas. Ouders zien de avond nog niet. Plan pauzes en zet ze daarna open.`
              : `${result.teachers} leerkrachten staan klaar. Er is nog geen rooster, daarom iedereen. Ouders zien de avond nog niet.`);
            load();
          })
          .catch((caught) => setError(errorText(caught)))
          .finally(() => setBusy(false));
      }}>
        <h2 className="font-semibold sm:col-span-2">Avond klaarzetten</h2>
        <Input label="Naam" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <Input label="Datum" type="date" value={occursOn} onChange={(event) => setOccursOn(event.target.value)} required />
        <Input label="Van" type="time" value={startsAt} onChange={(event) => setStartsAt(event.target.value)} required />
        <Input label="Tot" type="time" value={endsAt} onChange={(event) => setEndsAt(event.target.value)} required />
        <label className="flex flex-col gap-1.5 text-sm font-medium">Duur
          <select value={minutes} onChange={(event) => setMinutes(Number(event.target.value))} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal">
            <option value={10}>10 minuten</option>
            <option value={15}>15 minuten</option>
          </select>
        </label>
        <div className="flex items-end"><Button type="submit" loading={busy}>Klaarzetten</Button></div>
      </form>
      {view.evenings.length === 0 ? <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">Nog geen oudercontact.</p> : view.evenings.map((evening) => (
        <section key={evening.id} className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">{evening.title}</h2>
            <p className="text-sm text-muted">{evening.occursOn} · {evening.startsAt}–{evening.endsAt} · {evening.minutes} min {evening.open ? "" : "· gesloten"}</p>
          </div>
          <button type="button" className="mt-2 text-sm font-medium text-ihh-blue" onClick={() => setEveningOpen({ data: { id: evening.id, open: !evening.open } }).then((result) => { setNote(result.note); load(); }).catch((caught) => setError(errorText(caught)))}>
            {evening.open ? "Sluiten voor nieuwe afspraken" : "Openzetten voor ouders"}
          </button>
          {evening.occursOn < today ? (
            dropId === evening.id ? (
              <p className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                <span>De afspraken van deze avond verdwijnen mee.</span>
                <button type="button" className="font-medium text-ihh-orange" onClick={() => removeEvening({ data: evening.id }).then(() => { setDropId(null); setNote("De avond is gewist."); load(); }).catch((caught) => setError(errorText(caught)))}>Ja, wissen</button>
                <button type="button" className="font-medium text-muted" onClick={() => setDropId(null)}>Nee</button>
              </p>
            ) : (
              <button type="button" className="mt-2 block text-sm font-medium text-ihh-orange" onClick={() => setDropId(evening.id)}>Wis deze voorbije avond</button>
            )
          ) : null}
          {evening.open && evening.occursOn >= today ? (
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <button type="button" className="font-medium text-ihh-blue" onClick={() => mailEvening({ data: { id: evening.id, kind: "open" } }).then((result) => setNote(result.note)).catch((caught) => setError(errorText(caught)))}>Mail naar ouders</button>
              <button type="button" className="font-medium text-ihh-blue" onClick={() => mailEvening({ data: { id: evening.id, kind: "remind" } }).then((result) => setNote(result.note)).catch((caught) => setError(errorText(caught)))}>Herinner wie nog niet boekte</button>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={evening.remind} onChange={() => setEveningRemind({ data: { id: evening.id, remind: !evening.remind } }).then(load).catch((caught) => setError(errorText(caught)))} />
                Automatisch herinneren, de dag voordien
              </label>
            </div>
          ) : null}
          <ArrivalLists
            bookings={view.bookings.filter((item) => item.eveningId === evening.id)}
            waiting={view.waiting.filter((item) => item.eveningId === evening.id)}
          />
          {view.pauses.filter((pause) => pause.eveningId === evening.id && pause.status === "open").length > 0 ? (
            <ul className="mt-3 flex flex-col gap-2">
              {view.pauses.filter((pause) => pause.eveningId === evening.id && pause.status === "open").map((pause) => (
                <li key={pause.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2 text-sm">
                  <span>{pause.teacher} vraagt een pauze van {pause.startsAt} tot {pause.endsAt}</span>
                  <span className="flex gap-3">
                    <button type="button" className="font-medium text-ihh-blue" onClick={() => planPause({ data: pause.id }).then(load).catch((caught) => setError(errorText(caught)))}>Inplannen</button>
                    <button type="button" className="font-medium text-muted" onClick={() => declinePause({ data: pause.id }).then(load).catch((caught) => setError(errorText(caught)))}>Niet inplannen</button>
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          <form className="mt-3 grid gap-2 rounded-xl bg-page p-3 sm:grid-cols-[1fr_auto_auto_auto]" onSubmit={(event) => {
              event.preventDefault();
              const staff = view.teachers.filter((teacher) => evening.teacherIds.includes(teacher.id));
              const teacherId = staff.some((teacher) => teacher.id === blockTeacher) ? blockTeacher : staff[0]?.id ?? "";
              closeBlock({ data: { eveningId: evening.id, teacherId, startsAt: blockFrom, endsAt: blockTo } }).then(load).catch((caught) => setError(errorText(caught)));
            }}>
              <p className="flex items-center gap-1 text-sm font-medium sm:col-span-4"><Lock className="size-4 text-ihh-blue" aria-hidden /> Zelf een pauze inplannen</p>
              <p className="text-sm text-muted sm:col-span-4">Bijvoorbeeld een half uur. Bestaande afspraken blijven staan.</p>
              <select value={view.teachers.filter((teacher) => evening.teacherIds.includes(teacher.id)).some((teacher) => teacher.id === blockTeacher) ? blockTeacher : (view.teachers.find((teacher) => evening.teacherIds.includes(teacher.id))?.id ?? "")} onChange={(event) => setBlockTeacher(event.target.value)} className="h-11 rounded-xl border border-line bg-surface px-2 text-sm">
                {view.teachers.filter((teacher) => evening.teacherIds.includes(teacher.id)).map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}
              </select>
              <Input label="Van" type="time" value={blockFrom} onChange={(event) => setBlockFrom(event.target.value)} required />
              <Input label="Tot" type="time" value={blockTo} onChange={(event) => setBlockTo(event.target.value)} required />
              <div className="flex items-end"><Button type="submit" variant="outline">Inplannen</Button></div>
            </form>
          {view.blocks.filter((block) => block.eveningId === evening.id).length > 0 ? (
            <ul className="mt-2 flex flex-col gap-1">
              {view.blocks.filter((block) => block.eveningId === evening.id).map((block) => (
                <li key={block.id} className="flex items-center justify-between gap-2 text-sm">
                  <span>{block.teacher}: pauze van {block.startsAt} tot {block.endsAt}</span>
                  <button type="button" className="text-xs font-medium text-ihh-blue" onClick={() => openBlock({ data: block.id }).then(load).catch((caught) => setError(errorText(caught)))}>Weer open</button>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="py-2 pr-3 font-medium">Uur</th>
                  <th className="py-2 pr-3 font-medium">Klas</th>
                  <th className="py-2 pr-3 font-medium">Leerling</th>
                  <th className="py-2 pr-3 font-medium">Ouder</th>
                  <th className="py-2 font-medium">Leerkracht</th>
                </tr>
              </thead>
              <tbody>
                {view.bookings.filter((item) => item.eveningId === evening.id).length === 0 ? (
                  <tr><td colSpan={5} className="py-2 text-muted">Nog geen afspraken.</td></tr>
                ) : view.bookings.filter((item) => item.eveningId === evening.id).map((item) => (
                  <tr key={item.id} className="border-b border-line/70">
                    <td className="py-2 pr-3">{item.time}</td>
                    <td className="py-2 pr-3">{item.className || "—"}</td>
                    <td className="py-2 pr-3">{item.child}</td>
                    <td className="py-2 pr-3">{item.parentName || item.parents || "—"}</td>
                    <td className="py-2">
                      {item.teacher}
                      {item.canCancel ? <button type="button" className="ml-2 text-xs font-medium text-ihh-blue" onClick={() => cancelContact({ data: item.id }).then(load).catch((caught) => setError(errorText(caught)))}>Schrappen</button> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}

function ArrivalLists({ bookings, waiting }: { bookings: ContactBooking[]; waiting: { className: string; count: number }[] }) {
  const teachers = group(bookings, (item) => item.teacher);
  const classes = group(bookings, (item) => item.className || "Zonder klas");
  const still = waiting.filter((item) => item.count > 0);
  return (
    <div className="mt-4 grid gap-3 lg:grid-cols-2">
      <section className="rounded-xl bg-page p-3">
        <h3 className="text-sm font-semibold">Per leerkracht</h3>
        {teachers.length === 0 ? <p className="mt-2 text-sm text-muted">Nog niemand ingepland.</p> : teachers.map(([name, items]) => (
          <div key={name} className="mt-2">
            <p className="text-sm font-semibold">{name}</p>
            <ul className="mt-1 flex flex-col gap-1">
              {items.map((item) => (
                <li key={item.id} className="text-sm text-muted">{item.time} · {item.className || "—"} · {item.child} · {item.parentName || item.parents || "—"}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <section className="rounded-xl bg-page p-3">
        <h3 className="text-sm font-semibold">Per klas</h3>
        {classes.length === 0 ? <p className="mt-2 text-sm text-muted">Nog niemand ingepland.</p> : classes.map(([name, items]) => (
          <div key={name} className="mt-2">
            <p className="text-sm font-semibold">{name}</p>
            <ul className="mt-1 flex flex-col gap-1">
              {items.map((item) => (
                <li key={item.id} className="text-sm text-muted">{item.time} · {item.teacher} · {item.child}</li>
              ))}
            </ul>
          </div>
        ))}
        {still.length > 0 ? <p className="mt-3 text-sm text-muted">Nog zonder afspraak: {still.map((item) => `${item.className} ${item.count}`).join(", ")}</p> : null}
      </section>
    </div>
  );
}

function group(items: ContactBooking[], key: (item: ContactBooking) => string): [string, ContactBooking[]][] {
  const map = new Map<string, ContactBooking[]>();
  for (const item of items) {
    const name = key(item);
    const list = map.get(name) ?? [];
    list.push(item);
    map.set(name, list);
  }
  return [...map.entries()].sort(([left], [right]) => left.localeCompare(right, "nl"));
}

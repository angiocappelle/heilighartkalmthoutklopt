import { useEffect, useState } from "react";
import { getTimetable } from "@/features/planner/api";
import { bells, pauseBefore } from "@/features/planner/bells";
import type { TimetableBoard, TimetableLesson } from "@/features/planner/types";

const days = ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag"];

const subjectNames: Record<string, string> = {
  AAR: "Aardrijkskunde",
  ART: "Artistieke opvoeding",
  DIFF: "Differentiatie",
  ENG: "Engels",
  FRA: "Frans",
  GES: "Geschiedenis",
  GODS: "Katholieke godsdienst",
  L2L: "Leren leren",
  LO: "Lichamelijke opvoeding",
  M: "Mens en samenleving",
  NAT: "Natuurwetenschappen",
  NED: "Nederlands",
  TECH: "Techniek",
  WISK: "Wiskunde",
};

function fullSubject(label: string): string {
  const key = label.trim().toUpperCase().split(/\s+/)[0] ?? "";
  return subjectNames[key] ?? "";
}

export function RosterBoard({
  mode,
  classId,
}: {
  mode: "klas" | "lokaal";
  classId: string;
}) {
  const [room, setRoom] = useState("");
  const [board, setBoard] = useState<TimetableBoard | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    getTimetable({ data: { mode, classId, room } })
      .then((next) => {
        if (!live) return;
        setBoard(next);
        setError("");
        if (mode === "lokaal" && next.room && next.room !== room) setRoom(next.room);
      })
      .catch((caught) => {
        if (live) setError(caught instanceof Error ? caught.message : "Het rooster lukte niet.");
      });
    return () => {
      live = false;
    };
  }, [mode, classId, room]);

  const lessons = board?.lessons ?? [];
  const periods = [...new Set(lessons.map((item) => item.period))].sort((a, b) => a - b);
  const shown = periods.length > 0 ? periods : [1, 2, 3, 4, 5, 6, 7];
  const subjects = [...new Set(lessons.map((item) => item.subject))].sort((a, b) => a.localeCompare(b, "nl"));
  const teachers = new Map<string, string>();
  for (const lesson of lessons) {
    if (lesson.teacher && !teachers.has(lesson.teacher)) teachers.set(lesson.teacher, lesson.teacherName);
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-ihh-blue uppercase">
            {mode === "lokaal" ? "Lokaalrooster" : "Klasrooster"}
          </p>
          <h2 className="text-xl font-semibold">{board?.title ?? "Rooster"}</h2>
        </div>
        {mode === "lokaal" ? (
          <label className="text-sm font-medium">Lokaal
            <select
              aria-label="Lokaal"
              value={board?.room ?? room}
              onChange={(event) => setRoom(event.target.value)}
              className="mt-1 block h-10 min-w-40 rounded-xl border border-line bg-surface px-3 font-normal"
            >
              {(board?.rooms ?? []).map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        ) : null}
      </div>
      {error ? <p className="text-sm text-ihh-orange">{error}</p> : null}
      {!board ? <div className="h-64 animate-pulse rounded-2xl bg-chip" /> : lessons.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface px-4 py-6 text-sm text-muted">
          {mode === "lokaal"
            ? "Geen lokaalrooster. Dat komt mee zodra het Untis-bestand een lokaal bij de les zet."
            : classId
              ? "Geen klasrooster. Een beheerder laadt het Untis-bestand onderaan de agenda."
              : "Kies bovenaan een klas. Het rooster volgt die klas."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-card">
          <table className="w-full min-w-[44rem] border-collapse text-sm">
            <thead>
              <tr>
                <th className="w-24 border-b border-line bg-page px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-muted uppercase">Uur</th>
                {days.map((day) => (
                  <th key={day} className="border-b border-l border-line px-2 py-3 text-center text-[11px] font-semibold tracking-wide text-muted uppercase">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.flatMap((period) => {
                const clock = bells[period];
                const row = (
                  <tr key={period}>
                    <td className="border-t border-line px-3 py-2 align-top">
                      <span className="block font-semibold">{period}</span>
                      {clock ? <span className="block text-[11px] leading-tight text-muted">{clock.start}–{clock.end}</span> : null}
                    </td>
                    {[1, 2, 3, 4, 5].map((day) => (
                      <td key={day} className="border-t border-l border-line p-1 align-top">
                        <div className="flex flex-col gap-1">
                          {lessons.filter((item) => item.day === day && item.period === period).map((item) => (
                            <Lesson key={`${item.className}-${item.subject}-${item.room}`} lesson={item} mode={mode} />
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                );
                const pause = pauseBefore[period];
                if (!pause) return [row];
                return [
                  <tr key={`p-${period}`}>
                    <td colSpan={6} className="border-t border-line bg-page px-3 py-1.5 text-[11px] font-semibold tracking-wide text-muted uppercase">{pause}</td>
                  </tr>,
                  row,
                ];
              })}
            </tbody>
          </table>
        </div>
      )}
      {subjects.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-2xl border border-line bg-surface p-3">
            <h3 className="text-sm font-semibold">Vakken</h3>
            <ul className="mt-2 flex flex-col gap-1 text-sm">
              {subjects.map((subject) => {
                const name = fullSubject(subject);
                return (
                  <li key={subject} className="flex justify-between gap-3">
                    <span className="font-semibold">{subject}</span>
                    {name && name.toLowerCase() !== subject.toLowerCase() ? <span className="text-muted">{name}</span> : null}
                  </li>
                );
              })}
            </ul>
          </article>
          <article className="rounded-2xl border border-line bg-surface p-3">
            <h3 className="text-sm font-semibold">Leerkrachten</h3>
            <ul className="mt-2 flex flex-col gap-1 text-sm">
              {[...teachers.entries()].map(([code, name]) => (
                <li key={code} className="flex justify-between gap-3">
                  <span className="font-semibold">{code}</span>
                  {name ? <span className="text-muted">{name}</span> : null}
                </li>
              ))}
            </ul>
          </article>
        </div>
      ) : null}
    </section>
  );
}

function Lesson({ lesson, mode }: { lesson: TimetableLesson; mode: "klas" | "lokaal" }) {
  const extra = mode === "lokaal"
    ? [lesson.className, lesson.teacher].filter(Boolean).join(" · ")
    : [lesson.teacher, lesson.room].filter(Boolean).join(" · ");
  return (
    <div className="rounded-lg bg-ihh-blue-soft px-2 py-1.5">
      <p className="font-semibold leading-tight">{lesson.subject}</p>
      {extra ? <p className="text-[11px] leading-tight text-muted">{extra}</p> : null}
    </div>
  );
}

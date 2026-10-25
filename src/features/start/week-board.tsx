import { CalendarRange } from "lucide-react";
import type { DutyColumn, WeekCell } from "@/features/start/types";
import { EditButton } from "@/features/start/editor";

function lines(value: string) {
  return value.split("\n").filter((line) => line.length > 0);
}

export function cellMatchesDay(dayLabel: string, iso: string): boolean {
  const found = dayLabel.match(/(\d{1,2})\/(\d{1,2})/);
  const parts = iso.split("-");
  if (!found || parts.length !== 3) return false;
  return Number(found[1]) === Number(parts[2]) && Number(found[2]) === Number(parts[1]);
}

export function WeekBoard({
  duties,
  weeks,
  selectedIso,
  onEditDuty,
  onEditCell,
  onEditBoard,
}: {
  duties: DutyColumn[];
  weeks: WeekCell[];
  selectedIso: string;
  onEditDuty?: (duty: DutyColumn) => void;
  onEditCell?: (cell: WeekCell) => void;
  onEditBoard?: () => void;
}) {
  const left = weeks.filter((cell) => cell.weekIndex === 0);
  const right = weeks.filter((cell) => cell.weekIndex === 1);
  const rows = Math.max(left.length, right.length);

  return (
    <section id="weekkalender" className="scroll-mt-20">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-ihh-blue">
          <CalendarRange className="size-5" aria-hidden />
          Weekkalender
        </h2>
        {onEditBoard ? (
          <button type="button" onClick={onEditBoard} className="inline-flex h-10 items-center gap-2 rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-white hover:bg-ihh-blue-hover">
            Kalender aanpassen
          </button>
        ) : null}
      </div>
      <div className="mt-3 flex flex-col gap-4 lg:hidden">
        <PhoneWeek title={duties[0]?.heading || "Deze week"} note={duties[1]} cells={left} selectedIso={selectedIso} onEdit={onEditCell} />
        <PhoneWeek title={duties[2]?.heading || "Volgende week"} note={duties[3]} cells={right} selectedIso={selectedIso} onEdit={onEditCell} />
      </div>
      <div className="mt-3 hidden overflow-hidden rounded-2xl border border-line bg-surface shadow-soft lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <caption className="px-3 py-3 text-center text-sm font-semibold tracking-wide text-ink">
              WEEKKALENDER
            </caption>
            <thead>
              <tr className="bg-ihh-blue-soft">
                {duties.map((duty) => (
                  <th key={duty.position} scope="col" className="border border-line px-3 py-2 align-top font-semibold">
                    <span className="flex items-start justify-between gap-2">
                      <span>{duty.heading}</span>
                      {onEditDuty ? <EditButton label="Kolom aanpassen" onClick={() => onEditDuty(duty)} /> : null}
                    </span>
                    {lines(duty.detail).map((line) => (
                      <span key={line} className="mt-0.5 block font-medium text-ink">
                        {line}
                      </span>
                    ))}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: rows }, (_, index) => {
                const a = left[index];
                const b = right[index];
                return (
                  <tr key={a?.dayLabel ?? index}>
                    <DayCell cell={a} selectedIso={selectedIso} />
                    <EventCell cell={a} selectedIso={selectedIso} onEdit={onEditCell} />
                    <DayCell cell={b} selectedIso={selectedIso} />
                    <EventCell cell={b} selectedIso={selectedIso} onEdit={onEditCell} />
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function PhoneWeek({
  title,
  note,
  cells,
  selectedIso,
  onEdit,
}: {
  title: string;
  note?: DutyColumn;
  cells: WeekCell[];
  selectedIso: string;
  onEdit?: (cell: WeekCell) => void;
}) {
  if (cells.length === 0) return null;
  return (
    <section className="flex flex-col gap-2">
      <h3 className="px-1 text-sm font-semibold text-ihh-blue">{title}</h3>
      {note && (note.heading || note.detail) ? (
        <p className="rounded-xl bg-ihh-blue-soft px-3 py-2 text-sm">
          {note.heading ? <span className="font-semibold">{note.heading}</span> : null}
          {lines(note.detail).map((line) => <span key={line} className="mt-0.5 block">{line}</span>)}
        </p>
      ) : null}
      <ul className="flex flex-col gap-2">
        {cells.map((cell) => {
          const active = cellMatchesDay(cell.dayLabel, selectedIso);
          return (
            <li key={`${cell.weekIndex}-${cell.dayIndex}`} className={`rounded-2xl border px-3 py-3 ${active ? "border-ihh-orange bg-ihh-orange-soft" : "border-line bg-surface"}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{cell.dayLabel}</p>
                  {lines(cell.body).map((line) => <p key={line} className="text-sm leading-relaxed">{line}</p>)}
                </div>
                {onEdit ? <EditButton label="Dag aanpassen" onClick={() => onEdit(cell)} /> : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function DayCell({ cell, selectedIso }: { cell?: WeekCell; selectedIso: string }) {
  const active = cell ? cellMatchesDay(cell.dayLabel, selectedIso) : false;
  return (
    <th
      scope="row"
      className={`w-[18%] border border-line px-3 py-3 align-top font-semibold ${active ? "bg-ihh-orange-soft" : "bg-surface"}`}
    >
      {cell?.dayLabel}
    </th>
  );
}

function EventCell({ cell, selectedIso, onEdit }: { cell?: WeekCell; selectedIso: string; onEdit?: (cell: WeekCell) => void }) {
  const active = cell ? cellMatchesDay(cell.dayLabel, selectedIso) : false;
  return (
    <td className={`w-[32%] border border-line px-3 py-3 align-top ${active ? "bg-ihh-orange-soft" : "bg-surface"}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          {cell
            ? lines(cell.body).map((line) => (
                <span key={line} className="block leading-relaxed">
                  {line}
                </span>
              ))
            : null}
        </div>
        {cell && onEdit ? <EditButton label="Dag aanpassen" onClick={() => onEdit(cell)} /> : null}
      </div>
    </td>
  );
}

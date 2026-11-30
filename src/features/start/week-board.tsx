import { useState } from "react";
import { CalendarDays, CalendarRange, ChevronRight } from "lucide-react";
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
  variant = "table",
}: {
  duties: DutyColumn[];
  weeks: WeekCell[];
  selectedIso: string;
  onEditDuty?: (duty: DutyColumn) => void;
  onEditCell?: (cell: WeekCell) => void;
  onEditBoard?: () => void;
  variant?: "table" | "list";
}) {
  const left = weeks.filter((cell) => cell.weekIndex === 0);
  const right = weeks.filter((cell) => cell.weekIndex === 1);
  const rows = Math.max(left.length, right.length);
  const [showNext, setShowNext] = useState(false);

  return (
    <section id="weekkalender" className="scroll-mt-20">
      <div className={variant === "list" ? "flex flex-wrap items-center justify-between gap-2" : "flex flex-wrap items-center justify-between gap-2"}>
        {variant === "list" ? (
          <button type="button" onClick={() => setShowNext((value) => !value)} className="inline-flex h-10 items-center gap-1 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-ihh-blue shadow-soft">
            {showNext ? "Deze week" : "Volgende week"}
            <ChevronRight className={`size-4 ${showNext ? "rotate-180" : ""}`} aria-hidden />
          </button>
        ) : (
        <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
          <CalendarRange className="size-5 text-ihh-blue" aria-hidden />
          Weekkalender
        </h2>
        )}
        {onEditBoard ? (
          <button type="button" onClick={onEditBoard} className={variant === "list" ? "text-sm font-semibold text-ihh-blue" : "inline-flex h-10 items-center gap-2 rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-white hover:bg-ihh-blue-hover"}>
            Kalender aanpassen
          </button>
        ) : null}
      </div>
      {variant === "list" ? (
        <div className="mt-2">
          {showNext ? (
            <WeekCard title="Volgende week" duties={[duties[2], duties[3]]} cells={right} selectedIso={selectedIso} onEditCell={onEditCell} onEditDuty={onEditDuty} />
          ) : (
            <WeekCard title="Deze week" duties={[duties[0], duties[1]]} cells={left} selectedIso={selectedIso} onEditCell={onEditCell} onEditDuty={onEditDuty} />
          )}
        </div>
      ) : (
      <div className="mt-3 flex flex-col gap-4 lg:hidden">
        <PhoneWeek title={duties[0]?.heading || "Deze week"} note={duties[1]} cells={left} selectedIso={selectedIso} onEdit={onEditCell} />
        <PhoneWeek title={duties[2]?.heading || "Volgende week"} note={duties[3]} cells={right} selectedIso={selectedIso} onEdit={onEditCell} />
      </div>
      )}
      {variant === "list" ? null : (
      <div className="mt-3 hidden overflow-hidden rounded-2xl border border-line bg-surface shadow-soft lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <caption className="sr-only">Weekkalender</caption>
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
      )}
    </section>
  );
}

function dutyText(duty?: DutyColumn): string {
  if (!duty) return "";
  return [duty.heading, ...lines(duty.detail)].filter(Boolean).join(" · ");
}

function WeekCard({
  title,
  duties,
  cells,
  selectedIso,
  onEditCell,
  onEditDuty,
}: {
  title: string;
  duties: Array<DutyColumn | undefined>;
  cells: WeekCell[];
  selectedIso: string;
  onEditCell?: (cell: WeekCell) => void;
  onEditDuty?: (duty: DutyColumn) => void;
}) {
  const subtitle = duties.map(dutyText).filter(Boolean).join(" · ");
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
      <header className="flex items-start justify-between gap-2 border-b border-line px-4 py-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <CalendarRange className="size-5 text-ihh-blue" aria-hidden />
            {title}
          </h2>
          {subtitle ? <p className="mt-0.5 text-sm text-muted">{subtitle}</p> : null}
        </div>
        {onEditDuty ? (
          <span className="flex shrink-0 gap-1">
            {duties.filter((duty): duty is DutyColumn => Boolean(duty)).map((duty) => (
              <EditButton key={duty.position} label={`${duty.heading || title} aanpassen`} onClick={() => onEditDuty(duty)} />
            ))}
          </span>
        ) : null}
      </header>
      <ul>
        {cells.map((cell) => {
          const active = cellMatchesDay(cell.dayLabel, selectedIso);
          const body = lines(cell.body);
          return (
            <li key={`${cell.weekIndex}-${cell.dayIndex}`} className={`flex items-start justify-between gap-3 border-t border-line px-4 py-3.5 first:border-t-0 ${active ? "bg-ihh-blue-soft" : ""}`}>
              <span className="flex shrink-0 items-center gap-2 font-semibold text-ihh-blue">
                <CalendarDays className="size-4" aria-hidden />
                {cell.dayLabel}
              </span>
              <span className="min-w-0 flex-1 text-right text-sm">
                {body.map((line, index) => (
                  <span key={`${index}-${line}`} className="block">{line}</span>
                ))}
              </span>
              {onEditCell ? <EditButton label="Dag aanpassen" onClick={() => onEditCell(cell)} /> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function PhoneWeek({
  title,
  note,
  cells,
  selectedIso,
  onEdit,
  plain = false,
}: {
  title: string;
  note?: DutyColumn;
  cells: WeekCell[];
  selectedIso: string;
  onEdit?: (cell: WeekCell) => void;
  plain?: boolean;
}) {
  if (cells.length === 0) return null;
  return (
    <section className="flex flex-col gap-2">
      {title ? <h3 className="px-1 text-sm font-semibold text-ink">{title}</h3> : null}
      {note && (note.heading || note.detail) ? (
        <p className="rounded-xl bg-ihh-blue-soft px-3 py-2 text-sm">
          {note.heading ? <span className="font-semibold">{note.heading}</span> : null}
          {lines(note.detail).map((line) => <span key={line} className="mt-0.5 block">{line}</span>)}
        </p>
      ) : null}
      <ul className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
        {cells.map((cell) => {
          const active = cellMatchesDay(cell.dayLabel, selectedIso);
          const first = lines(cell.body)[0] ?? "";
          if (plain) {
            return (
              <li key={`${cell.weekIndex}-${cell.dayIndex}`} className={`flex items-center justify-between gap-3 border-t border-line px-4 py-3.5 first:border-t-0 ${active ? "bg-ihh-blue-soft" : ""}`}>
                <span className="shrink-0 font-semibold text-ihh-blue">{cell.dayLabel}</span>
                <span className="min-w-0 flex-1 truncate text-right text-sm">{first}</span>
                {onEdit ? <EditButton label="Dag aanpassen" onClick={() => onEdit(cell)} /> : null}
              </li>
            );
          }
          return (
            <li key={`${cell.weekIndex}-${cell.dayIndex}`} className={`border-t border-line px-3 py-3 first:border-t-0 ${active ? "bg-ihh-orange-soft" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{cell.dayLabel}</p>
                  {lines(cell.body).map((line) => <p key={line} className="text-sm leading-relaxed text-muted">{line}</p>)}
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

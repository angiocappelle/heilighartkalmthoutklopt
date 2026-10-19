import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";

const MONTHS = [
  "januari",
  "februari",
  "maart",
  "april",
  "mei",
  "juni",
  "juli",
  "augustus",
  "september",
  "oktober",
  "november",
  "december",
];

const WEEKDAYS = ["ma", "di", "wo", "do", "vr", "za", "zo"];

type Cell = { iso: string; day: number; inMonth: boolean };

function monthParts(iso: string): { year: number; month: number } {
  const [year, month] = iso.split("-").map(Number);
  return { year, month };
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function buildCells(year: number, month: number): Cell[] {
  const firstWeekday = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const prevDays = new Date(Date.UTC(year, month - 1, 0)).getUTCDate();
  const cells: Cell[] = [];

  for (let index = firstWeekday; index > 0; index -= 1) {
    const day = prevDays - index + 1;
    const date = new Date(Date.UTC(year, month - 2, day));
    cells.push({ iso: date.toISOString().slice(0, 10), day, inMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ iso: `${year}-${pad(month)}-${pad(day)}`, day, inMonth: true });
  }
  let next = 1;
  while (cells.length % 7 !== 0) {
    const date = new Date(Date.UTC(year, month, next));
    cells.push({ iso: date.toISOString().slice(0, 10), day: next, inMonth: false });
    next += 1;
  }
  return cells;
}

export function MonthCalendar({
  today,
  selectedIso,
  onSelect,
}: {
  today: string;
  selectedIso: string;
  onSelect: (iso: string) => void;
}) {
  const initial = monthParts(today);
  const [cursor, setCursor] = useState(initial);
  const cells = useMemo(() => buildCells(cursor.year, cursor.month), [cursor.year, cursor.month]);

  function shift(delta: number) {
    setCursor((current) => {
      const date = new Date(Date.UTC(current.year, current.month - 1 + delta, 1));
      return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
    });
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-soft" aria-label="Maandkalender">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          className="flex size-10 items-center justify-center rounded-xl text-ihh-blue hover:bg-ihh-blue-soft"
          aria-label="Vorige maand"
          onClick={() => shift(-1)}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <h2 className="text-base font-semibold text-ihh-blue">
          {MONTHS[cursor.month - 1]} {cursor.year}
        </h2>
        <button
          type="button"
          className="flex size-10 items-center justify-center rounded-xl text-ihh-blue hover:bg-ihh-blue-soft"
          aria-label="Volgende maand"
          onClick={() => shift(1)}
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAYS.map((day) => (
          <span key={day} className="py-1 text-xs font-medium text-muted">
            {day}
          </span>
        ))}
        {cells.map((cell) => {
          const isToday = cell.iso === today;
          const isSelected = cell.iso === selectedIso;
          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => onSelect(cell.iso)}
              aria-current={isToday ? "date" : undefined}
              aria-pressed={isSelected}
              className={`mx-auto flex size-9 items-center justify-center rounded-full text-sm ${
                isSelected
                  ? "bg-ihh-blue font-semibold text-on-primary"
                  : isToday
                    ? "ring-2 ring-ihh-blue ring-offset-2 ring-offset-surface"
                    : cell.inMonth
                      ? "text-ink hover:bg-ihh-blue-soft"
                      : "text-muted hover:bg-chip"
              }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </section>
  );
}

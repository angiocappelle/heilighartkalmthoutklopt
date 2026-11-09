import type { ReportLayout, ReportStudent, ReportSubject } from "@/features/reports/types";

export function isLow(value: number | null, layout: ReportLayout): boolean {
  if (value === null) return false;
  const percent = layout.asPercent ? value : (value / 20) * 100;
  return percent < layout.failBelow;
}

export function classTotal(student: ReportStudent, subjects: ReportSubject[], layout: ReportLayout): number | null {
  let total = 0;
  let weight = 0;
  for (const subject of subjects) {
    const score = student.scores.find((item) => item.subjectId === subject.id);
    if (!score || score.value === null) continue;
    const hours = subject.hours > 0 ? subject.hours : 1;
    total += score.value * hours;
    weight += hours;
  }
  if (weight === 0) return null;
  return layout.asPercent ? Math.round(total / weight) : Math.round((total / weight) * 10) / 10;
}

export function ReportSheet({
  layout,
  student,
  subjects,
  tutors,
}: {
  layout: ReportLayout;
  student: ReportStudent;
  subjects: ReportSubject[];
  tutors: string;
}) {
  const total = classTotal(student, subjects, layout);
  const compact = layout.preset === "compact";
  const blocks = (layout.blocks || "header,vakken,totaal,noot,klassenraad,handtekeningen,voet").split(",");
  const foot = (
    <p className="mt-auto flex justify-between gap-4 pt-8 text-[11px] text-[#6f8f9e]">
      <span>{layout.footerLeft}</span>
      <span className="text-right">{layout.footerRight}</span>
    </p>
  );
  return (
    <article className={`sheet mx-auto flex w-full max-w-[820px] flex-col bg-white px-8 py-8 text-ink shadow-card print:shadow-none ${compact ? "" : "min-h-[1040px] print:min-h-0"}`}>
      {blocks.map((block) => {
        if (block === "header") {
          return (
            <header key={block} className="grid grid-cols-[88px_1fr_180px] items-start gap-3 text-sm">
              <img src={layout.logo || "/logo-ihh.png"} alt="" className="h-14 w-auto object-contain" />
              <p className="pt-3 text-center">Schooljaar: {layout.schoolYear}</p>
              <div className="text-right">
                <p>Naam: {student.name}</p>
                <p>Klas: {student.className}</p>
              </div>
            </header>
          );
        }
        if (block === "vakken") {
          return (
            <div key={block}>
              <h2 className="mt-6 text-center text-base font-bold">{layout.title}</h2>
              <table className="mt-4 w-full border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="border border-ink px-2 py-1 text-left font-semibold">Vak{layout.showHours ? " (aantal uren)" : ""}</th>
                    <th className="w-24 border border-ink px-2 py-1 text-left font-semibold">Behaald</th>
                    <th className="border border-ink px-2 py-1 text-left font-semibold">Vakkencommentaar</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((subject) => {
                    const score = student.scores.find((item) => item.subjectId === subject.id);
                    const value = score?.value ?? null;
                    return (
                      <tr key={subject.id}>
                        <td className="border border-ink px-2 py-1 align-top">{subject.name}{layout.showHours && subject.hours > 0 ? ` (${subject.hours})` : ""}</td>
                        <td className={`border border-ink px-2 py-1 align-top ${isLow(value, layout) ? "bg-[#d9d9d9]" : ""}`}>{value === null ? "" : value}</td>
                        <td className="border border-ink px-2 py-1 align-top whitespace-pre-wrap">{score?.comment ?? ""}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        }
        if (block === "totaal") {
          return (
            <table key={block} className="mt-3 w-64 border-collapse text-sm">
              <tbody>
                <tr>
                  <td className="border border-ink px-2 py-1 font-semibold">Totaal</td>
                  <td className={`w-16 border border-ink px-2 py-1 ${isLow(total, layout) ? "bg-[#d9d9d9]" : ""}`}>{total ?? ""}</td>
                </tr>
              </tbody>
            </table>
          );
        }
        if (block === "afwezig") {
          const absences = student.absences ?? { unexcused: 0, excused: 0, late: 0 };
          return (
            <section key={block} className="mt-4 text-sm">
              <p className="font-semibold">Afwezigheden</p>
              <table className="mt-1 w-full max-w-md border-collapse">
                <tbody>
                  <tr>
                    <td className="border border-ink px-2 py-1">Ongewettigd</td>
                    <td className="w-28 border border-ink px-2 py-1">{absences.unexcused} lesuren</td>
                  </tr>
                  <tr>
                    <td className="border border-ink px-2 py-1">Gewettigd</td>
                    <td className="border border-ink px-2 py-1">{absences.excused} lesuren</td>
                  </tr>
                  <tr>
                    <td className="border border-ink px-2 py-1">Te laat</td>
                    <td className="border border-ink px-2 py-1">{absences.late}</td>
                  </tr>
                </tbody>
              </table>
              <p className="mt-1 text-[11px] text-muted">Lesuren in deze periode. Gewettigd is een afwezigheid met attest of code Z, B of R.</p>
            </section>
          );
        }
        if (block === "noot") return <p key={block} className="mt-2 text-center text-[11px] text-muted">Gedetailleerde punten staan bij Punten.</p>;
        if (block === "voet") return <div key={block}>{foot}</div>;
        if (block === "klassenraad") {
          if (!student.council.trim()) return null;
          return (
            <section key={block} className={compact ? "mt-8" : "mt-16 break-before-page"}>
              <p className="text-sm font-medium">{layout.councilLabel}</p>
              <p className="mt-3 min-h-16 whitespace-pre-wrap text-sm">{student.council}</p>
            </section>
          );
        }
        if (block === "handtekeningen") {
          return (
            <div key={block} className="mt-10 grid grid-cols-2 gap-8 text-sm">
              <div>
                <p className="font-medium">{layout.tutorLabel}</p>
                <p className="mt-10">{tutors}</p>
              </div>
              <div>
                <p className="font-medium">{layout.parentLabel}</p>
              </div>
            </div>
          );
        }
        return null;
      })}
    </article>
  );
}

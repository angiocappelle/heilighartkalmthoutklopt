import { useEffect, useState } from "react";
import { getReportRelease, setReportVisible, setYearReports } from "@/features/reports/api";
import type { ReportReleaseYear } from "@/features/reports/types";
import { Button } from "@/components/ui/button";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

const phaseLabel: Record<ReportReleaseYear["phase"], string> = {
  open: "Lopend jaar",
  archive: "Archief",
  next: "Volgend jaar",
  loose: "Zonder schooljaar",
};

export function ReportRelease() {
  const [years, setYears] = useState<ReportReleaseYear[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState("");

  function load() {
    getReportRelease().then(setYears).catch((caught) => setError(errorText(caught)));
  }

  useEffect(() => { load(); }, []);

  function run(key: string, job: Promise<unknown>) {
    setBusy(key);
    setError(null);
    job.then(load).catch((caught) => setError(errorText(caught))).finally(() => setBusy(""));
  }

  if (!years) return <div className="h-24 animate-pulse rounded-2xl bg-chip" />;

  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="font-semibold">Zichtbaar voor leerlingen</h2>
      <p className="mt-1 text-sm text-muted">
        Een leerling of ouder ziet een rapport pas wanneer die periode vrijgegeven is. Elk schooljaar staat apart: een oud jaar intrekken verbergt het nieuwe niet. Losse punten op Punten blijven zichtbaar, tenzij je “tijdens examens geen punten tonen” aanzet.
      </p>
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
      <div className="mt-3 flex flex-col gap-3">
        {years.map((year) => {
          const visible = year.periods.filter((period) => period.published).length;
          return (
            <div key={`${year.phase}-${year.label}`} className="rounded-xl bg-page p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-ihh-blue uppercase">{phaseLabel[year.phase]}</p>
                  <h3 className="font-semibold">{year.label}</h3>
                </div>
                {year.periods.length > 0 ? (
                  <Button
                    type="button"
                    variant="outline"
                    loading={busy === year.label}
                    onClick={() => run(year.label, setYearReports({ data: { label: year.label, published: visible < year.periods.length } }))}
                  >
                    {visible === year.periods.length ? "Heel dit jaar verbergen" : "Heel dit jaar tonen"}
                  </Button>
                ) : null}
              </div>
              {year.periods.length === 0 ? (
                <p className="mt-2 text-sm text-muted">Nog geen rapportperiode in dit jaar. Die maak je bij Punten.</p>
              ) : (
                <ul className="mt-2 flex flex-col gap-2">
                  {year.periods.map((period) => (
                    <li key={period.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2">
                      <div>
                        <p className="text-sm font-medium">{period.name}</p>
                        <p className="text-xs text-muted">{period.published ? "Leerlingen en ouders zien dit rapport." : "Nog niet vrijgegeven."}</p>
                      </div>
                      <Button
                        type="button"
                        variant={period.published ? "secondary" : "outline"}
                        loading={busy === period.id}
                        onClick={() => run(period.id, setReportVisible({ data: { periodId: period.id, published: !period.published } }))}
                      >
                        {period.published ? "Intrekken" : "Vrijgeven"}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

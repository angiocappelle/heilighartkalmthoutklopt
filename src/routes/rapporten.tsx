import { createFileRoute } from "@tanstack/react-router";
import { ReportsPage } from "@/features/reports/page";

export const Route = createFileRoute("/rapporten")({
  validateSearch: (search: Record<string, unknown>) => ({
    period: typeof search.period === "string" ? search.period : "",
    classes: typeof search.classes === "string" ? search.classes : "",
    afdruk: search.afdruk === "1" ? "1" : "",
  }),
  head: () => ({ meta: [{ title: "Rapporten — Klopt" }] }),
  component: function RapportenRoute() {
    const search = Route.useSearch();
    return <ReportsPage period={search.period} classes={search.classes} print={search.afdruk === "1"} />;
  },
});

import { createFileRoute } from "@tanstack/react-router";
import { ScoresPage } from "@/features/scores/page";

export const Route = createFileRoute("/punten")({
  validateSearch: (search: Record<string, unknown>) => ({
    klas: typeof search.klas === "string" ? search.klas : "",
    vak: typeof search.vak === "string" ? search.vak : "",
  }),
  head: () => ({ meta: [{ title: "Punten — Klopt" }] }),
  component: function PuntenRoute() {
    const search = Route.useSearch();
    return <ScoresPage klas={search.klas} vak={search.vak} />;
  },
});

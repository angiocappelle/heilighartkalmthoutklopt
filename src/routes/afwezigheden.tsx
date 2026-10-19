import { createFileRoute } from "@tanstack/react-router";
import { AttendancePage } from "@/features/attendance/page";

export const Route = createFileRoute("/afwezigheden")({
  validateSearch: (search: Record<string, unknown>) => ({
    slot: typeof search.slot === "string" ? search.slot : "",
    date: typeof search.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(search.date) ? search.date : "",
  }),
  head: () => ({ meta: [{ title: "Afwezigheden — Klopt" }] }),
  component: function AfwezighedenRoute() {
    const search = Route.useSearch();
    return <AttendancePage slotId={search.slot} date={search.date} />;
  },
});

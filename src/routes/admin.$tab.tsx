import { createFileRoute } from "@tanstack/react-router";
import { AdminRoutePage } from "@/features/students/profiel-page";

export const Route = createFileRoute("/admin/$tab")({
  head: () => ({ meta: [{ title: "Administratie — Klopt" }] }),
  component: function AdminTabRoute() {
    const { tab } = Route.useParams();
    return <AdminRoutePage tab={tab} />;
  },
});

import { createFileRoute } from "@tanstack/react-router";
import { ProfielPage } from "@/features/students/profiel-page";

export const Route = createFileRoute("/profiel")({
  head: () => ({ meta: [{ title: "Profiel — Klopt" }] }),
  component: ProfielPage,
});

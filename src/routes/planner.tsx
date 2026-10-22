import { createFileRoute } from "@tanstack/react-router";
import { PlannerPage } from "@/features/planner/page";

export const Route = createFileRoute("/planner")({
  head: () => ({ meta: [{ title: "Agenda — Klopt" }] }),
  component: PlannerPage,
});

import { createFileRoute } from "@tanstack/react-router";
import { GoalsPage } from "@/features/lessons/goals-page";

export const Route = createFileRoute("/leerplandoelen")({
  head: () => ({ meta: [{ title: "Leerplandoelen — Klopt" }] }),
  component: GoalsPage,
});

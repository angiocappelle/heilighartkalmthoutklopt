import { createFileRoute } from "@tanstack/react-router";
import { ScoresPage } from "@/features/scores/page";

export const Route = createFileRoute("/punten")({
  head: () => ({ meta: [{ title: "Punten — Klopt" }] }),
  component: ScoresPage,
});

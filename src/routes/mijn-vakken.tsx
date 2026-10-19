import { createFileRoute } from "@tanstack/react-router";
import { AssignPage } from "@/features/courses/assign-page";

export const Route = createFileRoute("/mijn-vakken")({
  head: () => ({ meta: [{ title: "Klassen en collega's — Klopt" }] }),
  component: AssignPage,
});

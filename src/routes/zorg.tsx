import { createFileRoute } from "@tanstack/react-router";
import { CarePage } from "@/features/care/page";

export const Route = createFileRoute("/zorg")({
  head: () => ({ meta: [{ title: "Zorg — Klopt" }] }),
  component: CarePage,
});

import { createFileRoute } from "@tanstack/react-router";
import { ArchivePage } from "@/features/years/archive-page";

export const Route = createFileRoute("/vorig-jaar")({
  head: () => ({ meta: [{ title: "Vorig schooljaar — Klopt" }] }),
  component: ArchivePage,
});

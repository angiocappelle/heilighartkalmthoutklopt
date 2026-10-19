import { createFileRoute } from "@tanstack/react-router";
import { BerichtenPage } from "@/features/messages/mailbox";

export const Route = createFileRoute("/berichten")({
  head: () => ({ meta: [{ title: "Berichten — Klopt" }] }),
  component: BerichtenPage,
});

import { createFileRoute } from "@tanstack/react-router";
import { ReservationsPage } from "@/features/reservations/page";

export const Route = createFileRoute("/reservaties")({
  head: () => ({ meta: [{ title: "Reservaties — Klopt" }] }),
  component: ReservationsPage,
});

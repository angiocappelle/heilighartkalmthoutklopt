import { createFileRoute, redirect } from "@tanstack/react-router";
import { ReservationsPage } from "@/features/reservations/page";
import { assertReservationPage } from "@/features/reservations/api";

export const Route = createFileRoute("/reservaties")({
  head: () => ({ meta: [{ title: "Reservaties — Klopt" }] }),
  beforeLoad: async () => {
    const allowed = await assertReservationPage();
    if (!allowed) throw redirect({ to: "/" });
  },
  component: ReservationsPage,
});

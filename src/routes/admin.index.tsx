import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Administratie — Klopt" }] }),
  component: function AdminIndex() {
    return <Navigate to="/admin/$tab" params={{ tab: "leerlingen" }} replace />;
  },
});

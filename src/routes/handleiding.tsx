import { createFileRoute } from "@tanstack/react-router";
import { GuidePage } from "@/features/guide/page";

export const Route = createFileRoute("/handleiding")({
  head: () => ({ meta: [{ title: "Handleiding — Klopt" }] }),
  component: GuidePage,
});

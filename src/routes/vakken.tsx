import { createFileRoute } from "@tanstack/react-router";
import { CourseListPage } from "@/features/courses/page";

export const Route = createFileRoute("/vakken")({
  head: () => ({ meta: [{ title: "Vakken — Klopt" }] }),
  component: CourseListPage,
});

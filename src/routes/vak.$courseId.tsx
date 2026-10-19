import { createFileRoute } from "@tanstack/react-router";
import { CourseRoomPage } from "@/features/courses/page";

export const Route = createFileRoute("/vak/$courseId")({
  head: () => ({ meta: [{ title: "Vak — Klopt" }] }),
  component: function VakRoute() {
    const { courseId } = Route.useParams();
    return <CourseRoomPage courseId={courseId} />;
  },
});

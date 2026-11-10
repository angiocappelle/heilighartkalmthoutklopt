import { createFileRoute } from "@tanstack/react-router";
import { ExamScreen } from "@/features/exam/screen";

export const Route = createFileRoute("/toets/$code")({
  head: () => ({ meta: [{ title: "Toets — Klopt" }] }),
  component: ExamRoute,
});

function ExamRoute() {
  const { code } = Route.useParams();
  return <ExamScreen code={code} />;
}

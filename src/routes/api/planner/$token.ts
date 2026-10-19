import { createFileRoute } from "@tanstack/react-router";
import { icsForToken } from "@/features/planner/api";

export const Route = createFileRoute("/api/planner/$token")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const body = await icsForToken(params.token);
        if (!body) return new Response("Niet gevonden", { status: 404 });
        return new Response(body, {
          headers: {
            "Content-Type": "text/calendar; charset=utf-8",
            "Content-Disposition": "inline; filename=klopt.ics",
          },
        });
      },
    },
  },
});

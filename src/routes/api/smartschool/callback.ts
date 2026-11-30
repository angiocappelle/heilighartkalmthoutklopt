import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/smartschool/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { finishSmartschool } = await import("@/features/smartschool/flow.server");
        return finishSmartschool(request);
      },
    },
  },
});

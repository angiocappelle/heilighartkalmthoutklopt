import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/smartschool/start")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { beginSmartschool } = await import("@/features/smartschool/flow.server");
        return beginSmartschool(request);
      },
    },
  },
});

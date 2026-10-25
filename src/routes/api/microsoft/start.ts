import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/microsoft/start")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { beginMicrosoft } = await import("@/features/microsoft/flow.server");
        return beginMicrosoft(request);
      },
    },
  },
});

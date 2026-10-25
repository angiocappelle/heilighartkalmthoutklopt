import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/microsoft/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { finishMicrosoft } = await import("@/features/microsoft/flow.server");
        return finishMicrosoft(request);
      },
    },
  },
});

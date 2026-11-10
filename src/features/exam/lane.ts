import { createMiddleware } from "@tanstack/react-start";

/**
 * Zet de toetsbaan open vóór de gewone aanmeldcontrole.
 * Zonder deze baan weigert een actieve deelnemer elk serververzoek.
 */
export const examLaneMiddleware = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const { runExamLane } = await import("./lane.server");
  return runExamLane(() => next());
});

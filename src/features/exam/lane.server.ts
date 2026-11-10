import { AsyncLocalStorage } from "node:async_hooks";

const lane = new AsyncLocalStorage<{ allow: true }>();

/** Alleen rond toets-, reken- en herstelverzoeken van een deelnemer. */
export function runExamLane<T>(fn: () => Promise<T>): Promise<T> {
  return lane.run({ allow: true }, fn);
}

export function examLaneOpen(): boolean {
  return lane.getStore()?.allow === true;
}

import { getExamGate } from "@/features/exam/api";

export type ExamGateSnap = { locked: false } | { locked: true; code: string };

const freshMs = 8000;
let memory: { at: number; gate: ExamGateSnap } | null = null;
let flight: Promise<ExamGateSnap> | null = null;

export function readExamGateCache(): ExamGateSnap | null {
  if (typeof window === "undefined" || !memory) return null;
  if (Date.now() - memory.at > freshMs) return null;
  return memory.gate;
}

export function writeExamGateCache(gate: { locked: boolean; code?: string }) {
  if (typeof window === "undefined") return;
  memory = {
    at: Date.now(),
    gate: gate.locked && gate.code ? { locked: true, code: gate.code } : { locked: false },
  };
}

function snapOf(gate: { locked: boolean; code?: string }): ExamGateSnap {
  return gate.locked && gate.code ? { locked: true, code: gate.code } : { locked: false };
}

/** Vraagt de server. Loopt er al een vraag, dan wachten we op diezelfde. */
export function loadExamGate(): Promise<ExamGateSnap> {
  if (flight) return flight;
  flight = getExamGate()
    .then((fresh) => {
      const snap = snapOf(fresh);
      writeExamGateCache(fresh);
      if (typeof window !== "undefined" && snap.locked) {
        const here = window.location.pathname.replace(/\/$/, "");
        if (here.toUpperCase() !== `/toets/${snap.code}`.toUpperCase()) window.location.replace(`/toets/${snap.code}`);
      }
      return snap;
    })
    .finally(() => {
      flight = null;
    });
  return flight;
}

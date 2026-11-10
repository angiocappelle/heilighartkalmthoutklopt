import { sampleExpression, type PlotPoint } from "@/features/calculator/analyze";
import type { AngleMode } from "@/features/calculator/engine";

type Reply = { id: number; points?: PlotPoint[][]; error?: string };

type Waiter = { resolve: (points: PlotPoint[][]) => void; reject: (error: Error) => void; timer: number };

let worker: Worker | null = null;
let failed = false;
let seq = 0;
const waiters = new Map<number, Waiter>();

function fallback(exprs: string[], xmin: number, xmax: number, count: number, angle: AngleMode): PlotPoint[][] {
  return exprs.map((expr) => (expr.trim() ? sampleExpression(expr, xmin, xmax, Math.min(count, 360), angle) : []));
}

export function sampleCurves(exprs: string[], xmin: number, xmax: number, angle: AngleMode): Promise<PlotPoint[][]> {
  return askWorker(exprs, xmin, xmax, angle).catch(() => fallback(exprs, xmin, xmax, 360, angle));
}

function askWorker(exprs: string[], xmin: number, xmax: number, angle: AngleMode): Promise<PlotPoint[][]> {
  if (failed || typeof Worker === "undefined") return Promise.resolve(fallback(exprs, xmin, xmax, 360, angle));
  if (!worker) {
    try {
      worker = new Worker(new URL("./calc.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (event: MessageEvent<Reply>) => {
        const waiter = waiters.get(event.data.id);
        if (!waiter) return;
        waiters.delete(event.data.id);
        window.clearTimeout(waiter.timer);
        if (event.data.error || !event.data.points) waiter.reject(new Error(event.data.error || "grafiek"));
        else waiter.resolve(event.data.points);
      };
      worker.onerror = () => {
        failed = true;
        worker?.terminate();
        worker = null;
        for (const waiter of waiters.values()) {
          window.clearTimeout(waiter.timer);
          waiter.reject(new Error("worker"));
        }
        waiters.clear();
      };
    } catch {
      failed = true;
      return Promise.resolve(fallback(exprs, xmin, xmax, 360, angle));
    }
  }
  const id = ++seq;
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      waiters.delete(id);
      reject(new Error("timeout"));
    }, 1200);
    waiters.set(id, { resolve, reject, timer });
    worker?.postMessage({ id, exprs, xmin, xmax, count: 420, angle });
  });
}

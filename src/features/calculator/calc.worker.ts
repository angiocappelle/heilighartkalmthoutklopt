import { sampleExpression, type PlotPoint } from "./analyze.ts";
import type { AngleMode } from "./engine.ts";

type Job = {
  id: number;
  exprs: string[];
  xmin: number;
  xmax: number;
  count: number;
  angle: AngleMode;
};

const scope = globalThis as unknown as {
  onmessage: ((event: MessageEvent<Job>) => void) | null;
  postMessage: (message: unknown) => void;
};

scope.onmessage = (event: MessageEvent<Job>) => {
  const job = event.data;
  try {
    const points: PlotPoint[][] = job.exprs.map((expr) =>
      expr.trim() ? sampleExpression(expr, job.xmin, job.xmax, job.count, job.angle) : [],
    );
    scope.postMessage({ id: job.id, points });
  } catch {
    scope.postMessage({ id: job.id, error: "De grafiek kon niet berekend worden." });
  }
};

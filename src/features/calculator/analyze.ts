import { evaluate, type AngleMode } from "./engine.ts";

export type PlotPoint = { x: number; y: number | null };

export type Segment = { x: number; y: number }[];

const NOTE = "Numeriek zoeken vindt niet gegarandeerd alle oplossingen.";

export function sampleExpression(expr: string, xmin: number, xmax: number, count: number, angle: AngleMode): PlotPoint[] {
  const text = expr.trim();
  const n = Math.max(2, Math.min(Math.floor(count), 800));
  if (!text || !(xmax > xmin) || !Number.isFinite(xmin) || !Number.isFinite(xmax)) return [];
  const points: PlotPoint[] = [];
  for (let i = 0; i < n; i += 1) {
    const x = xmin + ((xmax - xmin) * i) / (n - 1);
    const result = evaluate(text, { angle, x });
    points.push({ x, y: result.ok && Number.isFinite(result.value) ? result.value : null });
  }
  return points;
}

export function plotSegments(points: PlotPoint[], ymin: number, ymax: number): Segment[] {
  const span = Math.max(1e-9, Math.abs(ymax - ymin));
  const limit = Math.max(Math.abs(ymin), Math.abs(ymax), span) * 40 + 1e3;
  const segments: Segment[] = [];
  let current: Segment = [];
  const flush = () => {
    if (current.length > 0) segments.push(current);
    current = [];
  };
  for (const point of points) {
    if (point.y === null || !Number.isFinite(point.y) || Math.abs(point.y) > limit) {
      flush();
      continue;
    }
    const prev = current[current.length - 1];
    if (prev) {
      const jump = Math.abs(point.y - prev.y);
      const opposite = prev.y * point.y < 0;
      if ((opposite && jump > span * 6) || jump > span * 30) flush();
    }
    current.push({ x: point.x, y: point.y });
  }
  flush();
  return segments;
}

/** True when no drawn segment crosses from the left of `split` to the right. */
export function crossesSplit(segments: Segment[], split: number): boolean {
  return segments.some((segment) => segment.some((p) => p.x < split - 1e-6) && segment.some((p) => p.x > split + 1e-6));
}

function valueAt(expr: string, x: number, angle: AngleMode): number | null {
  const result = evaluate(expr, { angle, x });
  if (!result.ok || !Number.isFinite(result.value)) return null;
  return result.value;
}

function refineRoot(expr: string, lo: number, hi: number, angle: AngleMode): number | null {
  let left = lo;
  let right = hi;
  let fLeft = valueAt(expr, left, angle);
  if (fLeft === null) return null;
  for (let i = 0; i < 60; i += 1) {
    const mid = (left + right) / 2;
    const fMid = valueAt(expr, mid, angle);
    if (fMid === null) return null;
    if (Math.abs(fMid) < 1e-10 || Math.abs(right - left) < 1e-10) return mid;
    if (fLeft * fMid <= 0) right = mid;
    else {
      left = mid;
      fLeft = fMid;
    }
  }
  return (left + right) / 2;
}

function unique(xs: number[]): number[] {
  const out: number[] = [];
  for (const x of xs.sort((a, b) => a - b)) {
    if (!out.some((kept) => Math.abs(kept - x) < 1e-4)) out.push(x);
  }
  return out;
}

export function findZeros(expr: string, xmin: number, xmax: number, angle: AngleMode): { points: { x: number; y: number }[]; note: string } {
  const samples = sampleExpression(expr, xmin, xmax, 240, angle);
  const found: number[] = [];
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    if (a.y === null || b.y === null) continue;
    if (Math.abs(a.y) < 1e-8) found.push(a.x);
    if (a.y * b.y < 0) {
      const root = refineRoot(expr, a.x, b.x, angle);
      if (root !== null) found.push(root);
    }
  }
  const points = unique(found)
    .filter((x) => x >= xmin - 1e-6 && x <= xmax + 1e-6)
    .map((x) => ({ x, y: valueAt(expr, x, angle) ?? 0 }))
    .filter((point) => Math.abs(point.y) < 1e-4);
  return { points, note: points.length === 0 ? `Geen nulpunt gevonden in dit interval. ${NOTE}` : NOTE };
}

export function findIntersections(
  left: string,
  right: string,
  xmin: number,
  xmax: number,
  angle: AngleMode,
): { points: { x: number; y: number }[]; note: string } {
  const difference = `(${left})-(${right})`;
  const zeros = findZeros(difference, xmin, xmax, angle);
  const points = zeros.points
    .map((point) => {
      const y = valueAt(left, point.x, angle);
      return y === null ? null : { x: point.x, y };
    })
    .filter((point): point is { x: number; y: number } => point !== null);
  return {
    points,
    note: points.length === 0 ? `Geen snijpunt gevonden in dit interval. ${NOTE}` : NOTE,
  };
}

export function derivativeAt(expr: string, x: number, angle: AngleMode): { ok: true; value: number } | { ok: false; error: string } {
  const h = 1e-5 * Math.max(1, Math.abs(x));
  const a = valueAt(expr, x - h, angle);
  const b = valueAt(expr, x + h, angle);
  if (a === null || b === null) return { ok: false, error: "De afgeleide is hier niet bepaald." };
  const value = (b - a) / (2 * h);
  if (!Number.isFinite(value)) return { ok: false, error: "De afgeleide is hier niet bepaald." };
  return { ok: true, value };
}

export function findExtrema(
  expr: string,
  xmin: number,
  xmax: number,
  angle: AngleMode,
): { points: { x: number; y: number; kind: "minimum" | "maximum" }[]; note: string } {
  const steps = 160;
  const xs: number[] = [];
  for (let i = 0; i <= steps; i += 1) xs.push(xmin + ((xmax - xmin) * i) / steps);
  const slopes = xs.map((x) => derivativeAt(expr, x, angle));
  const found: { x: number; y: number; kind: "minimum" | "maximum" }[] = [];
  for (let i = 1; i < slopes.length - 1; i += 1) {
    const before = slopes[i - 1];
    const after = slopes[i + 1];
    if (!before.ok || !after.ok) continue;
    if (before.value === 0 || after.value === 0) continue;
    if (before.value * after.value >= 0) continue;
    const kind = before.value < 0 && after.value > 0 ? "minimum" : "maximum";
    let lo = xs[i - 1];
    let hi = xs[i + 1];
    for (let k = 0; k < 40; k += 1) {
      const m1 = lo + (hi - lo) / 3;
      const m2 = hi - (hi - lo) / 3;
      const y1 = valueAt(expr, m1, angle);
      const y2 = valueAt(expr, m2, angle);
      if (y1 === null || y2 === null) break;
      if (kind === "minimum" ? y1 < y2 : y1 > y2) hi = m2;
      else lo = m1;
    }
    const x = (lo + hi) / 2;
    const y = valueAt(expr, x, angle);
    if (y === null) continue;
    if (!found.some((point) => Math.abs(point.x - x) < (xmax - xmin) / 80)) found.push({ x, y, kind });
  }
  return { points: found, note: found.length === 0 ? `Geen lokaal minimum of maximum gevonden in dit interval. ${NOTE}` : NOTE };
}

export function integrate(
  expr: string,
  a: number,
  b: number,
  angle: AngleMode,
): { ok: true; value: number; unreliable: boolean } | { ok: false; error: string } {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return { ok: false, error: "Vul twee grenzen in." };
  if (a === b) return { ok: true, value: 0, unreliable: false };
  const left = Math.min(a, b);
  const right = Math.max(a, b);
  const n = 400;
  const h = (right - left) / n;
  const ys: number[] = [];
  for (let i = 0; i <= n; i += 1) {
    const y = valueAt(expr, left + i * h, angle);
    if (y === null || Math.abs(y) > 1e8) return { ok: true, value: Number.NaN, unreliable: true };
    ys.push(y);
  }
  for (let i = 1; i < ys.length; i += 1) {
    if (Math.abs(ys[i] - ys[i - 1]) > 1e6) return { ok: true, value: Number.NaN, unreliable: true };
  }
  let sum = ys[0] + ys[n];
  for (let i = 1; i < n; i += 1) sum += (i % 2 === 0 ? 2 : 4) * ys[i];
  const value = (h / 3) * sum * Math.sign(b - a);
  if (!Number.isFinite(value)) return { ok: false, error: "De integraal is hier niet bepaald." };
  return { ok: true, value, unreliable: false };
}

export type Summary = {
  n: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  population: number;
  sample: number | null;
};

export function summarize(values: number[]): Summary | { error: string } {
  const list = values.filter((value) => Number.isFinite(value));
  if (list.length === 0) return { error: "Vul minstens één getal in." };
  const n = list.length;
  const sum = list.reduce((acc, value) => acc + value, 0);
  const mean = sum / n;
  const sorted = [...list].sort((a, b) => a - b);
  const mid = Math.floor(n / 2);
  const median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const square = list.reduce((acc, value) => acc + (value - mean) ** 2, 0);
  return {
    n,
    mean,
    median,
    min: sorted[0],
    max: sorted[n - 1],
    population: Math.sqrt(square / n),
    sample: n > 1 ? Math.sqrt(square / (n - 1)) : null,
  };
}

export function linearRegression(points: { x: number; y: number }[]): { a: number; b: number } | { error: string } {
  if (points.length < 2) return { error: "Voor een rechte zijn minstens twee punten nodig." };
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  for (const point of points) {
    sx += point.x;
    sy += point.y;
    sxx += point.x * point.x;
    sxy += point.x * point.y;
  }
  const den = points.length * sxx - sx * sx;
  if (Math.abs(den) < 1e-12) return { error: "De x-waarden zijn gelijk. Een rechte is dan niet bepaald." };
  const a = (points.length * sxy - sx * sy) / den;
  const b = (sy - a * sx) / points.length;
  return { a, b };
}

export function quadraticRegression(points: { x: number; y: number }[]): { a: number; b: number; c: number } | { error: string } {
  if (points.length < 3) return { error: "Voor een parabool zijn minstens drie punten nodig." };
  let n = 0;
  let sx = 0;
  let sx2 = 0;
  let sx3 = 0;
  let sx4 = 0;
  let sy = 0;
  let sxy = 0;
  let sx2y = 0;
  for (const point of points) {
    const x2 = point.x * point.x;
    n += 1;
    sx += point.x;
    sx2 += x2;
    sx3 += x2 * point.x;
    sx4 += x2 * x2;
    sy += point.y;
    sxy += point.x * point.y;
    sx2y += x2 * point.y;
  }
  const solved = solve3([
    [n, sx, sx2, sy],
    [sx, sx2, sx3, sxy],
    [sx2, sx3, sx4, sx2y],
  ]);
  if (!solved) return { error: "Met deze punten is geen parabool bepaald." };
  return { c: solved[0], b: solved[1], a: solved[2] };
}

function solve3(matrix: number[][]): [number, number, number] | null {
  const m = matrix.map((row) => [...row]);
  for (let col = 0; col < 3; col += 1) {
    let pivot = col;
    for (let row = col + 1; row < 3; row += 1) {
      if (Math.abs(m[row][col]) > Math.abs(m[pivot][col])) pivot = row;
    }
    if (Math.abs(m[pivot][col]) < 1e-12) return null;
    if (pivot !== col) {
      const swap = m[col];
      m[col] = m[pivot];
      m[pivot] = swap;
    }
    const div = m[col][col];
    for (let k = col; k < 4; k += 1) m[col][k] /= div;
    for (let row = 0; row < 3; row += 1) {
      if (row === col) continue;
      const factor = m[row][col];
      for (let k = col; k < 4; k += 1) m[row][k] -= factor * m[col][k];
    }
  }
  return [m[0][3], m[1][3], m[2][3]];
}

export function parseData(text: string): { rows: { x: number; y: number | null }[]; error?: string } {
  const rows: { x: number; y: number | null }[] = [];
  const lines = text.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  for (const line of lines) {
    const parts = line.split(/[;\s]+/).filter(Boolean);
    if (parts.length > 2) return { rows, error: `Te veel getallen op de regel “${line}”. Gebruik x en y, gescheiden door een spatie of puntkomma.` };
    const numbers = parts.map(parseLoose);
    if (numbers.some((value) => value === null)) return { rows, error: `“${line}” is geen getal. Een komma is een decimaalteken, zoals 1,5.` };
    if (rows.length >= 200) return { rows, error: "Maximaal 200 regels." };
    rows.push({ x: numbers[0] as number, y: numbers.length === 2 ? (numbers[1] as number) : null });
  }
  return { rows };
}

function parseLoose(text: string): number | null {
  const value = Number(text.replace(",", "."));
  return Number.isFinite(value) ? value : null;
}

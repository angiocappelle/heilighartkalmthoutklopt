import { useEffect, useRef, useState } from "react";
import { derivativeAt, findExtrema, findIntersections, findZeros, integrate, plotSegments, type PlotPoint, type Segment } from "@/features/calculator/analyze";
import { formatNumber, lintExpression, evaluate, type AngleMode } from "@/features/calculator/engine";
import type { CalcFunction } from "@/features/calculator/model";
import { sampleCurves } from "@/features/calculator/sample-client";

type View = { xmin: number; xmax: number; ymin: number; ymax: number };
type Marker = { x: number; y: number; color: string; label: string };

function plain(value: number): string {
  if (!Number.isFinite(value)) return "";
  const rounded = Math.round(value * 1e6) / 1e6;
  return String(rounded).replace(".", ",");
}

function readNumber(text: string): number | null {
  const value = Number(text.trim().replace(",", "."));
  return Number.isFinite(value) ? value : null;
}

function niceStep(raw: number): number {
  if (!(raw > 0)) return 1;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return nice * pow;
}

function ticks(min: number, max: number): number[] {
  const step = niceStep((max - min) / 6);
  const start = Math.ceil((min - step * 1e-8) / step) * step;
  const out: number[] = [];
  for (let value = start; value <= max + step * 1e-6; value += step) {
    const clean = Math.abs(value) < step * 1e-6 ? 0 : value;
    out.push(clean);
    if (out.length > 24) break;
  }
  return out;
}

function zoom(view: View, factor: number): View {
  const cx = (view.xmin + view.xmax) / 2;
  const cy = (view.ymin + view.ymax) / 2;
  const hx = ((view.xmax - view.xmin) / 2) * factor;
  const hy = ((view.ymax - view.ymin) / 2) * factor;
  return { xmin: cx - hx, xmax: cx + hx, ymin: cy - hy, ymax: cy + hy };
}

export function GraphPanel({
  functions,
  angle,
  view,
  traceX,
  onFunctions,
  onView,
  onTrace,
}: {
  functions: CalcFunction[];
  angle: AngleMode;
  view: View;
  traceX: number | null;
  onFunctions: (next: CalcFunction[]) => void;
  onView: (next: View) => void;
  onTrace: (x: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [curves, setCurves] = useState<PlotPoint[][]>([]);
  const [note, setNote] = useState("Numeriek zoeken vindt niet gegarandeerd alle oplossingen.");
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [shade, setShade] = useState(false);
  const [bounds, setBounds] = useState({ a: "0", b: "1" });
  const [at, setAt] = useState("0");
  const [leftIndex, setLeftIndex] = useState(0);
  const [rightIndex, setRightIndex] = useState(1);
  const drag = useRef<{ x: number; y: number; view: View; moved: boolean } | null>(null);

  const active = functions.map((fn, index) => ({ ...fn, index })).filter((fn) => fn.expression.trim());
  const leftFn = functions[leftIndex]?.expression.trim() ? { ...functions[leftIndex], index: leftIndex } : active[0];
  const rightFn = functions[rightIndex]?.expression.trim() ? { ...functions[rightIndex], index: rightIndex } : active.find((fn) => fn.index !== leftFn?.index) ?? active[0];

  useEffect(() => {
    let cancel = false;
    const exprs = functions.map((fn) => (fn.visible ? fn.expression : ""));
    const handle = window.setTimeout(() => {
      sampleCurves(exprs, view.xmin, view.xmax, angle)
        .then((points) => {
          if (!cancel) setCurves(points);
        })
        .catch(() => {
          if (!cancel) setCurves([]);
        });
    }, 80);
    return () => {
      cancel = true;
      window.clearTimeout(handle);
    };
  }, [functions, view.xmin, view.xmax, angle]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    const xPx = (x: number) => ((x - view.xmin) / (view.xmax - view.xmin)) * width;
    const yPx = (y: number) => height - ((y - view.ymin) / (view.ymax - view.ymin)) * height;
    ctx.strokeStyle = "#e4eef2";
    ctx.lineWidth = 1;
    ctx.font = "12px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = "#5d717c";
    for (const tick of ticks(view.xmin, view.xmax)) {
      const x = xPx(tick);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
      ctx.fillText(plain(tick), x + 4, height - 6);
    }
    for (const tick of ticks(view.ymin, view.ymax)) {
      const y = yPx(tick);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
      ctx.fillText(plain(tick), 6, y - 4);
    }
    ctx.strokeStyle = "#1c2b33";
    ctx.lineWidth = 1.4;
    const yAxis = xPx(0);
    const xAxis = yPx(0);
    if (yAxis >= 0 && yAxis <= width) {
      ctx.beginPath();
      ctx.moveTo(yAxis, 0);
      ctx.lineTo(yAxis, height);
      ctx.stroke();
    }
    if (xAxis >= 0 && xAxis <= height) {
      ctx.beginPath();
      ctx.moveTo(0, xAxis);
      ctx.lineTo(width, xAxis);
      ctx.stroke();
    }
    if (shade && leftFn) {
      const a = readNumber(bounds.a);
      const b = readNumber(bounds.b);
      const curve = curves[leftFn.index] ?? [];
      if (a !== null && b !== null) {
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        const slice = curve.filter((point) => point.x >= lo && point.x <= hi);
        for (const segment of plotSegments(slice, view.ymin, view.ymax)) {
          if (segment.length < 2) continue;
          ctx.beginPath();
          ctx.moveTo(xPx(segment[0].x), yPx(0));
          for (const point of segment) ctx.lineTo(xPx(point.x), yPx(point.y));
          ctx.lineTo(xPx(segment[segment.length - 1].x), yPx(0));
          ctx.closePath();
          ctx.fillStyle = "rgb(50 126 158 / 0.18)";
          ctx.fill();
        }
      }
    }
    functions.forEach((fn, index) => {
      if (!fn.visible) return;
      const segments: Segment[] = plotSegments(curves[index] ?? [], view.ymin, view.ymax);
      ctx.strokeStyle = fn.color;
      ctx.lineWidth = 2.4;
      ctx.lineJoin = "round";
      for (const segment of segments) {
        if (segment.length < 2) continue;
        ctx.beginPath();
        segment.forEach((point, i) => {
          const x = xPx(point.x);
          const y = yPx(point.y);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }
    });
    for (const marker of markers) {
      ctx.fillStyle = marker.color;
      ctx.beginPath();
      ctx.arc(xPx(marker.x), yPx(marker.y), 5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (traceX !== null) {
      ctx.strokeStyle = "#9a4510";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(xPx(traceX), 0);
      ctx.lineTo(xPx(traceX), height);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [bounds.a, bounds.b, curves, functions, leftFn, markers, shade, traceX, view]);

  function pointerView(clientX: number, clientY: number): { x: number; y: number } | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = view.xmin + ((clientX - rect.left) / rect.width) * (view.xmax - view.xmin);
    const y = view.ymax - ((clientY - rect.top) / rect.height) * (view.ymax - view.ymin);
    return { x, y };
  }

  function updateFunction(index: number, patch: Partial<CalcFunction>) {
    onFunctions(functions.map((fn, i) => (i === index ? { ...fn, ...patch } : fn)));
  }

  function runZeros() {
    if (!leftFn) {
      setNote("Vul eerst een functie in.");
      return;
    }
    const found = findZeros(leftFn.expression, view.xmin, view.xmax, angle);
    setMarkers(found.points.map((point) => ({ ...point, color: leftFn.color, label: "nulpunt" })));
    setNote(found.points.length ? found.points.map((point) => `(${plain(point.x)}, ${plain(point.y)})`).join(" · ") + " — " + found.note : found.note);
  }

  function runCuts() {
    if (!leftFn || !rightFn || leftFn.index === rightFn.index) {
      setNote("Kies twee verschillende functies.");
      return;
    }
    const found = findIntersections(leftFn.expression, rightFn.expression, view.xmin, view.xmax, angle);
    setMarkers(found.points.map((point) => ({ ...point, color: "#1c2b33", label: "snijpunt" })));
    setNote(found.points.length ? found.points.map((point) => `(${plain(point.x)}, ${plain(point.y)})`).join(" · ") + " — " + found.note : found.note);
  }

  function runExtrema() {
    if (!leftFn) return;
    const found = findExtrema(leftFn.expression, view.xmin, view.xmax, angle);
    setMarkers(found.points.map((point) => ({ x: point.x, y: point.y, color: point.kind === "minimum" ? "#1F7A4D" : "#C2414A", label: point.kind })));
    setNote(found.points.length ? found.points.map((point) => `${point.kind} (${plain(point.x)}, ${plain(point.y)})`).join(" · ") + " — " + found.note : found.note);
  }

  function runDerivative() {
    if (!leftFn) return;
    const x = readNumber(at);
    if (x === null) {
      setNote("Vul een geldige x in.");
      return;
    }
    const slope = derivativeAt(leftFn.expression, x, angle);
    if (!slope.ok) {
      setNote(slope.error);
      return;
    }
    const point = evaluate(leftFn.expression, { angle, x });
    setMarkers([{ x, y: point.ok ? point.value : 0, color: leftFn.color, label: "afgeleide" }]);
    setNote(`Afgeleide in x = ${plain(x)} is ongeveer ${formatNumber(slope.value)}. Dit is een numerieke benadering.`);
    onTrace(x);
  }

  function runIntegral() {
    if (!leftFn) return;
    const a = readNumber(bounds.a);
    const b = readNumber(bounds.b);
    if (a === null || b === null) {
      setNote("Vul twee grenzen in.");
      return;
    }
    const area = integrate(leftFn.expression, a, b, angle);
    if (!area.ok) {
      setNote(area.error);
      return;
    }
    if (area.unreliable) {
      setShade(false);
      setNote("Dit interval bevat een onderbreking. De integraal is dan niet betrouwbaar, dus er staat geen getal.");
      return;
    }
    setNote(`Integraal van ${plain(a)} tot ${plain(b)} is ongeveer ${formatNumber(area.value)}. Dit is een numerieke benadering.`);
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-soft">
        <canvas
          ref={canvasRef}
          className="h-72 w-full touch-none bg-white sm:h-80 lg:h-[28rem]"
          aria-label="Grafiek. Sleep om te verschuiven. Tik om een x-waarde te lezen."
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, y: event.clientY, view, moved: false };
          }}
          onPointerMove={(event) => {
            const start = drag.current;
            if (!start) return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (Math.abs(dx) + Math.abs(dy) > 3) start.moved = true;
            const rect = event.currentTarget.getBoundingClientRect();
            const spanX = start.view.xmax - start.view.xmin;
            const spanY = start.view.ymax - start.view.ymin;
            onView({
              xmin: start.view.xmin - (dx / rect.width) * spanX,
              xmax: start.view.xmax - (dx / rect.width) * spanX,
              ymin: start.view.ymin + (dy / rect.height) * spanY,
              ymax: start.view.ymax + (dy / rect.height) * spanY,
            });
          }}
          onPointerUp={(event) => {
            const start = drag.current;
            drag.current = null;
            if (start && !start.moved) {
              const point = pointerView(event.clientX, event.clientY);
              if (point) onTrace(point.x);
            }
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={tool} onClick={() => onView(zoom(view, 0.8))}>Inzoomen</button>
        <button type="button" className={tool} onClick={() => onView(zoom(view, 1.25))}>Uitzoomen</button>
        <button type="button" className={tool} onClick={() => onView({ xmin: -10, xmax: 10, ymin: -10, ymax: 10 })}>Standaardvenster</button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Field label="x min" value={view.xmin} onCommit={(xmin) => onView({ ...view, xmin })} />
        <Field label="x max" value={view.xmax} onCommit={(xmax) => onView({ ...view, xmax })} />
        <Field label="y min" value={view.ymin} onCommit={(ymin) => onView({ ...view, ymin })} />
        <Field label="y max" value={view.ymax} onCommit={(ymax) => onView({ ...view, ymax })} />
      </div>
      <ul className="flex flex-col gap-2">
        {functions.map((fn, index) => {
          const problem = lintExpression(fn.expression);
          return (
            <li key={fn.color} className="flex items-start gap-2">
              <button
                type="button"
                aria-pressed={fn.visible}
                aria-label={fn.visible ? `Functie ${index + 1} verbergen` : `Functie ${index + 1} tonen`}
                onClick={() => updateFunction(index, { visible: !fn.visible })}
                className="mt-2 size-11 shrink-0 rounded-xl border border-line"
                style={{ background: fn.visible ? fn.color : "transparent", boxShadow: `inset 0 0 0 3px ${fn.color}` }}
              />
              <label className="min-w-0 flex-1">
                <span className="text-xs font-semibold text-muted">y{index + 1}</span>
                <input
                  value={fn.expression}
                  onChange={(event) => updateFunction(index, { expression: event.target.value })}
                  placeholder="bijvoorbeeld x^2-4"
                  className={field}
                  aria-label={`Functie y${index + 1}`}
                />
                {problem ? <span className="mt-1 block text-sm text-danger">{problem}</span> : null}
              </label>
            </li>
          );
        })}
      </ul>
      <div className="rounded-3xl border border-line bg-surface p-3">
        <p className="text-sm font-semibold">Onderzoek in het huidige venster</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Select label="Functie" value={leftFn?.index ?? 0} options={active} onChange={setLeftIndex} />
          <Select label="Tweede functie" value={rightFn?.index ?? 0} options={active} onChange={setRightIndex} />
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className={tool} onClick={runZeros}>Nulpunten</button>
          <button type="button" className={tool} onClick={runCuts}>Snijpunten</button>
          <button type="button" className={tool} onClick={runExtrema}>Min en max</button>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <label className="text-xs font-semibold text-muted">
            Afgeleide bij x
            <span className="mt-1 flex gap-2">
              <input value={at} onChange={(event) => setAt(event.target.value)} className={field} inputMode="decimal" />
              <button type="button" className={tool} onClick={runDerivative}>Bereken</button>
            </span>
          </label>
          <label className="text-xs font-semibold text-muted">
            Integraal van / tot
            <span className="mt-1 flex gap-2">
              <input value={bounds.a} onChange={(event) => setBounds({ ...bounds, a: event.target.value })} className={field} inputMode="decimal" aria-label="Ondergrens" />
              <input value={bounds.b} onChange={(event) => setBounds({ ...bounds, b: event.target.value })} className={field} inputMode="decimal" aria-label="Bovengrens" />
              <button type="button" className={tool} onClick={runIntegral}>Bereken</button>
            </span>
          </label>
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={shade} onChange={(event) => setShade(event.target.checked)} className="size-5" />
          Toon het oppervlak tussen de grafiek en de x-as
        </label>
        <p className="mt-2 text-sm text-ink">{note}</p>
      </div>
    </div>
  );
}

function Field({ label, value, onCommit }: { label: string; value: number; onCommit: (value: number) => void }) {
  const [text, setText] = useState(plain(value));
  useEffect(() => setText(plain(value)), [value]);
  return (
    <label className="text-xs font-semibold text-muted">
      {label}
      <input
        value={text}
        inputMode="decimal"
        onChange={(event) => setText(event.target.value)}
        onBlur={() => {
          const next = readNumber(text);
          if (next === null) setText(plain(value));
          else onCommit(next);
        }}
        className={`${field} mt-1`}
      />
    </label>
  );
}

function Select({ label, value, options, onChange }: { label: string; value: number; options: { index: number; expression: string }[]; onChange: (index: number) => void }) {
  return (
    <label className="text-xs font-semibold text-muted">
      {label}
      <select value={value} onChange={(event) => onChange(Number(event.target.value))} className={`${field} mt-1`}>
        {options.length === 0 ? <option value={0}>Geen functie</option> : null}
        {options.map((option) => (
          <option key={option.index} value={option.index}>y{option.index + 1}: {option.expression}</option>
        ))}
      </select>
    </label>
  );
}

const field = "h-11 w-full min-w-0 rounded-xl border border-line bg-white px-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ihh-blue";
const tool = "h-11 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ihh-blue";

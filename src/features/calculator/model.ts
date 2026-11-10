import type { AngleMode, Answer } from "@/features/calculator/engine";

export const CALC_COLORS = ["#327E9E", "#F08B33", "#1F7A4D", "#6D4EA3", "#C2414A", "#0F6E8C"] as const;

export type CalcTab = "rekenen" | "grafiek" | "tabel" | "statistiek";

export type CalcFunction = {
  expression: string;
  color: string;
  visible: boolean;
};

export type HistoryItem = {
  expression: string;
  display: string;
  approximate: boolean;
  answer: Answer;
};

export type CalcBody = {
  angle: AngleMode;
  expression: string;
  history: HistoryItem[];
  functions: CalcFunction[];
  window: { xmin: number; xmax: number; ymin: number; ymax: number };
  table: { start: number; step: number };
  statsText: string;
  fit: "none" | "line" | "quad";
  tab: CalcTab;
};

export type StoredWorkspace = {
  revision: number;
  updatedAt: number;
  body: CalcBody;
};

const MAX_JSON = 48_000;

export function emptyBody(): CalcBody {
  return {
    angle: "deg",
    expression: "",
    history: [],
    functions: CALC_COLORS.map((color) => ({ expression: "", color, visible: true })),
    window: { xmin: -10, xmax: 10, ymin: -10, ymax: 10 },
    table: { start: 0, step: 1 },
    statsText: "",
    fit: "none",
    tab: "rekenen",
  };
}

export function mayUseCalculator(flags: { student: boolean; teacher: boolean; staff: boolean; guardian: boolean }): boolean {
  if (flags.student || flags.teacher || flags.staff) return true;
  if (flags.guardian) return false;
  return true;
}

export function isBlank(body: CalcBody): boolean {
  return body.expression.trim() === ""
    && body.history.length === 0
    && body.functions.every((fn) => fn.expression.trim() === "")
    && body.statsText.trim() === "";
}

export function pickWorkspace(input: {
  userId: string;
  server: (StoredWorkspace & { userId?: string }) | null;
  local: (StoredWorkspace & { userId: string }) | null;
}): { source: "server" | "local" | "empty"; workspace: StoredWorkspace } {
  const local = input.local && input.local.userId === input.userId ? input.local : null;
  const server = input.server;
  if (!server && !local) return { source: "empty", workspace: { revision: 0, updatedAt: 0, body: emptyBody() } };
  if (server && !local) return { source: "server", workspace: server };
  if (!server && local) return { source: "local", workspace: local };
  if (!server || !local) return { source: "empty", workspace: { revision: 0, updatedAt: 0, body: emptyBody() } };
  if (isBlank(local.body) && !isBlank(server.body)) return { source: "server", workspace: server };
  if (local.updatedAt > server.updatedAt && local.revision >= server.revision && !isBlank(local.body)) {
    return { source: "local", workspace: local };
  }
  return { source: "server", workspace: server };
}

function finite(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function clip(text: unknown, max: number): string {
  return typeof text === "string" ? text.slice(0, max) : "";
}

export function sanitizeBody(input: unknown): CalcBody | { error: string } {
  if (!input || typeof input !== "object") return { error: "De werkruimte is ongeldig." };
  const raw = input as Record<string, unknown>;
  const base = emptyBody();
  const angle = raw.angle === "rad" ? "rad" : "deg";
  const historyRaw = Array.isArray(raw.history) ? raw.history.slice(0, 40) : [];
  const history: HistoryItem[] = [];
  for (const item of historyRaw) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const answer = row.answer as Record<string, unknown> | undefined;
    const value = answer && typeof answer.value === "number" && Number.isFinite(answer.value) ? answer.value : null;
    if (value === null) continue;
    const exactRaw = answer?.exact as Record<string, unknown> | null | undefined;
    const exact = exactRaw && typeof exactRaw.n === "string" && typeof exactRaw.d === "string" && /^-?\d+$/.test(exactRaw.n) && /^\d+$/.test(exactRaw.d)
      ? { n: exactRaw.n.slice(0, 40), d: exactRaw.d.slice(0, 40) }
      : null;
    history.push({
      expression: clip(row.expression, 400),
      display: clip(row.display, 80),
      approximate: row.approximate !== false,
      answer: { value, exact },
    });
  }
  const fnRaw = Array.isArray(raw.functions) ? raw.functions : [];
  const functions = base.functions.map((fn, index) => {
    const row = fnRaw[index] as Record<string, unknown> | undefined;
    return {
      expression: clip(row?.expression, 300),
      color: CALC_COLORS[index],
      visible: row?.visible !== false,
    };
  });
  const win = raw.window && typeof raw.window === "object" ? raw.window as Record<string, unknown> : {};
  let xmin = finite(win.xmin, -10);
  let xmax = finite(win.xmax, 10);
  let ymin = finite(win.ymin, -10);
  let ymax = finite(win.ymax, 10);
  if (!(xmax > xmin)) {
    xmin = -10;
    xmax = 10;
  }
  if (!(ymax > ymin)) {
    ymin = -10;
    ymax = 10;
  }
  const spanX = xmax - xmin;
  const spanY = ymax - ymin;
  if (spanX < 1e-6 || spanX > 1e6 || spanY < 1e-6 || spanY > 1e6) return { error: "Dat grafiekvenster is te klein of te groot." };
  const table = raw.table && typeof raw.table === "object" ? raw.table as Record<string, unknown> : {};
  const step = finite(table.step, 1);
  const tab = raw.tab === "grafiek" || raw.tab === "tabel" || raw.tab === "statistiek" || raw.tab === "rekenen" ? raw.tab : "rekenen";
  const body: CalcBody = {
    angle,
    expression: clip(raw.expression, 400),
    history,
    functions,
    window: { xmin, xmax, ymin, ymax },
    table: { start: finite(table.start, 0), step: step === 0 ? 1 : step },
    statsText: clip(raw.statsText, 8000),
    fit: raw.fit === "line" || raw.fit === "quad" ? raw.fit : "none",
    tab,
  };
  if (JSON.stringify(body).length > MAX_JSON) return { error: "De werkruimte is te groot." };
  return body;
}

export function localKey(userId: string): string {
  return `klopt-calc-v1:${userId}`;
}

export function clampView(view: { xmin: number; xmax: number; ymin: number; ymax: number }) {
  const axis = (min: number, max: number) => {
    if (!Number.isFinite(min) || !Number.isFinite(max) || !(max > min)) return [-10, 10] as const;
    const span = max - min;
    if (span < 1e-4) {
      const mid = (min + max) / 2;
      return [mid - 5e-5, mid + 5e-5] as const;
    }
    if (span > 1e6) {
      const mid = (min + max) / 2;
      return [mid - 5e5, mid + 5e5] as const;
    }
    return [min, max] as const;
  };
  const [xmin, xmax] = axis(view.xmin, view.xmax);
  const [ymin, ymax] = axis(view.ymin, view.ymax);
  return { xmin, xmax, ymin, ymax };
}

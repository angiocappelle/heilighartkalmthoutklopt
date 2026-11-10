import { emptyBody, type CalcBody } from "../calculator/model.ts";

export const EXAM_PRESETS = ["wetenschappelijk", "grafisch"] as const;
export type ExamPreset = (typeof EXAM_PRESETS)[number];

/** Recente hartslag. Langer zwijgen is "verbinding onzeker", geen fraudebewijs. */
export const SEEN_MS = 25_000;

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function validCode(code: string): boolean {
  return /^[A-HJ-NP-Z2-9]{6}$/.test(code);
}

export function makeCode(random: () => number = Math.random): string {
  let code = "";
  for (let i = 0; i < 6; i += 1) code += ALPHABET[Math.floor(random() * ALPHABET.length)] ?? "A";
  return code;
}

export function cleanTitle(value: unknown): string {
  if (typeof value !== "string") throw new Error("Geef de toets een titel.");
  const title = value.trim().replace(/\s+/g, " ");
  if (title.length < 2 || title.length > 80) throw new Error("De titel is 2 tot 80 tekens.");
  return title;
}

export function cleanDuration(value: unknown): number {
  const minutes = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(minutes) || minutes < 10 || minutes > 240) throw new Error("Kies een duur tussen 10 en 240 minuten.");
  return minutes;
}

export function cleanPreset(value: unknown): ExamPreset {
  if (value === "wetenschappelijk" || value === "grafisch") return value;
  throw new Error("Kies wetenschappelijk of grafisch.");
}

/**
 * Alleen een beëindigde sessie geeft leerlingen weer vrij.
 * De geplande eindtijd en de klok van het toestel doen dat niet.
 */
export function lockHolds(status: "active" | "ended", _nowMs: number, _plannedEndMs: number): boolean {
  return status === "active";
}

export type LiveStatus = "wacht" | "aan" | "onzeker" | "klaar";

export function liveStatus(input: { done: boolean; lastSeen: number | null; now: number }): LiveStatus {
  if (input.done) return "klaar";
  if (input.lastSeen == null) return "wacht";
  if (input.now - input.lastSeen <= SEEN_MS) return "aan";
  return "onzeker";
}

export function statusLabel(status: LiveStatus): string {
  if (status === "wacht") return "Nog niet aangesloten";
  if (status === "aan") return "Aangesloten";
  if (status === "onzeker") return "Verbinding onzeker";
  return "Afgerond";
}

export function mayJoin(input: { codeOk: boolean; onRoster: boolean; sessionActive: boolean }): boolean {
  return input.codeOk && input.onRoster && input.sessionActive;
}

/** Een vlag van de browser geeft nooit beheerrechten. */
export function mayEnd(input: { actorId: string; ownerId: string; isAdmin: boolean; clientSaysAdmin?: boolean }): boolean {
  if (input.clientSaysAdmin && !input.isAdmin && input.actorId !== input.ownerId) return false;
  return input.isAdmin || input.actorId === input.ownerId;
}

export function mayStart(input: { isAdmin: boolean; teachesClass: boolean; clientSaysAdmin?: boolean }): boolean {
  if (input.clientSaysAdmin && !input.isAdmin && !input.teachesClass) return false;
  return input.isAdmin || input.teachesClass;
}

export type ExamAction = "platform" | "exam" | "end" | "start";

/**
 * Tijdens een actieve deelname is alles dicht, behalve toetsfuncties die
 * zelf op de toetsbaan zitten. Een leerling kan de toets niet beëindigen.
 */
export function decideAccess(input: {
  locked: boolean;
  lane: boolean;
  isTeacher: boolean;
  isAdmin: boolean;
  ownsSession: boolean;
  action: ExamAction;
  clientSaysAdmin?: boolean;
}): "allow" | "deny" {
  if (!input.locked) {
    if (input.action === "end") return mayEnd({ actorId: input.ownsSession ? "owner" : "other", ownerId: "owner", isAdmin: input.isAdmin, clientSaysAdmin: input.clientSaysAdmin }) ? "allow" : "deny";
    if (input.action === "start") return mayStart({ isAdmin: input.isAdmin, teachesClass: input.isTeacher, clientSaysAdmin: input.clientSaysAdmin }) ? "allow" : "deny";
    return "allow";
  }
  if (input.action === "exam" && input.lane) return "allow";
  return "deny";
}

export function overlapMessage(rows: { name: string; title: string }[]): string {
  const shown = rows.slice(0, 5).map((row) => `${row.name} (${row.title})`).join(", ");
  const more = rows.length > 5 ? ` en ${rows.length - 5} anderen` : "";
  return `Deze leerlingen zitten al in een toets: ${shown}${more}. Beëindig die toets eerst.`;
}

export function examStorageKey(userId: string, sessionId: string): string {
  return `klopt-exam-v1:${userId}:${sessionId}`;
}

export function isForeignExamKey(key: string, userId: string): boolean {
  return key.startsWith("klopt-exam-v1:") && !key.startsWith(`klopt-exam-v1:${userId}:`);
}

export function presetAllows(preset: ExamPreset): { graph: boolean; table: boolean; stats: boolean } {
  if (preset === "grafisch") return { graph: true, table: true, stats: true };
  return { graph: false, table: false, stats: false };
}

/** Wetenschappelijk bewaart geen grafiek, tabel of statistiek. */
export function applyPreset(body: CalcBody, preset: ExamPreset): CalcBody {
  if (preset === "grafisch") return body;
  const blank = emptyBody();
  return {
    ...body,
    tab: "rekenen",
    functions: blank.functions,
    statsText: "",
    fit: "none",
    window: blank.window,
    table: blank.table,
  };
}

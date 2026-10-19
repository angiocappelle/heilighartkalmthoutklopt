export type UntisRow = {
  line: number;
  className: string;
  teacherCode: string;
  subject: string;
  room: string;
  day: number;
  period: number;
};

export type UntisIssue = { line: number; message: string };

const dayNames: Record<string, number> = {
  ma: 1, mo: 1, maandag: 1, monday: 1, montag: 1,
  di: 2, tu: 2, dinsdag: 2, tuesday: 2, dienstag: 2,
  wo: 3, we: 3, woensdag: 3, wednesday: 3, mittwoch: 3,
  do: 4, th: 4, donderdag: 4, thursday: 4, donnerstag: 4,
  vr: 5, fr: 5, vrijdag: 5, friday: 5, freitag: 5,
};

/** Untis GPU001, CSV met koppen, of een eenvoudig les-XML. Dag 1 = maandag. */
export function parseUntis(raw: string): { rows: UntisRow[]; issues: UntisIssue[] } {
  const text = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!text) return { rows: [], issues: [{ line: 0, message: "Het bestand is leeg." }] };
  if (text.startsWith("<")) return parseXml(text);
  const lines = text.split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
  const header = lines[0]?.toLowerCase() ?? "";
  if (/(klas|klasse|class)/.test(header) && /(dag|tag|day)/.test(header) && /(uur|stunde|period|hour)/.test(header)) {
    return parseTable(lines);
  }
  return parseGpu(lines);
}

function parseGpu(lines: string[]): { rows: UntisRow[]; issues: UntisIssue[] } {
  const rows: UntisRow[] = [];
  const issues: UntisIssue[] = [];
  lines.forEach((line, index) => {
    const sep = line.includes(";") && !line.includes(",") ? ";" : ",";
    const fields = splitCsv(line, sep);
    pushLesson(rows, issues, index + 1, {
      className: fields[1] ?? "",
      teacherCode: fields[2] ?? "",
      subject: fields[3] ?? "",
      room: fields[4] ?? "",
      day: fields[5] ?? "",
      period: fields[6] ?? "",
    });
  });
  return { rows, issues };
}

function parseTable(lines: string[]): { rows: UntisRow[]; issues: UntisIssue[] } {
  const sep = lines[0].includes(";") ? ";" : ",";
  const head = splitCsv(lines[0], sep).map((cell) => fold(cell));
  const at = (aliases: string[]) => head.findIndex((cell) => aliases.includes(cell));
  const classAt = at(["klas", "klasse", "class", "klasgroep"]);
  const teacherAt = at(["leerkracht", "leraar", "leraarcode", "teacher", "lehrer", "afkorting", "code"]);
  const subjectAt = at(["vak", "fach", "subject", "course"]);
  const roomAt = at(["lokaal", "lokaalcode", "raum", "room"]);
  const dayAt = at(["dag", "tag", "day"]);
  const periodAt = at(["lesuur", "uur", "stunde", "period", "hour", "lesuur"]);
  const rows: UntisRow[] = [];
  const issues: UntisIssue[] = [];
  if (classAt < 0 || dayAt < 0 || periodAt < 0) {
    return { rows, issues: [{ line: 1, message: "De koppen moeten klas, dag en lesuur bevatten." }] };
  }
  lines.slice(1).forEach((line, index) => {
    const fields = splitCsv(line, sep);
    pushLesson(rows, issues, index + 2, {
      className: fields[classAt] ?? "",
      teacherCode: teacherAt >= 0 ? fields[teacherAt] ?? "" : "",
      subject: subjectAt >= 0 ? fields[subjectAt] ?? "" : "",
      room: roomAt >= 0 ? fields[roomAt] ?? "" : "",
      day: fields[dayAt] ?? "",
      period: fields[periodAt] ?? "",
    });
  });
  return { rows, issues };
}

function parseXml(text: string): { rows: UntisRow[]; issues: UntisIssue[] } {
  const rows: UntisRow[] = [];
  const issues: UntisIssue[] = [];
  const tags = text.match(/<lesson\b[^>]*>/gi) ?? [];
  if (tags.length === 0) return { rows, issues: [{ line: 0, message: "Geen <lesson>-regels in het XML-bestand." }] };
  tags.forEach((tag, index) => {
    pushLesson(rows, issues, index + 1, {
      className: attr(tag, "class") || attr(tag, "klasse"),
      teacherCode: attr(tag, "teacher") || attr(tag, "lehrer"),
      subject: attr(tag, "subject") || attr(tag, "fach"),
      room: attr(tag, "room") || attr(tag, "raum"),
      day: attr(tag, "day") || attr(tag, "tag"),
      period: attr(tag, "period") || attr(tag, "stunde"),
    });
  });
  return { rows, issues };
}

function pushLesson(
  rows: UntisRow[],
  issues: UntisIssue[],
  line: number,
  input: { className: string; teacherCode: string; subject: string; room: string; day: string; period: string },
) {
  const classes = input.className.split("~").map((part) => part.trim()).filter(Boolean);
  const day = dayOf(input.day);
  const period = Number(input.period);
  if (classes.length === 0 || !input.subject.trim()) {
    issues.push({ line, message: "Klas of vak ontbreekt." });
    return;
  }
  if (!day) {
    issues.push({ line, message: "Dag is ongeldig. Gebruik 1 tot 5 (maandag = 1)." });
    return;
  }
  if (!Number.isInteger(period) || period < 1 || period > 12) {
    issues.push({ line, message: "Lesuur moet tussen 1 en 12 liggen." });
    return;
  }
  for (const className of classes) {
    rows.push({
      line,
      className,
      teacherCode: input.teacherCode.split("~")[0]?.trim() ?? "",
      subject: input.subject.trim(),
      room: input.room.trim(),
      day,
      period,
    });
  }
}

function dayOf(value: string): number | null {
  const clean = fold(value);
  if (!clean) return null;
  if (/^[1-5]$/.test(clean)) return Number(clean);
  return dayNames[clean] ?? null;
}

function attr(tag: string, name: string): string {
  const match = tag.match(new RegExp(`${name}="([^"]*)"`, "i"));
  return match?.[1]?.trim() ?? "";
}

function fold(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

function splitCsv(line: string, sep: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else quoted = !quoted;
    } else if (char === sep && !quoted) {
      out.push(cur.trim());
      cur = "";
    } else cur += char;
  }
  out.push(cur.trim());
  return out;
}

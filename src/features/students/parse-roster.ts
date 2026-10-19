import type { ImportRow } from "@/features/students/types";

export type ParsedRoster = {
  rows: ImportRow[];
  errors: string[];
};

const HEADER: Record<string, "firstName" | "lastName" | "fullName" | "className" | "studentNumber"> = {
  voornaam: "firstName",
  achternaam: "lastName",
  familienaam: "lastName",
  naam: "fullName",
  klas: "className",
  klascode: "className",
  klasgroep: "className",
  leerlingnummer: "studentNumber",
  stamnummer: "studentNumber",
  nummer: "studentNumber",
  firstname: "firstName",
  lastname: "lastName",
  class: "className",
};

function normHeader(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z]/g, "");
}

function parseCsv(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, "");
  const first = source.split(/\r?\n/).find((line) => line.trim()) ?? "";
  const delimiter = (first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === delimiter) {
      row.push(cell.trim());
      cell = "";
    } else if (char === "\n") {
      row.push(cell.trim());
      if (row.some((part) => part.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") {
      cell += char;
    }
  }
  row.push(cell.trim());
  if (row.some((part) => part.length > 0)) rows.push(row);
  return rows;
}

function splitFullName(value: string): { firstName: string; lastName: string } | null {
  const parts = value.trim().split(/\s+/);
  if (parts.length < 2) return null;
  return { firstName: parts.slice(0, -1).join(" "), lastName: parts.at(-1) ?? "" };
}

export function rowsToRoster(matrix: string[][]): ParsedRoster {
  const errors: string[] = [];
  if (matrix.length === 0) return { rows: [], errors: ["Het bestand is leeg."] };

  const headerCells = matrix[0].map(normHeader);
  const mapped = headerCells.map((cell) => HEADER[cell]);
  const hasHeader = mapped.some(Boolean);
  const data = hasHeader ? matrix.slice(1) : matrix;
  const rows: ImportRow[] = [];

  data.forEach((line, index) => {
    const lineNo = index + (hasHeader ? 2 : 1);
    let firstName = "";
    let lastName = "";
    let className = "";
    let studentNumber = "";

    if (hasHeader) {
      mapped.forEach((field, column) => {
        const value = line[column]?.trim() ?? "";
        if (field === "firstName") firstName = value;
        if (field === "lastName") lastName = value;
        if (field === "className") className = value;
        if (field === "studentNumber") studentNumber = value;
        if (field === "fullName") {
          const split = splitFullName(value);
          if (split) {
            firstName = split.firstName;
            lastName = split.lastName;
          }
        }
      });
    } else {
      firstName = line[0]?.trim() ?? "";
      lastName = line[1]?.trim() ?? "";
      className = line[2]?.trim() ?? "";
      studentNumber = line[3]?.trim() ?? "";
      if (!lastName) {
        const split = splitFullName(firstName);
        if (split) {
          firstName = split.firstName;
          lastName = split.lastName;
        }
      }
    }

    if (!firstName && !lastName && !className && !studentNumber) return;
    if (!firstName || !lastName) {
      errors.push(`Rij ${lineNo}: voornaam en achternaam zijn verplicht.`);
      return;
    }
    if (firstName.length > 80 || lastName.length > 80 || className.length > 20 || studentNumber.length > 32) {
      errors.push(`Rij ${lineNo}: een veld is te lang.`);
      return;
    }
    rows.push({ firstName, lastName, className, studentNumber });
  });

  if (rows.length > 2000) {
    return { rows: [], errors: ["Maximaal 2000 leerlingen per bestand."] };
  }
  if (rows.length === 0 && errors.length === 0) {
    errors.push("Geen leerlingen gevonden. Gebruik de kolommen voornaam, achternaam, klas en leerlingnummer.");
  }
  return { rows, errors };
}

export function parseCsvRoster(text: string): ParsedRoster {
  return rowsToRoster(parseCsv(text));
}

export async function parseRosterFile(file: File): Promise<ParsedRoster> {
  if (file.size > 1_500_000) return { rows: [], errors: ["Het bestand is te groot (maximaal 1,5 MB)."] };
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) {
    const XLSX = await import("xlsx");
    const book = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const sheet = book.Sheets[book.SheetNames[0]];
    if (!sheet) return { rows: [], errors: ["Het werkblad is leeg."] };
    const matrix = XLSX.utils.sheet_to_json<(string | number | null)[]>(sheet, { header: 1, raw: false });
    return rowsToRoster(matrix.map((line) => line.map((cell) => (cell == null ? "" : String(cell)))));
  }
  return parseCsvRoster(await file.text());
}

export function rosterTemplate(): string {
  return "voornaam;achternaam;klas;leerlingnummer\n";
}

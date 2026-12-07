/** Lesuren van Instituut Heilig Hart, zoals in het Untis-rooster. */
export const bells: Record<number, { start: string; end: string }> = {
  1: { start: "08:25", end: "09:15" },
  2: { start: "09:15", end: "10:05" },
  3: { start: "10:20", end: "11:10" },
  4: { start: "11:10", end: "12:00" },
  5: { start: "12:50", end: "13:40" },
  6: { start: "13:40", end: "14:30" },
  7: { start: "14:40", end: "15:30" },
  8: { start: "15:40", end: "16:30" },
  9: { start: "16:30", end: "17:20" },
};

export const pauseBefore: Record<number, string> = {
  3: "Speeltijd · 10:05–10:20",
  5: "Middag · 12:00–12:50",
  7: "Pauze · 14:30–14:40",
};

export function brusselsToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(now);
}

export function dayAfter(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, date));
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

export function isPastDay(day: string, today: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && day < today;
}

export type ParentSeat = {
  email: string;
  name: string;
  child: string;
  className: string;
  studentId: string;
  booked: boolean;
};

export type ParentLetter = {
  email: string;
  name: string;
  children: string[];
  waiting: string[];
};

export function parentLetters(rows: ParentSeat[]): ParentLetter[] {
  const byMail = new Map<string, ParentLetter>();
  for (const row of rows) {
    const email = row.email.trim().toLowerCase();
    if (!email.includes("@") || email.length > 120) continue;
    let letter = byMail.get(email);
    if (!letter) {
      letter = { email, name: row.name.trim() || "daar", children: [], waiting: [] };
      byMail.set(email, letter);
    }
    const child = row.className ? `${row.child} (${row.className})` : row.child;
    if (!letter.children.includes(child)) letter.children.push(child);
    if (!row.booked && !letter.waiting.includes(child)) letter.waiting.push(child);
  }
  return [...byMail.values()];
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&" + "amp;")
    .replaceAll("<", "&" + "lt;")
    .replaceAll(">", "&" + "gt;")
    .replaceAll('"', "&" + "quot;");
}

export function contactMail(
  kind: "open" | "remind",
  letter: ParentLetter,
  evening: { title: string; occursOn: string; startsAt: string; endsAt: string },
  link: string,
): { subject: string; text: string; html: string } {
  const who = letter.name || "daar";
  const when = `${evening.occursOn} van ${evening.startsAt} tot ${evening.endsAt}`;
  const kids = (kind === "remind" ? letter.waiting : letter.children).join(", ");
  const subject = kind === "open" ? `Oudercontact: kies een uur (${evening.occursOn})` : `Herinnering oudercontact ${evening.occursOn}`;
  const lead = kind === "open"
    ? `Je kunt een uur kiezen voor het oudercontact "${evening.title}" op ${when}.`
    : `Voor ${kids} staat nog geen uur op het oudercontact "${evening.title}" van ${when}.`;
  const text = `Dag ${who}\n\n${lead}\n\nKies je moment op Klopt:\n${link}\n\nInstituut Heilig Hart`;
  const html = `<p>Dag ${escapeHtml(who)}</p><p>${escapeHtml(lead)}</p><p><a href="${escapeHtml(link)}">Kies je moment op Klopt</a></p><p>Instituut Heilig Hart</p>`;
  return { subject, text, html };
}

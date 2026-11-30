import { open, seal } from "@/lib/secret-box.server";

export type JoinTicket = { email: string; name: string; oid: string };

export function sealTicket(input: JoinTicket): string {
  return seal(JSON.stringify({ ...input, exp: Date.now() + 30 * 60 * 1000 }));
}

export function readTicket(ticket: string): JoinTicket | null {
  if (!ticket.startsWith("enc1:") || ticket.length > 2000) return null;
  const raw = open(ticket);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { email?: string; name?: string; oid?: string; exp?: number };
    const email = String(parsed.email ?? "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return {
      email,
      name: String(parsed.name ?? "").replace(/[<>]/g, "").slice(0, 80),
      oid: String(parsed.oid ?? "").slice(0, 120),
    };
  } catch {
    return null;
  }
}

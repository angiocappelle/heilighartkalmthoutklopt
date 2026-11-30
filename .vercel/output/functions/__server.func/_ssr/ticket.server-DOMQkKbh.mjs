import { n as seal, t as open } from "./secret-box.server-e0yx-AYX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ticket.server-DOMQkKbh.js
function sealTicket(input) {
	return seal(JSON.stringify({
		...input,
		exp: Date.now() + 18e5
	}));
}
function readTicket(ticket) {
	if (!ticket.startsWith("enc1:") || ticket.length > 2e3) return null;
	const raw = open(ticket);
	if (!raw) return null;
	try {
		const parsed = JSON.parse(raw);
		const email = String(parsed.email ?? "").trim().toLowerCase();
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
		if (!parsed.exp || parsed.exp < Date.now()) return null;
		return {
			email,
			name: String(parsed.name ?? "").replace(/[<>]/g, "").slice(0, 80),
			oid: String(parsed.oid ?? "").slice(0, 120)
		};
	} catch {
		return null;
	}
}
//#endregion
export { readTicket, sealTicket };

import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
//#region node_modules/.nitro/vite/services/ssr/assets/secret-box.server-e0yx-AYX.js
var secret_box_server_e0yx_AYX_exports = /* @__PURE__ */ __exportAll({
	n: () => seal,
	r: () => secret_box_server_exports,
	t: () => open
});
var secret_box_server_exports = /* @__PURE__ */ __exportAll$1({
	open: () => open,
	seal: () => seal
});
function material() {
	const fromEnv = process.env.BETTER_AUTH_SECRET?.trim();
	if (fromEnv) return fromEnv;
	throw new Error("BETTER_AUTH_SECRET ontbreekt. Zonder die sleutel zijn versleutelde gegevens na een herstart onleesbaar.");
}
function key() {
	return createHash("sha256").update(`klopt-secret:${material()}`).digest();
}
/** Encrypt a secret for the database. Empty stays empty. Already sealed stays sealed. */
function seal(plain) {
	if (!plain || plain.startsWith("enc1:")) return plain;
	const iv = randomBytes(12);
	const cipher = createCipheriv("aes-256-gcm", key(), iv);
	const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
	const tag = cipher.getAuthTag();
	return `enc1:${iv.toString("base64url")}.${tag.toString("base64url")}.${body.toString("base64url")}`;
}
/** Decrypt. Old plaintext rows still read. A broken seal becomes empty so it can be typed again. */
function open(stored) {
	if (!stored || !stored.startsWith("enc1:")) return stored;
	const parts = stored.slice(5).split(".");
	if (parts.length !== 3) return "";
	try {
		const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(parts[0], "base64url"));
		decipher.setAuthTag(Buffer.from(parts[1], "base64url"));
		return Buffer.concat([decipher.update(Buffer.from(parts[2], "base64url")), decipher.final()]).toString("utf8");
	} catch {
		return "";
	}
}
//#endregion
export { seal as n, secret_box_server_e0yx_AYX_exports as r, open as t };

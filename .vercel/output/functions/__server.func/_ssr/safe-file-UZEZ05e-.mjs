//#region node_modules/.nitro/vite/services/ssr/assets/safe-file-UZEZ05e-.js
var maxBytes = 10485760;
var allowed = {
	pdf: "application/pdf",
	jpg: "image/jpeg",
	jpeg: "image/jpeg",
	png: "image/png",
	webp: "image/webp",
	docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
	txt: "text/plain",
	csv: "text/csv",
	zip: "application/zip"
};
var refused = /* @__PURE__ */ new Set([
	"html",
	"htm",
	"svg",
	"js",
	"exe"
]);
function extensionOf(name) {
	const base = name.split(/[/\\]/).pop() ?? name;
	const dot = base.lastIndexOf(".");
	if (dot < 1 || dot === base.length - 1) return "";
	return base.slice(dot + 1).toLowerCase();
}
function mimeOf(value) {
	return value.toLowerCase().split(";")[0]?.trim() ?? "";
}
function decodedSize(raw) {
	const padding = raw.endsWith("==") ? 2 : raw.endsWith("=") ? 1 : 0;
	return Math.floor(raw.length * 3 / 4) - padding;
}
/** Allowlisted school attachment. Throws a Dutch error for size, extension or type. */
function assertSafeUpload(name, mime, rawBase64) {
	const cleanName = name.trim().replace(/[\\/]/g, "").slice(0, 140) || "bijlage";
	const ext = extensionOf(cleanName);
	if (refused.has(ext)) throw new Error("Dit bestandstype is niet toegelaten.");
	const expected = allowed[ext];
	if (!expected) throw new Error("Dit bestandstype is niet toegelaten. Gebruik pdf, jpg, png, webp, docx, xlsx, pptx, txt, csv of zip.");
	if (mimeOf(mime) !== expected) throw new Error("Dit bestandstype is niet toegelaten.");
	if (decodedSize(rawBase64) > maxBytes) throw new Error("Het bestand is te groot (maximaal 10 MB).");
	return {
		name: cleanName,
		mime: expected,
		content: rawBase64
	};
}
/** Report logo: PNG, JPEG or WebP data URL only. No SVG. */
function assertReportLogo(value) {
	const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=\s]+)$/.exec(value);
	if (!match) throw new Error("Het logo moet een PNG-, JPEG- of WebP-afbeelding zijn.");
	const body = match[2].replace(/\s/g, "");
	if (decodedSize(body) > 2097152 || value.length > 3e6) throw new Error("Het logo is te groot.");
	return `data:${match[1]};base64,${body}`;
}
//#endregion
export { assertSafeUpload as n, assertReportLogo as t };

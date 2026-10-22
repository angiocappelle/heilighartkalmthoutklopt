//#region node_modules/.nitro/vite/services/ssr/assets/clean-html-qKkoUu3d.js
var tag = new RegExp(`<\\/?(b|strong|i|em|u|br|p|ul|ol|li|div)\\s*\\/?>`, "gi");
/** Keep only plain formatting tags. Everything else becomes text, so a message cannot run code. */
function cleanHtml(value) {
	const source = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
	let html = "";
	let last = 0;
	for (const match of source.matchAll(tag)) {
		const index = match.index ?? 0;
		html += source.slice(last, index).replace(/</g, "<");
		const name = match[1].toLowerCase();
		const closing = match[0].startsWith("</");
		html += closing ? `</${name}>` : name === "br" ? "<br>" : `<${name}>`;
		last = index + match[0].length;
	}
	html += source.slice(last).replace(/</g, "<");
	return html;
}
//#endregion
export { cleanHtml as t };

//#region node_modules/.nitro/vite/services/ssr/assets/path-KKs89Cs1.js
/** Outlook-aanmelding: gekend, nog in wachtrij, of een nieuwe aanvraag. */
function outlookPath(known, pending) {
	if (known) return "in";
	if (pending) return "wait";
	return "ask";
}
//#endregion
export { outlookPath };

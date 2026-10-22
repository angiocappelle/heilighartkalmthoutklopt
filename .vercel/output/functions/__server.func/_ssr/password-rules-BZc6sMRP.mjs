import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/password-rules-BZc6sMRP.js
var password_rules_BZc6sMRP_exports = /* @__PURE__ */ __exportAll({
	n: () => password_rules_exports,
	t: () => passwordProblem
});
var password_rules_exports = /* @__PURE__ */ __exportAll$1({ passwordProblem: () => passwordProblem });
/** Shared by the signup form and the server, so a short password cannot slip past the page. */
function passwordProblem(value) {
	if (value.length < 10 || value.length > 200 || !/[A-Za-z]/.test(value) || !/\d/.test(value)) return "Kies minstens 10 tekens, met een letter en een cijfer.";
	return null;
}
//#endregion
export { password_rules_BZc6sMRP_exports as n, passwordProblem as t };

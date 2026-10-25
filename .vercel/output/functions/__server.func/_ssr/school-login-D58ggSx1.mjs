//#region node_modules/.nitro/vite/services/ssr/assets/school-login-D58ggSx1.js
/**
* School password login is separate from the automatic Grok viewer session.
* The viewer session would otherwise skip the aanmeldscherm and land staff
* straight on the authenticator. The cookie is only a signal that this browser
* finished email + password; the session still has to be a real credential
* account or the gate keeps its own session.
*/
var SCHOOL_LOGIN_COOKIE = "klopt_school";
function schoolLoginCookieValue(cookieHeader) {
	const match = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${SCHOOL_LOGIN_COOKIE}=`));
	if (!match) return "";
	try {
		return decodeURIComponent(match.slice(13));
	} catch {
		return "";
	}
}
var keptProviders = /* @__PURE__ */ new Set(["credential", "microsoft"]);
function keepsSchoolPasswordSession(cookieHeader, accounts) {
	if (schoolLoginCookieValue(cookieHeader) !== "1") return false;
	return accounts.some((account) => keptProviders.has(account.providerId));
}
function hasSchoolLogin() {
	if (typeof document === "undefined") return false;
	return schoolLoginCookieValue(document.cookie) === "1";
}
function markSchoolLogin() {
	if (typeof document === "undefined") return;
	const secure = window.location.protocol === "https:" ? "; Secure" : "";
	document.cookie = `${SCHOOL_LOGIN_COOKIE}=1; Path=/; Max-Age=2592000; SameSite=Lax${secure}`;
}
function clearSchoolLogin() {
	if (typeof document === "undefined") return;
	const secure = window.location.protocol === "https:" ? "; Secure" : "";
	document.cookie = `${SCHOOL_LOGIN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}
//#endregion
export { markSchoolLogin as a, keepsSchoolPasswordSession as i, clearSchoolLogin as n, hasSchoolLogin as r, SCHOOL_LOGIN_COOKIE as t };

//#region node_modules/.nitro/vite/services/ssr/assets/access-policy-CzhOAdQH.js
var privileged = /* @__PURE__ */ new Set([
	"beheerder",
	"secretariaat",
	"directie"
]);
function mustVerifyEmail(person) {
	if (person.teacher) return true;
	return privileged.has(person.duty);
}
function mustUseMfa(person) {
	return mustVerifyEmail(person);
}
function emailAccepted(input) {
	return input.verified || input.microsoft;
}
/** Beschermde functies. Aanmelden, de startpagina en het profiel blijven open. */
function protectedDecision(input) {
	if (mustVerifyEmail(input.person) && !emailAccepted(input)) return {
		ok: false,
		kind: "email",
		message: "Bevestig eerst je schoolmail in je profiel. Microsoft 365 telt als bevestigd adres. Je blijft aangemeld."
	};
	if (!mustUseMfa(input.person)) return { ok: true };
	if (input.microsoft) return { ok: true };
	if (!input.enrolled) return {
		ok: false,
		kind: "mfa-setup",
		message: "Stel eerst de authenticator in via je profiel. Je blijft aangemeld. Punten, zorg, rapporten en beheer blijven dicht tot dat klaar is."
	};
	if (!input.sessionFresh) return {
		ok: false,
		kind: "mfa-code",
		message: "Vul de code uit je authenticator in. Die blijft 4 uur geldig op dit toestel."
	};
	return { ok: true };
}
/** Bestaande beheerder blijft. Alleen een lege installatie krijgt de eigenaar als beheerder. */
function ownerInstall(hasRole) {
	return hasRole ? "keep" : "grant";
}
function loginBlocked(failures) {
	return failures >= 8;
}
function loginBlockMessage() {
	return "Dit wachtwoord klopte te vaak niet. Wacht 15 minuten, of vraag een nieuw wachtwoord. Je account blijft bestaan.";
}
function codeFailure(attemptsSoFar) {
	const next = attemptsSoFar + 1;
	if (next >= 8) return {
		lockCode: true,
		message: "Te veel verkeerde codes. Vraag een nieuwe mail. Je account is niet geblokkeerd."
	};
	return {
		lockCode: false,
		message: `Die code klopt niet. Je kunt het nog ${8 - next} keer proberen. Je account blijft bestaan.`
	};
}
//#endregion
export { mustUseMfa as a, protectedDecision as c, loginBlocked as i, emailAccepted as n, mustVerifyEmail as o, loginBlockMessage as r, ownerInstall as s, codeFailure as t };

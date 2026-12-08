import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { G as KeyRound, R as LogIn } from "../_libs/lucide-react.mjs";
import { r as Input, t as Button } from "./input-BRNOis38.mjs";
import { O as setPasswordFromMail, n as OutlookSignIn, t as HeadingMark } from "./outlook-sign-in-CQ8kfMwK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-CPIvzbTD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Login() {
	const [token, setToken] = (0, import_react.useState)("");
	const [ready, setReady] = (0, import_react.useState)(false);
	const [email, setEmail] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setToken(new URLSearchParams(window.location.search).get("token") ?? "");
		setReady(true);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-screen place-items-center bg-page px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm rounded-3xl border border-line bg-surface p-6 shadow-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/logo-ihh.png",
					alt: "Instituut Heilig Hart. Klopt voor jou.",
					className: "mx-auto mb-4 h-28 w-auto"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
					icon: token ? KeyRound : LogIn,
					children: token ? "Nieuw wachtwoord" : "Aanmelden"
				}),
				!token ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "De eerste keer bevestig je je schoolmail met een code als de school die stuurt. Leerkrachten, het secretariaat en beheerders vullen daarna een code uit hun authenticator in. Leerlingen en ouders slaan die extra stap over."
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5",
					children: !ready ? null : token ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResetForm, {
						token,
						onDone: (address) => {
							setEmail(address);
							setToken("");
							window.history.replaceState({}, "", "/login");
						}
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, {
						callbackURL: "/profiel",
						initialEmail: email,
						justSet: Boolean(email)
					})
				})
			]
		})
	});
}
function ResetForm({ token, onDone }) {
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			if (password.length < 10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
				setError("Kies minstens 10 tekens, met een letter en een cijfer.");
				return;
			}
			if (password !== confirm) {
				setError("De twee wachtwoorden verschillen.");
				return;
			}
			setBusy(true);
			setError(null);
			setPasswordFromMail({ data: {
				token,
				password
			} }).then((result) => onDone(result.email)).catch((caught) => setError(caught instanceof Error ? caught.message : "Het lukte niet.")).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Kies zelf een wachtwoord van minstens 10 tekens, met een letter en een cijfer. Deze knop werkt één keer. Daarna meld je aan."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Nieuw wachtwoord",
				type: "password",
				autoComplete: "new-password",
				value: password,
				onChange: (event) => setPassword(event.target.value),
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Herhaal het wachtwoord",
				type: "password",
				autoComplete: "new-password",
				value: confirm,
				onChange: (event) => setConfirm(event.target.value),
				required: true
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				loading: busy,
				children: "Wachtwoord instellen"
			})
		]
	});
}
//#endregion
export { Login as component };

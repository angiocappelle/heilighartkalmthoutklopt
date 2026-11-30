import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { o as readJoinTicket, s as sendJoinRequest } from "./api-Dv5T-4Jd.mjs";
import { r as Input, t as Button } from "./input-Dol_2MCQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/aanvraag-KOb2K4hk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function JoinAsk() {
	const [ticket, setTicket] = (0, import_react.useState)("");
	const [waiting, setWaiting] = (0, import_react.useState)(false);
	const [email, setEmail] = (0, import_react.useState)("");
	const [firstName, setFirstName] = (0, import_react.useState)("");
	const [lastName, setLastName] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("leerling");
	const [classHint, setClassHint] = (0, import_react.useState)("");
	const [done, setDone] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const params = new URLSearchParams(window.location.search);
		const value = params.get("ticket") ?? "";
		if (params.get("wacht") === "1" || value === "wacht") {
			setWaiting(true);
			setReady(true);
			return;
		}
		setTicket(value);
		readJoinTicket({ data: value }).then((view) => {
			if (!view) {
				setError("Deze Outlook-aanmelding is verlopen. Meld opnieuw aan via Outlook.");
				return;
			}
			if ("waiting" in view) {
				setWaiting(true);
				return;
			}
			setEmail(view.email);
			if (view.pending) setDone(true);
			const parts = view.name.split(" ").filter(Boolean);
			setFirstName(parts[0] ?? "");
			setLastName(parts.slice(1).join(" "));
		}).catch(() => setError("De aanvraag kon niet geladen worden.")).finally(() => setReady(true));
	}, []);
	if (!ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-screen place-items-center bg-page px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "Laden…"
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-screen place-items-center bg-page px-4 py-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/logo-ihh.png",
					alt: "Instituut Heilig Hart. Klopt voor jou.",
					className: "mx-auto mb-4 h-24 w-auto"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight",
					children: waiting || done ? "Nog geen toegang" : "Gegevens voor de school"
				}),
				waiting || done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Je Outlook-adres staat nog niet als leerling of leerkracht in Klopt. Een beheerder voegt je toe in de juiste klas. Daarna krijg je een welkomstmail. Tot dan kom je het platform niet in."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 flex flex-col gap-3",
					onSubmit: (event) => {
						event.preventDefault();
						setBusy(true);
						setError(null);
						sendJoinRequest({ data: {
							ticket,
							firstName,
							lastName,
							kind,
							classHint
						} }).then(() => setDone(true)).catch((caught) => setError(caught instanceof Error ? caught.message : "Het lukte niet.")).finally(() => setBusy(false));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Dit Outlook-adres staat nog niet in de school. Vul je gegevens in. Je krijgt pas toegang als een beheerder je toevoegt. Daarna komt de welkomstmail vanzelf."
						}),
						email ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: email
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Voornaam",
							value: firstName,
							onChange: (event) => setFirstName(event.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Achternaam",
							value: lastName,
							onChange: (event) => setLastName(event.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex flex-col gap-1 text-sm font-medium",
							children: ["Ik ben", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: kind,
								onChange: (event) => setKind(event.target.value === "leerkracht" ? "leerkracht" : "leerling"),
								className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "leerling",
									children: "Leerling"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "leerkracht",
									children: "Leerkracht"
								})]
							})]
						}),
						kind === "leerling" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Klas",
							value: classHint,
							onChange: (event) => setClassHint(event.target.value),
							placeholder: "3MT",
							required: true
						}) : null,
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-danger",
							children: error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							children: "Aanvraag versturen"
						})
					]
				}),
				error && (waiting || done) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-danger",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: "mt-4 inline-flex text-sm font-semibold text-ihh-blue",
					children: "Terug naar aanmelden"
				})
			]
		})
	});
}
//#endregion
export { JoinAsk as component };

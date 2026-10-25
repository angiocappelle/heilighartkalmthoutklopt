import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-iRBCdEIk.mjs";
import { i as OutlookSignIn, r as Input, t as Button } from "./input-jRjdoGh1.mjs";
import { b as useCurrentUserState, n as PlatformShell, r as SignInGate } from "./shell-BDtZrosI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/page-D37Z9LE9.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var kinds = /* @__PURE__ */ new Set([
	"lokaal",
	"kar",
	"materiaal"
]);
var slots = /* @__PURE__ */ new Set([
	"voormiddag",
	"namiddag",
	"hele dag"
]);
var devices = /* @__PURE__ */ new Set([
	"iPad",
	"Beamer",
	"Laptop",
	"MacBook",
	"Ander",
	"Werkman",
	"Secretariaat"
]);
var statuses = /* @__PURE__ */ new Set([
	"open",
	"bezig",
	"opgelost"
]);
var desks = /* @__PURE__ */ new Set([
	"ict",
	"werkman",
	"secretariaat"
]);
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
}
function day(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Kies een datum.");
	return value;
}
var getReservations = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("65bb3519d66b9f492555992f1338589e2d5df015f8a2f905e444bf31da06ca95"));
var saveBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const itemId = plain(input.itemId, 80);
	const slot = plain(input.slot, 20);
	if (!itemId) throw new Error("Kies wat je reserveert.");
	if (!slots.has(slot)) throw new Error("Kies voormiddag, namiddag of de hele dag.");
	return {
		itemId,
		date: day(input.date),
		slot,
		note: plain(input.note, 200)
	};
}).handler(createSsrRpc("9210f3d9ef0ba96ea0c4a52b56772c8a4fdde0d1d395e09faf23ec5d6234bf05"));
var cancelBooking = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	const clean = plain(id, 80);
	if (clean.length < 8) throw new Error("Reservatie ontbreekt.");
	return clean;
}).handler(createSsrRpc("a50d1f6dc25eaeacacc9755c5b9db84e4ad618bc07d4c9cb85bbf5add4400246"));
var addBookable = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const kind = plain(input.kind, 20);
	const name = plain(input.name, 80);
	if (!kinds.has(kind)) throw new Error("Kies lokaal, kar of materiaal.");
	if (name.length < 2) throw new Error("De naam is te kort.");
	return {
		kind,
		name,
		detail: plain(input.detail, 120)
	};
}).handler(createSsrRpc("e1322950f100f297c5cdde712231144826431ac60ad76395fa0bff693b92580a"));
var saveBookable = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input.id, 80);
	const name = plain(input.name, 80);
	if (id.length < 2) throw new Error("Kies een lokaal.");
	if (name.length < 2) throw new Error("De naam is te kort.");
	return {
		id,
		name,
		detail: plain(input.detail, 120)
	};
}).handler(createSsrRpc("0ea7044b28dd0d3b18559a184188ae0622238ab728562e211fe34eb850d74f12"));
var removeBookable = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	const clean = plain(id, 80);
	if (clean.length < 2) throw new Error("Kies een lokaal.");
	return clean;
}).handler(createSsrRpc("1d44cd6449c1dba3bbff23ac4ab6c989bcd0ef24e9964ac70ce589f3c6093fc4"));
var saveTicket = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const desk = plain(input.desk, 20) || "ict";
	if (!desks.has(desk)) throw new Error("Kies ICT, de werkman of het secretariaat.");
	const problem = plain(input.problem, 800);
	const place = plain(input.place, 80);
	if (problem.length < 4) throw new Error(desk === "secretariaat" ? "Schrijf kort wat je vraagt." : "Schrijf kort wat er mis is.");
	if (desk === "werkman" && place.length < 2) throw new Error("Zeg in welk lokaal het is.");
	let device = plain(input.device, 40);
	if (desk === "werkman") device = "Werkman";
	if (desk === "secretariaat") device = "Secretariaat";
	if (desk === "ict" && !devices.has(device)) throw new Error("Kies iPad, beamer, laptop of ander.");
	return {
		desk,
		device,
		place,
		problem
	};
}).handler(createSsrRpc("4cf845373e410d698a828ea22b732b7aa6a444866abc9119f603fea118d21bac"));
var setTicketStatus = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input.id, 80);
	const status = plain(input.status, 20);
	if (id.length < 8) throw new Error("Melding ontbreekt.");
	if (!statuses.has(status)) throw new Error("Kies open, bezig of opgelost.");
	return {
		id,
		status
	};
}).handler(createSsrRpc("af4f1f657062a0105cc2a9c6a8e7b90a6a905c369283f0038e6a24b0bd12af78"));
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
var kindLabel = {
	lokaal: "Lokaal",
	kar: "Kar",
	materiaal: "Materiaal"
};
function ReservationsPage() {
	const { isPending } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Desk, {})
	}) });
}
function SignedOut() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex max-w-md flex-col gap-4 px-4 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
				children: "Reservaties"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan om een lokaal te reserveren of een kapot toestel te melden."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/reservaties" })
		]
	});
}
function Desk() {
	const [home, setHome] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	function load() {
		getReservations().then(setHome).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	if (!home) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-5xl px-4 py-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-2xl bg-chip" })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-5xl flex-col gap-4 px-3 py-4 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-ihh-blue",
				children: "Reservaties"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
				children: "ICT, werkman en secretariaat"
			})] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IctDesk, {
				home,
				onDone: load,
				onError: setError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequestDesk, {
				home,
				desk: "werkman",
				title: "Werkman",
				hint: "Wat is er stuk, en in welk lokaal?",
				onDone: load,
				onError: setError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequestDesk, {
				home,
				desk: "secretariaat",
				title: "Secretariaat",
				hint: "Een vraag of een aanvraag voor het secretariaat.",
				onDone: load,
				onError: setError
			})
		]
	});
}
function pick(items, pattern) {
	return items.filter((item) => pattern.test(`${item.id} ${item.name}`));
}
function IctDesk({ home, onDone, onError }) {
	const rooms = home.items.filter((item) => item.kind === "lokaal");
	const ipads = pick(home.items, /ipad/i);
	const macs = pick(home.items, /mac/i);
	const [soort, setSoort] = (0, import_react.useState)("lokaal");
	const [roomId, setRoomId] = (0, import_react.useState)(rooms[0]?.id ?? "");
	const [date, setDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [slot, setSlot] = (0, import_react.useState)("voormiddag");
	const [note, setNote] = (0, import_react.useState)("");
	const [spot, setSpot] = (0, import_react.useState)("");
	const [device, setDevice] = (0, import_react.useState)("iPad");
	const [problem, setProblem] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const itemId = soort === "lokaal" ? roomId : soort === "ipad" ? ipads[0]?.id ?? "" : macs[0]?.id ?? "";
	const missing = soort === "lokaal" ? rooms.length === 0 : soort === "ipad" ? ipads.length === 0 : macs.length === 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "ICT"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Een lokaal, de iPads of de MacBooks. Bij een lokaal kies je welk lokaal."
			}),
			home.canBook ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 grid gap-3 sm:grid-cols-2",
				onSubmit: (event) => {
					event.preventDefault();
					if (!itemId) {
						onError(soort === "lokaal" ? "Kies een lokaal." : "Dat materiaal staat nog niet in de lijst.");
						return;
					}
					setBusy(true);
					saveBooking({ data: {
						itemId,
						date,
						slot,
						note
					} }).then(() => {
						setNote("");
						onDone();
					}).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium",
						children: ["Wat", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: soort,
							onChange: (event) => setSoort(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "lokaal",
									children: "Lokaal"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "ipad",
									children: "iPad"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "mac",
									children: "MacBooks"
								})
							]
						})]
					}),
					soort === "lokaal" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium",
						children: ["Lokaal", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: roomId,
							onChange: (event) => setRoomId(event.target.value),
							required: true,
							className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
							children: rooms.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: item.id,
								children: [item.name, item.detail ? ` · ${item.detail}` : ""]
							}, item.id))
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "self-end text-sm text-muted",
						children: soort === "ipad" ? ipads[0] ? `${ipads[0].name}${ipads[0].detail ? ` · ${ipads[0].detail}` : ""}` : "Nog geen iPad-kar." : macs[0] ? `${macs[0].name}${macs[0].detail ? ` · ${macs[0].detail}` : ""}` : "Nog geen MacBooks."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Datum",
						type: "date",
						value: date,
						onChange: (event) => setDate(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium",
						children: ["Wanneer", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: slot,
							onChange: (event) => setSlot(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "voormiddag",
									children: "Voormiddag"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "namiddag",
									children: "Namiddag"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "hele dag",
									children: "Hele dag"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Opmerking (niet verplicht)",
						value: note,
						onChange: (event) => setNote(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							disabled: missing,
							children: busy ? "Bezig…" : "Reserveren"
						})
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Leerlingen reserveren niet. Een kapot toestel melden kan hieronder."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					saveTicket({ data: {
						desk: "ict",
						device,
						place: spot,
						problem
					} }).then(() => {
						setProblem("");
						setSpot("");
						onDone();
					}).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "sm:col-span-2 text-sm font-semibold",
						children: "Toestel stuk"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium",
						children: ["Toestel", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: device,
							onChange: (event) => setDevice(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "iPad" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "MacBook" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Laptop" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Beamer" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Ander" })
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Waar staat het?",
						value: spot,
						onChange: (event) => setSpot(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium sm:col-span-2",
						children: ["Wat is er stuk?", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: problem,
							onChange: (event) => setProblem(event.target.value),
							required: true,
							className: "min-h-20 rounded-xl border border-line bg-surface px-3 py-2 font-normal"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "outline",
						loading: busy,
						children: "Melding sturen"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingList, {
				home,
				onDone,
				onError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TicketList, {
				home,
				desk: "ict",
				onDone,
				onError
			})
		]
	});
}
function RequestDesk({ home, desk, title, hint, onDone, onError }) {
	const rooms = home.items.filter((item) => item.kind === "lokaal");
	const [place, setPlace] = (0, import_react.useState)(desk === "werkman" ? rooms[0]?.name ?? "" : "");
	const [problem, setProblem] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: hint
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex flex-col gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					saveTicket({ data: {
						desk,
						place,
						problem
					} }).then(() => {
						setProblem("");
						onDone();
					}).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [
					desk === "werkman" ? rooms.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium",
						children: ["Lokaal", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: place,
							onChange: (event) => setPlace(event.target.value),
							required: true,
							className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
							children: rooms.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: item.name,
								children: [item.name, item.detail ? ` · ${item.detail}` : ""]
							}, item.id))
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Lokaal",
						value: place,
						onChange: (event) => setPlace(event.target.value),
						required: true
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium",
						children: [desk === "werkman" ? "Wat is er mis?" : "Aanvraag", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: problem,
							onChange: (event) => setProblem(event.target.value),
							required: true,
							className: "min-h-24 rounded-xl border border-line bg-surface px-3 py-2 font-normal"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						children: busy ? "Bezig…" : "Versturen"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TicketList, {
				home,
				desk,
				onDone,
				onError
			})
		]
	});
}
function BookingList({ home, onDone, onError }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "text-sm font-semibold",
			children: "Komende reservaties"
		}), home.bookings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted",
			children: "Nog niets gereserveerd."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 flex flex-col gap-2",
			children: home.bookings.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					item.date,
					" · ",
					item.slot,
					" · ",
					item.itemName,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block text-muted",
						children: [item.who, item.note ? ` · ${item.note}` : ""]
					})
				] }), item.mine || home.canManage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-sm font-medium text-ihh-blue",
					onClick: () => cancelBooking({ data: item.id }).then(onDone).catch((caught) => onError(errorText(caught))),
					children: "Annuleren"
				}) : null]
			}, item.id))
		})]
	});
}
function TicketList({ home, desk, onDone, onError }) {
	const tickets = home.tickets.filter((item) => item.desk === desk);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "text-sm font-semibold",
			children: home.canManage ? "Meldingen" : "Jouw meldingen"
		}), tickets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted",
			children: "Geen open meldingen."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 flex flex-col gap-2",
			children: tickets.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-xl bg-page px-3 py-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-medium",
						children: [
							item.device,
							item.place ? ` · ${item.place}` : "",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-normal text-muted",
								children: ["· ", item.status]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted",
						children: item.problem
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: [
							item.who,
							" · ",
							new Date(item.at).toLocaleString("nl-BE")
						]
					}),
					home.canManage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 flex gap-2",
						children: [
							"open",
							"bezig",
							"opgelost"
						].map((status) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-sm font-medium text-ihh-blue",
							onClick: () => setTicketStatus({ data: {
								id: item.id,
								status
							} }).then(onDone).catch((caught) => onError(errorText(caught))),
							children: status
						}, status))
					}) : null
				]
			}, item.id))
		})]
	});
}
function RoomsAdmin() {
	const [home, setHome] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [kind, setKind] = (0, import_react.useState)("lokaal");
	const [name, setName] = (0, import_react.useState)("");
	const [detail, setDetail] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	function load() {
		getReservations().then(setHome).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Lokalen en materiaal"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-2xl text-sm text-muted",
				children: "De naam is wat iemand kiest. De ondertitel staat erachter, bijvoorbeeld de verdieping of wat er in de kar zit. ICT gebruikt lokalen, de iPad-kar en de MacBooks."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			!home ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-3 h-24 animate-pulse rounded-xl bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-col gap-2",
				children: home.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoomRow, {
					item,
					onDone: load,
					onError: setError
				}, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-wrap items-end gap-2 border-t border-line pt-4",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					addBookable({ data: {
						kind,
						name,
						detail
					} }).then(() => {
						setName("");
						setDetail("");
						load();
					}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium",
						children: ["Soort", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: kind,
							onChange: (event) => setKind(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "lokaal",
									children: "Lokaal"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "kar",
									children: "Kar"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "materiaal",
									children: "Materiaal"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Naam",
						value: name,
						onChange: (event) => setName(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Ondertitel",
						value: detail,
						onChange: (event) => setDetail(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "outline",
						loading: busy,
						children: "Toevoegen"
					})
				]
			})
		]
	});
}
function RoomRow({ item, onDone, onError }) {
	const [name, setName] = (0, import_react.useState)(item.name);
	const [detail, setDetail] = (0, import_react.useState)(item.detail);
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "grid items-end gap-2 rounded-xl bg-page p-3 sm:grid-cols-[8rem_1fr_1fr_auto]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pb-2 text-sm text-muted",
				children: kindLabel[item.kind] ?? item.kind
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Naam",
				value: name,
				onChange: (event) => setName(event.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Ondertitel",
				value: detail,
				onChange: (event) => setDetail(event.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					loading: busy,
					onClick: () => {
						setBusy(true);
						saveBookable({ data: {
							id: item.id,
							name,
							detail
						} }).then(onDone).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
					},
					children: "Bewaren"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-sm font-medium text-ihh-orange",
					onClick: () => {
						removeBookable({ data: item.id }).then(onDone).catch((caught) => onError(errorText(caught)));
					},
					children: "Schrappen"
				})]
			})
		]
	});
}
//#endregion
export { RoomsAdmin as n, ReservationsPage as t };

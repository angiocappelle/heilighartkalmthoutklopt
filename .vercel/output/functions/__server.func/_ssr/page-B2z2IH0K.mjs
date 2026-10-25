import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-3qKb-xG7.mjs";
import { i as OutlookSignIn, r as Input, t as Button } from "./input-Dylnom8c.mjs";
import { S as useCurrentUserState, n as PlatformShell, r as SignInGate } from "./shell-fFRoR8qJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/page-B2z2IH0K.js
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
	const [note, setNote] = (0, import_react.useState)(null);
	function load() {
		getReservations().then(setHome).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	if (!home) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-xl px-4 py-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-2xl bg-chip" })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-xl flex-col gap-4 px-3 py-4 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ihh-blue",
					children: "Reservaties"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: "Aanvragen"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Kies eerst voor wie het is. Daarna reserveer je iets, of je meldt een probleem."
				})
			] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl bg-ok-soft px-3 py-2 text-sm text-ok",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ask, {
				home,
				onDone: (message) => {
					setNote(message);
					setError(null);
					load();
				},
				onError: (value) => {
					setNote(null);
					setError(value);
				}
			})
		]
	});
}
function pick(items, pattern) {
	return items.filter((item) => pattern.test(`${item.id} ${item.name}`));
}
function overlaps(booked, wanted) {
	return booked === "hele dag" || wanted === "hele dag" || booked === wanted;
}
function takenFor(home, itemId, date, slot) {
	return home.bookings.filter((item) => item.itemId === itemId && item.date === date && overlaps(item.slot, slot));
}
function nice(iso) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
	const [year, month, day] = iso.split("-");
	return `${day}/${month}/${year}`;
}
var slotLabel = {
	voormiddag: "Voormiddag",
	namiddag: "Namiddag",
	"hele dag": "Hele dag"
};
function Ask({ home, onDone, onError }) {
	const rooms = home.items.filter((item) => item.kind === "lokaal");
	const ipads = pick(home.items, /ipad/i);
	const macs = pick(home.items, /mac/i);
	const [who, setWho] = (0, import_react.useState)("ict");
	const [want, setWant] = (0, import_react.useState)(home.canBook ? "reserve" : "problem");
	const [soort, setSoort] = (0, import_react.useState)("lokaal");
	const [roomId, setRoomId] = (0, import_react.useState)(rooms[0]?.id ?? "");
	const [date, setDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [slot, setSlot] = (0, import_react.useState)("voormiddag");
	const [comment, setComment] = (0, import_react.useState)("");
	const [place, setPlace] = (0, import_react.useState)(rooms[0]?.name ?? "");
	const [device, setDevice] = (0, import_react.useState)("iPad");
	const [problem, setProblem] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const reserveOk = who === "ict" && home.canBook;
	const action = who === "ict" ? reserveOk ? want : "problem" : "problem";
	const itemId = soort === "lokaal" ? roomId : soort === "ipad" ? ipads[0]?.id ?? "" : macs[0]?.id ?? "";
	const chosen = home.items.find((item) => item.id === itemId);
	const clashes = action === "reserve" && itemId ? takenFor(home, itemId, date, slot) : [];
	const free = action === "reserve" && itemId ? clashes.length === 0 : false;
	function chooseWho(next) {
		setWho(next);
		if (next !== "ict") setWant("problem");
		if (next === "werkman") setPlace((current) => current || rooms[0]?.name || "");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm font-medium",
				children: ["Voor wie?", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: who,
					onChange: (event) => chooseWho(event.target.value),
					className: "h-12 rounded-xl border border-line bg-surface px-3 font-normal",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "ict",
							children: "ICT"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "werkman",
							children: "Werkman"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "secretariaat",
							children: "Secretariaat"
						})
					]
				})]
			}),
			who === "ict" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-3 flex flex-col gap-1 text-sm font-medium",
				children: ["Wat wil je doen?", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: action,
					onChange: (event) => setWant(event.target.value),
					className: "h-12 rounded-xl border border-line bg-surface px-3 font-normal",
					children: [home.canBook ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "reserve",
						children: "Reserveren"
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "problem",
						children: "Probleem melden"
					})]
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: who === "werkman" ? "Je meldt wat er stuk is, en in welk lokaal." : "Je stuurt een aanvraag naar het secretariaat."
			}),
			action === "reserve" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-col gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					if (!itemId) {
						onError(soort === "lokaal" ? "Kies een lokaal." : "Dat materiaal staat nog niet in de lijst.");
						return;
					}
					if (!free) {
						onError("Dat moment is niet vrij.");
						return;
					}
					setBusy(true);
					saveBooking({ data: {
						itemId,
						date,
						slot,
						note: comment
					} }).then(() => {
						setComment("");
						onDone(`${chosen?.name ?? "Gereserveerd"} is vastgelegd op ${nice(date)}, ${slotLabel[slot] ?? slot}.`);
					}).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium",
						children: ["Wat reserveer je?", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: soort,
							onChange: (event) => setSoort(event.target.value),
							className: "h-12 rounded-xl border border-line bg-surface px-3 font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "lokaal",
									children: "Een lokaal"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "ipad",
									children: "iPads"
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
						children: ["Welk lokaal?", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: roomId,
							onChange: (event) => setRoomId(event.target.value),
							required: true,
							className: "h-12 rounded-xl border border-line bg-surface px-3 font-normal",
							children: [rooms.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Nog geen lokalen"
							}) : null, rooms.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: item.id,
								children: [item.name, item.detail ? ` · ${item.detail}` : ""]
							}, item.id))]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: chosen ? `${chosen.name}${chosen.detail ? ` · ${chosen.detail}` : ""}` : soort === "ipad" ? "De iPad-kar staat nog niet in de lijst." : "De MacBooks staan nog niet in de lijst."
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
							className: "h-12 rounded-xl border border-line bg-surface px-3 font-normal",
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
					itemId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Availability, {
						home,
						itemId,
						date,
						slot
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Opmerking (niet verplicht)",
						value: comment,
						onChange: (event) => setComment(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						disabled: !itemId || !free,
						children: busy ? "Bezig…" : free ? "Reserveren" : "Niet vrij"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-col gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					saveTicket({ data: who === "ict" ? {
						desk: "ict",
						device,
						place,
						problem
					} : who === "werkman" ? {
						desk: "werkman",
						place,
						problem
					} : {
						desk: "secretariaat",
						problem
					} }).then(() => {
						setProblem("");
						onDone(who === "secretariaat" ? "Aanvraag verstuurd." : "Melding verstuurd.");
					}).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [
					who === "ict" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium",
						children: ["Toestel", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: device,
							onChange: (event) => setDevice(event.target.value),
							className: "h-12 rounded-xl border border-line bg-surface px-3 font-normal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "iPad" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "MacBook" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Laptop" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Beamer" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Ander" })
							]
						})]
					}) : null,
					who === "secretariaat" ? null : rooms.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium",
						children: ["Lokaal", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: place,
							onChange: (event) => setPlace(event.target.value),
							required: who === "werkman",
							className: "h-12 rounded-xl border border-line bg-surface px-3 font-normal",
							children: [who === "ict" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Niet in een lokaal"
							}) : null, rooms.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: item.name,
								children: [item.name, item.detail ? ` · ${item.detail}` : ""]
							}, item.id))]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Lokaal",
						value: place,
						onChange: (event) => setPlace(event.target.value),
						required: who === "werkman"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium",
						children: [who === "secretariaat" ? "Wat vraag je?" : "Wat is er mis?", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: problem,
							onChange: (event) => setProblem(event.target.value),
							required: true,
							className: "min-h-28 rounded-xl border border-line bg-surface px-3 py-2 font-normal"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						children: busy ? "Bezig…" : who === "secretariaat" ? "Aanvraag sturen" : "Probleem melden"
					})
				]
			}),
			who === "ict" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingList, {
				home,
				onDone: () => onDone("Reservatie geschrapt."),
				onError
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TicketList, {
				home,
				desk: who,
				onDone: () => onDone("Status bijgewerkt."),
				onError
			})
		]
	});
}
function Availability({ home, itemId, date, slot }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-page p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm font-semibold",
			children: [
				"Vrij op ",
				nice(date),
				"?"
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 flex flex-col gap-1",
			children: [
				"voormiddag",
				"namiddag",
				"hele dag"
			].map((moment) => {
				const hits = takenFor(home, itemId, date, moment);
				const on = moment === slot;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: `flex items-start justify-between gap-3 rounded-lg px-2 py-1.5 text-sm ${on ? "bg-surface" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: on ? "font-semibold" : "",
						children: slotLabel[moment]
					}), hits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-ok",
						children: "Vrij"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-right text-danger",
						children: hits.map((item) => item.who).join(", ")
					})]
				}, moment);
			})
		})]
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
					nice(item.date),
					" · ",
					slotLabel[item.slot] ?? item.slot,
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

import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-z3BQdFhC.mjs";
import { V as CalendarClock, n as Users, y as Lock } from "../_libs/lucide-react.mjs";
import { n as Input, t as Button } from "./input-CHcOzwuj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/board-DnyQVLAm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}
function day(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
function clock(value) {
	return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : "";
}
function minutesOf(value) {
	const [hour, minute] = value.split(":").map(Number);
	return hour * 60 + minute;
}
function grid(start, end, step) {
	const times = [];
	for (let cursor = minutesOf(start); cursor + step <= minutesOf(end); cursor += step) {
		const hour = Math.floor(cursor / 60);
		const minute = cursor % 60;
		times.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
	}
	return times;
}
var getContactDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e03bcc76268352ea2cd7a04c200e563e529bf9a558b978094a37a5fb6922af5a"));
var saveEvening = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 80);
	const occursOn = day(input.occursOn);
	const startsAt = clock(input.startsAt);
	const endsAt = clock(input.endsAt);
	const minutes = input.minutes === 10 ? 10 : 15;
	if (title.length < 2 || !occursOn || !startsAt || !endsAt || minutesOf(endsAt) <= minutesOf(startsAt)) throw new Error("Datum en uren kloppen niet.");
	if (grid(startsAt, endsAt, minutes).length === 0) throw new Error("In dat uur past geen gesprek.");
	return {
		title,
		occursOn,
		startsAt,
		endsAt,
		minutes
	};
}).handler(createSsrRpc("430174958793bb7d7eee36995f67fe768ec7a9df0a4685917be20c4d81c20351"));
var setEveningOpen = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: plain(input.id, 80),
	open: Boolean(input.open)
})).handler(createSsrRpc("bb38818c3512d74423b8f283a352c170097795f5621c02791681cc291656562c"));
var closeBlock = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const startsAt = clock(input.startsAt);
	const endsAt = clock(input.endsAt);
	if (!startsAt || !endsAt || minutesOf(endsAt) <= minutesOf(startsAt)) throw new Error("Dat blok klopt niet.");
	return {
		eveningId: plain(input.eveningId, 80),
		teacherId: plain(input.teacherId, 80),
		startsAt,
		endsAt
	};
}).handler(createSsrRpc("888db34203ecb5af4f98975cf8222187640632ff17fbc3817e00e9fcbcc99435"));
var openBlock = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(createSsrRpc("a66b5e612929a697724268628ab8916fbfd134965f51e79b8b438bedf0132b23"));
var bookContact = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const parentName = plain(input.parentName, 80);
	if (parentName.length < 2) throw new Error("Vul je naam in.");
	return {
		eveningId: plain(input.eveningId, 80),
		teacherId: plain(input.teacherId, 80),
		studentId: plain(input.studentId, 80),
		startsAt: clock(input.startsAt),
		parentName
	};
}).handler(createSsrRpc("d66259f02dabcc9767c498910e09289b9b3e5f042765ed357aa5b6fb276ee6a7"));
var cancelContact = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(createSsrRpc("99c5639dbdf3868eeba4e16ee3bd6988c117eafc4c043bd7590cb10445f8e90b"));
var askPause = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const startsAt = clock(input.startsAt);
	const endsAt = clock(input.endsAt);
	if (!startsAt || !endsAt || minutesOf(endsAt) <= minutesOf(startsAt)) throw new Error("Dat blok klopt niet.");
	return {
		eveningId: plain(input.eveningId, 80),
		startsAt,
		endsAt
	};
}).handler(createSsrRpc("1b27cf7ad340ead079575b1c6877b5f002cb8c82fb74a50c360e8396675ba0d4"));
var withdrawPause = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(createSsrRpc("9fc34dae32412ae7ed5c33bdfad13892b046a3ced02eb738a236041ca370aea0"));
var planPause = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(createSsrRpc("57e41738937e7fc780665230cce25126e0ebe3973a87ce4eec4ea1f5c63d89da"));
var declinePause = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(createSsrRpc("8583f20728689d226ccf09e2f32508a93340d2bd9f7610b47270f3bfe5162493"));
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function slotsOf(start, end, step) {
	const toMin = (value) => {
		const [hour, minute] = value.split(":").map(Number);
		return hour * 60 + minute;
	};
	const times = [];
	for (let cursor = toMin(start); cursor + step <= toMin(end); cursor += step) {
		const hour = Math.floor(cursor / 60);
		const minute = cursor % 60;
		times.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
	}
	return times;
}
function ContactBoard({ mode }) {
	const [view, setView] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	function load() {
		getContactDesk().then(setView).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	if (!view) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: error ?? "Laden…"
	});
	if (mode === "parent" && view.role !== "parent") return null;
	if (mode === "teacher" && view.role !== "teacher") return null;
	if (view.role === "teacher") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherSheet, {
		view,
		error,
		onChange: load,
		onError: setError
	});
	if (view.role === "parent") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParentSheet, {
		view,
		error,
		onChange: load,
		onError: setError
	});
	return null;
}
function ParentSheet({ view, error, onChange, onError }) {
	const [pick, setPick] = (0, import_react.useState)(null);
	const [name, setName] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const open = view.evenings.filter((evening) => evening.open);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "flex items-center gap-2 text-lg font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
					className: "size-5 text-ihh-blue",
					"aria-hidden": true
				}), "Afspraken maken"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Je ziet de leerkrachten van je kind. Klik een vrij uur, vul je naam in en leg de afspraak vast. Een grijs uur is een pauze of al bezet. Ongeveer 24 uur op voorhand staat de afspraak in het belletje."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			open.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-4 text-sm text-muted",
				children: "De school heeft het oudercontact nog niet opengezet."
			}) : null,
			view.rows.length === 0 && open.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Geen leerkracht gevonden voor de klas van je kind."
			}) : null,
			open.map((evening) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: evening.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							evening.occursOn,
							" · ",
							evening.startsAt,
							"–",
							evening.endsAt
						]
					}),
					view.rows.filter((row) => row.eveningId === evening.id).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium",
							children: [
								row.childName,
								" · ",
								row.teacherName
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 flex flex-wrap gap-1",
							children: row.times.map((time) => {
								const picked = pick?.eveningId === row.eveningId && pick.teacherId === row.teacherId && pick.studentId === row.childId && pick.at === time.at;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: time.state !== "free",
									"aria-pressed": picked,
									onClick: () => {
										setPick({
											eveningId: row.eveningId,
											teacherId: row.teacherId,
											studentId: row.childId,
											at: time.at,
											childName: row.childName,
											teacherName: row.teacherName
										});
										onError("");
									},
									className: `h-8 rounded-full px-3 text-xs font-medium ${picked ? "bg-ihh-orange text-ink" : time.state === "mine" ? "bg-ihh-blue text-white" : time.state === "free" ? "border border-line bg-surface hover:bg-ihh-blue-soft" : "bg-chip text-muted line-through"}`,
									children: time.at
								}, time.at);
							})
						})]
					}, `${row.childId}-${row.teacherId}`)),
					pick && pick.eveningId === evening.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 grid gap-2 rounded-xl bg-page p-3 sm:grid-cols-[1fr_auto]",
						onSubmit: (event) => {
							event.preventDefault();
							setBusy(true);
							bookContact({ data: {
								eveningId: pick.eveningId,
								teacherId: pick.teacherId,
								studentId: pick.studentId,
								startsAt: pick.at,
								parentName: name
							} }).then(() => {
								setPick(null);
								onChange();
							}).catch((caught) => onError(errorText(caught))).finally(() => setBusy(false));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-medium sm:col-span-2",
								children: [
									pick.at,
									" · ",
									pick.childName,
									" bij ",
									pick.teacherName
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Jouw naam",
								value: name,
								onChange: (event) => setName(event.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-end gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									loading: busy,
									children: "Afspraak vastleggen"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "ghost",
									onClick: () => setPick(null),
									children: "Annuleren"
								})]
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 flex flex-col gap-1",
						children: view.bookings.filter((item) => item.eveningId === evening.id).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								item.time,
								" · ",
								item.parentName || item.parents || "Jij",
								" · ",
								item.child,
								" bij ",
								item.teacher
							] }), item.canCancel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs font-medium text-ihh-blue",
								onClick: () => cancelContact({ data: item.id }).then(onChange).catch((caught) => onError(errorText(caught))),
								children: "Schrappen"
							}) : null]
						}, item.id))
					})
				]
			}, evening.id))
		]
	});
}
function TeacherSheet({ view, error, onChange, onError }) {
	const [startsAt, setStartsAt] = (0, import_react.useState)("18:00");
	const [endsAt, setEndsAt] = (0, import_react.useState)("18:30");
	const [eveningId, setEveningId] = (0, import_react.useState)(view.evenings[0]?.id ?? "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "flex items-center gap-2 text-lg font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarClock, {
					className: "size-5 text-ihh-blue",
					"aria-hidden": true
				}), "Mijn oudercontact"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Je ziet wie er geboekt heeft: uur, ouder en leerling. Een pauze vraag je aan. De administratie plant die in."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			view.evenings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-4 text-sm text-muted",
				children: "Je staat nog op geen oudercontact."
			}) : view.evenings.map((evening) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: evening.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							evening.occursOn,
							" · ",
							evening.startsAt,
							"–",
							evening.endsAt,
							evening.open ? " · open voor ouders" : " · nog niet open voor ouders"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlotCalendar, {
						evening,
						bookings: view.bookings.filter((item) => item.eveningId === evening.id),
						blocks: view.blocks.filter((item) => item.eveningId === evening.id)
					}),
					view.pauses.filter((item) => item.eveningId === evening.id).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 flex flex-col gap-1",
						children: view.pauses.filter((item) => item.eveningId === evening.id).map((pause) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted",
								children: [
									pause.status === "planned" ? "Pauze ingepland" : pause.status === "declined" ? "Niet ingepland" : "Pauze gevraagd",
									" van ",
									pause.startsAt,
									" tot ",
									pause.endsAt
								]
							}), pause.status === "open" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs font-medium text-ihh-blue",
								onClick: () => withdrawPause({ data: pause.id }).then(onChange).catch((caught) => onError(errorText(caught))),
								children: "Intrekken"
							}) : null]
						}, pause.id))
					}) : null
				]
			}, evening.id)),
			view.evenings.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-[1fr_auto_auto_auto]",
				onSubmit: (event) => {
					event.preventDefault();
					askPause({ data: {
						eveningId,
						startsAt,
						endsAt
					} }).then(onChange).catch((caught) => onError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold sm:col-span-4",
						children: "Pauze vragen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted sm:col-span-4",
						children: "Zelf een uur dichtdoen kan niet. De administratie plant de pauze, bijvoorbeeld een half uur."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Avond", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: eveningId,
							onChange: (event) => setEveningId(event.target.value),
							className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal",
							children: view.evenings.map((evening) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: evening.id,
								children: [
									evening.title,
									" · ",
									evening.occursOn
								]
							}, evening.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Van",
						type: "time",
						value: startsAt,
						onChange: (event) => setStartsAt(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Tot",
						type: "time",
						value: endsAt,
						onChange: (event) => setEndsAt(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							variant: "outline",
							children: "Vragen"
						})
					})
				]
			}) : null
		]
	});
}
function SlotCalendar({ evening, bookings, blocks }) {
	const times = slotsOf(evening.startsAt, evening.endsAt, evening.minutes || 15);
	const booked = bookings.length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: booked === 0 ? "Nog niemand heeft geboekt." : `${booked} afspra${booked === 1 ? "ak" : "ken"}`
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "mt-2 grid gap-1 sm:grid-cols-2",
			children: times.map((at) => {
				const booking = bookings.find((item) => item.time === at);
				const paused = blocks.some((block) => block.startsAt <= at && block.endsAt > at);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: `flex min-h-10 items-center gap-3 rounded-xl px-3 py-1.5 text-sm ${booking ? "bg-ihh-blue-soft" : paused ? "bg-chip text-muted" : "text-muted"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-12 shrink-0 font-medium text-ink",
						children: at
					}), booking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [
							booking.parentName || booking.parents || "Ouder",
							" · ",
							booking.child
						]
					}) : paused ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
							className: "size-3.5",
							"aria-hidden": true
						}), " Pauze"]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Vrij" })]
				}, at);
			})
		})]
	});
}
//#endregion
export { getContactDesk as a, saveEvening as c, declinePause as i, setEveningOpen as l, cancelContact as n, openBlock as o, closeBlock as r, planPause as s, ContactBoard as t };

import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { St as CalendarClock, r as Users, z as Lock } from "../_libs/lucide-react.mjs";
import { r as Input, t as Button } from "./input-BRNOis38.mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { n as OutlookSignIn } from "./outlook-sign-in-CQ8kfMwK.mjs";
import { F as useCurrentUserState, i as PlatformShell, o as SignInGate } from "./shell-CzPkhMOJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/oudercontact-CdrmbnrI.js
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
var removeEvening = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 80)).handler(createSsrRpc("e85b259b301ff542612b74f22aa0efd8da6216cc79fd4f5226e099672117edd1"));
var setEveningRemind = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: plain(input.id, 80),
	remind: Boolean(input.remind)
})).handler(createSsrRpc("eb1e6a6ff9884490b5880741906e3588cbebf0bde06effcbf951d845b0d51adf"));
var mailEvening = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	if (input.kind !== "open" && input.kind !== "remind") throw new Error("Die mail bestaat niet.");
	return {
		id: plain(input.id, 80),
		kind: input.kind
	};
}).handler(createSsrRpc("2c32044e938d2abbfd603de4b98305eba2f53e1867d459a55788f02fb45dbd35"));
function errorText$1(error) {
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
		getContactDesk().then(setView).catch((caught) => setError(errorText$1(caught)));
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
			view.preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl bg-ihh-orange-soft px-3 py-2 text-sm",
				children: "Dit is het scherm van de ouder. Een uur vastleggen kan niet, zodat er geen echte afspraak op het beheerdersaccount komt."
			}) : null,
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
									disabled: time.state !== "free" || view.preview,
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
					pick && pick.eveningId === evening.id && !view.preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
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
							}).catch((caught) => onError(errorText$1(caught))).finally(() => setBusy(false));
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
								onClick: () => cancelContact({ data: item.id }).then(onChange).catch((caught) => onError(errorText$1(caught))),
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
								onClick: () => withdrawPause({ data: pause.id }).then(onChange).catch((caught) => onError(errorText$1(caught))),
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
					} }).then(onChange).catch((caught) => onError(errorText$1(caught)));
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
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function ContactPage() {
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "flex items-center gap-2 text-2xl font-semibold tracking-tight",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarClock, {
					className: "size-6 text-ihh-blue",
					"aria-hidden": true
				}), "Oudercontact"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan. Ouders kiezen hun uur in hun profiel. Leerlingen zien hier geen afspraken."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/oudercontact" })
		]
	});
}
function StudentAway() {
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		navigate({ to: "/" });
	}, [navigate]);
	return null;
}
function Desk() {
	const [view, setView] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	const [title, setTitle] = (0, import_react.useState)("Oudercontact");
	const [occursOn, setOccursOn] = (0, import_react.useState)("");
	const [startsAt, setStartsAt] = (0, import_react.useState)("17:00");
	const [endsAt, setEndsAt] = (0, import_react.useState)("20:00");
	const [minutes, setMinutes] = (0, import_react.useState)(15);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [blockTeacher, setBlockTeacher] = (0, import_react.useState)("");
	const [blockFrom, setBlockFrom] = (0, import_react.useState)("18:00");
	const [blockTo, setBlockTo] = (0, import_react.useState)("19:00");
	const [dropId, setDropId] = (0, import_react.useState)(null);
	const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(/* @__PURE__ */ new Date());
	function load() {
		getContactDesk().then((next) => {
			setView(next);
			setBlockTeacher((current) => current || next.teachers[0]?.id || "");
		}).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	if (!view) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "px-4 py-8 text-sm text-muted",
		children: error ?? "Laden…"
	});
	if (view.role === "student") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudentAway, {});
	if (view.role !== "admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6",
		children: view.role === "member" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "Oudercontact is voor ouders die aan een leerling gekoppeld zijn."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContactBoard, { mode: "any" })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "flex items-center gap-2 text-2xl font-semibold tracking-tight",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarClock, {
					className: "size-6 text-ihh-blue",
					"aria-hidden": true
				}), "Oudercontact"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Zet eerst de dag en de uren klaar. De avond blijft dicht tot je pauzes hebt ingepland en ze openzet voor ouders."
			})] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl bg-ihh-blue-soft px-4 py-3 text-sm",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					setNote(null);
					saveEvening({ data: {
						title,
						occursOn,
						startsAt,
						endsAt,
						minutes
					} }).then((result) => {
						setNote(result.fromRoster ? `${result.teachers} leerkrachten staan klaar, alleen wie lesgeeft aan een klas. Ouders zien de avond nog niet. Plan pauzes en zet ze daarna open.` : `${result.teachers} leerkrachten staan klaar. Er is nog geen rooster, daarom iedereen. Ouders zien de avond nog niet.`);
						load();
					}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold sm:col-span-2",
						children: "Avond klaarzetten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Naam",
						value: title,
						onChange: (event) => setTitle(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Datum",
						type: "date",
						value: occursOn,
						onChange: (event) => setOccursOn(event.target.value),
						required: true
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1.5 text-sm font-medium",
						children: ["Duur", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: minutes,
							onChange: (event) => setMinutes(Number(event.target.value)),
							className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: 10,
								children: "10 minuten"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: 15,
								children: "15 minuten"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							children: "Klaarzetten"
						})
					})
				]
			}),
			view.evenings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-4 text-sm text-muted",
				children: "Nog geen oudercontact."
			}) : view.evenings.map((evening) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: evening.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								evening.occursOn,
								" · ",
								evening.startsAt,
								"–",
								evening.endsAt,
								" · ",
								evening.minutes,
								" min ",
								evening.open ? "" : "· gesloten"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-2 text-sm font-medium text-ihh-blue",
						onClick: () => setEveningOpen({ data: {
							id: evening.id,
							open: !evening.open
						} }).then((result) => {
							setNote(result.note);
							load();
						}).catch((caught) => setError(errorText(caught))),
						children: evening.open ? "Sluiten voor nieuwe afspraken" : "Openzetten voor ouders"
					}),
					evening.occursOn < today ? dropId === evening.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 flex flex-wrap items-center gap-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "De afspraken van deze avond verdwijnen mee." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "font-medium text-ihh-orange",
								onClick: () => removeEvening({ data: evening.id }).then(() => {
									setDropId(null);
									setNote("De avond is gewist.");
									load();
								}).catch((caught) => setError(errorText(caught))),
								children: "Ja, wissen"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "font-medium text-muted",
								onClick: () => setDropId(null),
								children: "Nee"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-2 block text-sm font-medium text-ihh-orange",
						onClick: () => setDropId(evening.id),
						children: "Wis deze voorbije avond"
					}) : null,
					evening.open && evening.occursOn >= today ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "font-medium text-ihh-blue",
								onClick: () => mailEvening({ data: {
									id: evening.id,
									kind: "open"
								} }).then((result) => setNote(result.note)).catch((caught) => setError(errorText(caught))),
								children: "Mail naar ouders"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "font-medium text-ihh-blue",
								onClick: () => mailEvening({ data: {
									id: evening.id,
									kind: "remind"
								} }).then((result) => setNote(result.note)).catch((caught) => setError(errorText(caught))),
								children: "Herinner wie nog niet boekte"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: evening.remind,
									onChange: () => setEveningRemind({ data: {
										id: evening.id,
										remind: !evening.remind
									} }).then(load).catch((caught) => setError(errorText(caught)))
								}), "Automatisch herinneren, de dag voordien"]
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrivalLists, {
						bookings: view.bookings.filter((item) => item.eveningId === evening.id),
						waiting: view.waiting.filter((item) => item.eveningId === evening.id)
					}),
					view.pauses.filter((pause) => pause.eveningId === evening.id && pause.status === "open").length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 flex flex-col gap-2",
						children: view.pauses.filter((pause) => pause.eveningId === evening.id && pause.status === "open").map((pause) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-page px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								pause.teacher,
								" vraagt een pauze van ",
								pause.startsAt,
								" tot ",
								pause.endsAt
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "font-medium text-ihh-blue",
									onClick: () => planPause({ data: pause.id }).then(load).catch((caught) => setError(errorText(caught))),
									children: "Inplannen"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "font-medium text-muted",
									onClick: () => declinePause({ data: pause.id }).then(load).catch((caught) => setError(errorText(caught))),
									children: "Niet inplannen"
								})]
							})]
						}, pause.id))
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 grid gap-2 rounded-xl bg-page p-3 sm:grid-cols-[1fr_auto_auto_auto]",
						onSubmit: (event) => {
							event.preventDefault();
							const staff = view.teachers.filter((teacher) => evening.teacherIds.includes(teacher.id));
							const teacherId = staff.some((teacher) => teacher.id === blockTeacher) ? blockTeacher : staff[0]?.id ?? "";
							closeBlock({ data: {
								eveningId: evening.id,
								teacherId,
								startsAt: blockFrom,
								endsAt: blockTo
							} }).then(load).catch((caught) => setError(errorText(caught)));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex items-center gap-1 text-sm font-medium sm:col-span-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
									className: "size-4 text-ihh-blue",
									"aria-hidden": true
								}), " Zelf een pauze inplannen"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted sm:col-span-4",
								children: "Bijvoorbeeld een half uur. Bestaande afspraken blijven staan."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: view.teachers.filter((teacher) => evening.teacherIds.includes(teacher.id)).some((teacher) => teacher.id === blockTeacher) ? blockTeacher : view.teachers.find((teacher) => evening.teacherIds.includes(teacher.id))?.id ?? "",
								onChange: (event) => setBlockTeacher(event.target.value),
								className: "h-11 rounded-xl border border-line bg-surface px-2 text-sm",
								children: view.teachers.filter((teacher) => evening.teacherIds.includes(teacher.id)).map((teacher) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: teacher.id,
									children: teacher.name
								}, teacher.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Van",
								type: "time",
								value: blockFrom,
								onChange: (event) => setBlockFrom(event.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Tot",
								type: "time",
								value: blockTo,
								onChange: (event) => setBlockTo(event.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-end",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									variant: "outline",
									children: "Inplannen"
								})
							})
						]
					}),
					view.blocks.filter((block) => block.eveningId === evening.id).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 flex flex-col gap-1",
						children: view.blocks.filter((block) => block.eveningId === evening.id).map((block) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								block.teacher,
								": pauze van ",
								block.startsAt,
								" tot ",
								block.endsAt
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs font-medium text-ihh-blue",
								onClick: () => openBlock({ data: block.id }).then(load).catch((caught) => setError(errorText(caught))),
								children: "Weer open"
							})]
						}, block.id))
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full min-w-[36rem] text-left text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b border-line text-muted",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2 pr-3 font-medium",
										children: "Uur"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2 pr-3 font-medium",
										children: "Klas"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2 pr-3 font-medium",
										children: "Leerling"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2 pr-3 font-medium",
										children: "Ouder"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2 font-medium",
										children: "Leerkracht"
									})
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: view.bookings.filter((item) => item.eveningId === evening.id).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 5,
								className: "py-2 text-muted",
								children: "Nog geen afspraken."
							}) }) : view.bookings.filter((item) => item.eveningId === evening.id).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b border-line/70",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 pr-3",
										children: item.time
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 pr-3",
										children: item.className || "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 pr-3",
										children: item.child
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 pr-3",
										children: item.parentName || item.parents || "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-2",
										children: [item.teacher, item.canCancel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "ml-2 text-xs font-medium text-ihh-blue",
											onClick: () => cancelContact({ data: item.id }).then(load).catch((caught) => setError(errorText(caught))),
											children: "Schrappen"
										}) : null]
									})
								]
							}, item.id)) })]
						})
					})
				]
			}, evening.id))
		]
	});
}
function ArrivalLists({ bookings, waiting }) {
	const teachers = group(bookings, (item) => item.teacher);
	const classes = group(bookings, (item) => item.className || "Zonder klas");
	const still = waiting.filter((item) => item.count > 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 grid gap-3 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-xl bg-page p-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold",
				children: "Per leerkracht"
			}), teachers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Nog niemand ingepland."
			}) : teachers.map(([name, items]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold",
					children: name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 flex flex-col gap-1",
					children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "text-sm text-muted",
						children: [
							item.time,
							" · ",
							item.className || "—",
							" · ",
							item.child,
							" · ",
							item.parentName || item.parents || "—"
						]
					}, item.id))
				})]
			}, name))]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-xl bg-page p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Per klas"
				}),
				classes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Nog niemand ingepland."
				}) : classes.map(([name, items]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-1 flex flex-col gap-1",
						children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "text-sm text-muted",
							children: [
								item.time,
								" · ",
								item.teacher,
								" · ",
								item.child
							]
						}, item.id))
					})]
				}, name)),
				still.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-sm text-muted",
					children: ["Nog zonder afspraak: ", still.map((item) => `${item.className} ${item.count}`).join(", ")]
				}) : null
			]
		})]
	});
}
function group(items, key) {
	const map = /* @__PURE__ */ new Map();
	for (const item of items) {
		const name = key(item);
		const list = map.get(name) ?? [];
		list.push(item);
		map.set(name, list);
	}
	return [...map.entries()].sort(([left], [right]) => left.localeCompare(right, "nl"));
}
var SplitComponent = ContactPage;
//#endregion
export { SplitComponent as component };

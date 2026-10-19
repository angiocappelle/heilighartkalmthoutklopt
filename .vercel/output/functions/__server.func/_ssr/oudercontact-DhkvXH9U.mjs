import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { B as CalendarClock, v as Lock } from "../_libs/lucide-react.mjs";
import { n as Input, t as Button } from "./input-CLiG3-95.mjs";
import { O as useCurrentUserState, n as SignInGate, t as PlatformShell } from "./shell-Dy6P3PvH.mjs";
import { t as OutlookSignIn } from "./outlook-sign-in-DzZHhDKL.mjs";
import { a as getContactDesk, c as saveEvening, i as declinePause, l as setEveningOpen, n as cancelContact, o as openBlock, r as closeBlock, s as planPause, t as ContactBoard } from "./board-D69C3v9X.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/oudercontact-DhkvXH9U.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
						} }).then(load).catch((caught) => setError(errorText(caught))),
						children: evening.open ? "Sluiten voor nieuwe afspraken" : "Openzetten voor ouders"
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
								colSpan: 4,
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
var SplitComponent = ContactPage;
//#endregion
export { SplitComponent as component };

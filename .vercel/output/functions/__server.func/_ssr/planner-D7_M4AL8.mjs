import { o as __toESM } from "../_runtime.mjs";
import { l as require_react_dom, u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as Input, t as Button } from "./input-Dol_2MCQ.mjs";
import { n as useCurrentUserState } from "./use-current-user-gcP8Fdx1.mjs";
import { n as subjectPalette, t as subjectKey } from "./types-B39xPkC0.mjs";
import { t as OutlookSignIn } from "./outlook-sign-in-BFRHgPAf.mjs";
import { b as rememberChild, i as PlatformShell, o as SignInGate, x as rememberedChild } from "./shell-vz1LXvcd.mjs";
import { a as LessonPack, r as GoalPicker, t as CopyDialog } from "./panel-BjWfN0oc.mjs";
import { A as saveOwnPlan, C as importUntis, D as saveLesson, E as saveExtraLesson, M as searchPlanner, O as saveLessonNote, S as getPlannerWeek, T as saveAssessment, b as getPlannerFile, j as saveSubjectColor, k as saveMeeting, v as deleteLessonNote, w as removeOwnPlan, x as getPlannerTodos, y as getLessonNotes } from "./router-Bhjeylp7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/planner-D7_M4AL8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_react_dom = /* @__PURE__ */ __toESM(require_react_dom());
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function overlay(node) {
	if (typeof document === "undefined") return null;
	return (0, import_react_dom.createPortal)(node, document.body);
}
function shiftWeek(iso, weeks) {
	const [year, month, day] = iso.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, day + weeks * 7)).toISOString().slice(0, 10);
}
function PlannerPage() {
	const { isPending } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Board, {})
	}) });
}
function SignedOut() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex max-w-md flex-col gap-4 px-4 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
				children: "Planner"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan om het rooster, de taken en de toetsen te zien."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/planner" })
		]
	});
}
function Board() {
	const [weekStart, setWeekStart] = (0, import_react.useState)("");
	const [classId, setClassId] = (0, import_react.useState)("");
	const [teacherId, setTeacherId] = (0, import_react.useState)("");
	const [childId, setChildId] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [week, setWeek] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const [hits, setHits] = (0, import_react.useState)(null);
	const [todoTick, setTodoTick] = (0, import_react.useState)(0);
	const [plan, setPlan] = (0, import_react.useState)(null);
	const [spot, setSpot] = (0, import_react.useState)(null);
	function paint(slotId, map) {
		setWeek((current) => current ? {
			...current,
			cells: current.cells.map((cell) => cell.slotId === slotId ? map(cell) : cell)
		} : current);
		setSelected((current) => current?.slotId === slotId ? map(current) : current);
	}
	async function load(next) {
		const data = await getPlannerWeek({ data: {
			weekStart: next?.weekStart ?? weekStart,
			classId: next?.classId ?? classId,
			teacherId: next?.teacherId ?? teacherId,
			childId: next?.childId ?? childId
		} });
		setWeek(data);
		setWeekStart(data.weekStart);
		setClassId(data.activeClassId);
		setTeacherId(data.activeTeacherId);
		setChildId(data.activeChildId);
		setSelected(next?.keep ? data.cells.find((cell) => cell.slotId === next.keep) ?? null : null);
	}
	(0, import_react.useEffect)(() => {
		load({ childId: rememberedChild() }).catch((caught) => setError(errorText(caught)));
	}, []);
	(0, import_react.useEffect)(() => {
		const needle = query.trim();
		if (needle.length < 2 || week?.role !== "teacher" && week?.role !== "admin") {
			setHits(null);
			return;
		}
		const timer = window.setTimeout(() => {
			searchPlanner({ data: needle }).then(setHits).catch(() => setHits(null));
		}, 200);
		return () => window.clearTimeout(timer);
	}, [query, week?.role]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-3 shadow-card sm:p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold tracking-wide text-ihh-blue uppercase",
								children: "Agenda"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "truncate text-xl font-semibold tracking-tight sm:text-2xl",
								children: week?.viewName ? week.viewName : week?.ownsLessons && !classId ? "Mijn lessen" : week?.role === "parent" ? "Agenda van je kind" : "Klassenrooster"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								week && week.children.length > 0 && week.role === "parent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Kind",
									value: childId,
									onChange: (event) => {
										rememberChild(event.target.value);
										setChildId(event.target.value);
										load({ childId: event.target.value });
									},
									className: "h-10 max-w-full rounded-xl border border-line bg-page px-3 text-sm",
									children: week.children.map((child) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: child.id,
										children: child.name
									}, child.id))
								}) : null,
								week && (week.role === "admin" || week.role === "teacher") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Klas",
									value: classId,
									onChange: (event) => {
										const value = event.target.value;
										setClassId(value);
										setTeacherId("");
										load({
											classId: value,
											teacherId: ""
										});
									},
									className: "h-10 max-w-[16rem] rounded-xl border border-line bg-page px-3 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: week.ownsLessons ? "Mijn lessen" : "Kies een klas"
									}), week.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: item.id,
										children: item.name
									}, item.id))]
								}) : null,
								teacherId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "h-10 rounded-full bg-ihh-blue-soft px-3 text-sm font-semibold text-ihh-blue",
									onClick: () => {
										setTeacherId("");
										load({
											teacherId: "",
											classId: ""
										});
									},
									children: [week?.viewName || "Collega", " · terug"]
								}) : null
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap items-center justify-between gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 rounded-xl border border-line bg-page p-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "Vorige week",
										className: "flex size-10 items-center justify-center rounded-lg text-lg font-semibold hover:bg-surface",
										onClick: () => load({ weekStart: shiftWeek(weekStart, -1) }).catch((caught) => setError(errorText(caught))),
										children: "‹"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "min-w-[9.5rem] px-2 text-center text-sm font-semibold",
										children: weekStart ? `${nlShort(weekStart)} – ${nlShort(addIso(weekStart, 4))}` : "Deze week"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "Volgende week",
										className: "flex size-10 items-center justify-center rounded-lg text-lg font-semibold hover:bg-surface",
										onClick: () => load({ weekStart: shiftWeek(weekStart, 1) }).catch((caught) => setError(errorText(caught))),
										children: "›"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-10 rounded-xl px-3 text-sm font-semibold text-ihh-blue hover:bg-ihh-blue-soft",
								onClick: () => load({ weekStart: mondayOf() }).catch((caught) => setError(errorText(caught))),
								children: "Vandaag"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-1 rounded-xl bg-page p-1",
								role: "tablist",
								"aria-label": "Filter",
								children: [
									"all",
									"lessons",
									"tasks",
									"tests"
								].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									role: "tab",
									"aria-selected": filter === item,
									onClick: () => setFilter(item),
									className: `h-9 rounded-lg px-3 text-sm font-semibold ${filter === item ? "bg-surface text-ink shadow-soft" : "text-muted"}`,
									children: item === "all" ? "Alles" : item === "lessons" ? "Lessen" : item === "tasks" ? "Taken" : "Toetsen"
								}, item))
							})
						]
					}),
					week && (week.role === "admin" || week.role === "teacher") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative mt-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Zoek op naam, klas of vak",
								value: query,
								onChange: (event) => setQuery(event.target.value),
								placeholder: "Naam, klas of vak"
							}),
							query.trim().length >= 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted",
								children: hits ? `${hits.students.length + hits.classes.length + hits.teachers.length} resultaten` : "Zoeken…"
							}) : null,
							hits && hits.students.length + hits.classes.length + hits.teachers.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-card",
								children: [
									hits.students.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft",
										onClick: () => {
											setQuery("");
											setHits(null);
											load({
												classId: item.classId,
												teacherId: ""
											});
										},
										children: [
											item.name,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-muted",
												children: ["leerling · ", item.className]
											})
										]
									}) }, item.id)),
									hits.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft",
										onClick: () => {
											setQuery("");
											setHits(null);
											load({
												classId: item.id,
												teacherId: ""
											});
										},
										children: [
											item.name,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-muted",
												children: "klas"
											})
										]
									}) }, item.id)),
									hits.teachers.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft",
										onClick: () => {
											setQuery("");
											setHits(null);
											load({
												teacherId: item.id,
												classId: ""
											});
										},
										children: [
											item.name,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-muted",
												children: "leerkracht"
											})
										]
									}) }, item.id))
								]
							}) : null
						]
					}) : null
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			week && week.hours.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "flex flex-wrap gap-1.5 text-xs text-muted",
				children: week.hours.map((hour) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "rounded-full border border-line bg-surface px-2 py-1",
					children: [
						hour.className,
						" · ",
						hour.subject,
						" · ",
						hour.hours,
						"u"
					]
				}, `${hour.className}-${hour.subject}`))
			}) : null,
			!week ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-2xl bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-w-0 flex-col gap-3",
					children: [
						week.cells.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: week.role === "admin" ? "Nog geen rooster. Laad een Untis-bestand onderaan, of klik een uur om iets te plannen." : week.role === "member" ? "Dit account hangt nog niet aan een klas, een leerkracht of een kind." : "Voor deze keuze staat er nog geen rooster. Klik een uur om iets te plannen."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeekGrid, {
							week,
							filter,
							onOpen: setSelected,
							onPlan: (date, period, event) => setSpot({
								date,
								period,
								x: event.clientX,
								y: event.clientY
							})
						}),
						week.role === "student" || week.role === "teacher" || week.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-2xl border border-line bg-surface px-3 py-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColorBar, {
								subjects: [...new Set(week.cells.map((cell) => cell.subject).filter(Boolean))].sort((a, b) => a.localeCompare(b, "nl")),
								colors: week.colors,
								onPick: (subject, color) => {
									saveSubjectColor({ data: {
										subject,
										color
									} }).then(() => load()).catch((caught) => setError(errorText(caught)));
								}
							})
						}) : null
					]
				}), week.role !== "member" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TodoCard, {
					role: week.role,
					teachers: week.teachers,
					childId,
					classId,
					tick: todoTick,
					onChanged: () => {
						setTodoTick((value) => value + 1);
						load().catch((caught) => setError(errorText(caught)));
					},
					onError: setError
				}) : null]
			}),
			selected && week ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Editor, {
				cell: selected,
				staff: week.role === "admin" || week.role === "teacher",
				date: week.days.find((day) => day.day === selected.day)?.date ?? week.weekStart,
				onClose: () => setSelected(null),
				onLesson: (topic, homework) => paint(selected.slotId, (cell) => ({
					...cell,
					topic,
					homework
				})),
				onMark: (mark) => {
					paint(selected.slotId, (cell) => ({
						...cell,
						marks: [...cell.marks, mark]
					}));
					setTodoTick((value) => value + 1);
				},
				onSaved: () => load({ keep: selected.slotId }).catch((caught) => setError(errorText(caught)))
			}) : null,
			spot && week ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanMenu, {
				date: spot.date,
				period: spot.period,
				x: spot.x,
				y: spot.y,
				staff: week.role === "admin" || week.role === "teacher",
				onClose: () => setSpot(null),
				onPick: (mode) => {
					setPlan({
						date: spot.date,
						period: spot.period,
						mode
					});
					setSpot(null);
				}
			}) : null,
			plan && week ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanDialog, {
				date: plan.date,
				period: plan.period,
				mode: plan.mode,
				role: week.role,
				classes: week.classes,
				teachers: week.teachers,
				classId,
				items: week.dayItems.filter((item) => item.date === plan.date && item.period === plan.period),
				onClose: () => setPlan(null),
				onSaved: () => {
					setTodoTick((value) => value + 1);
					setPlan(null);
					load().catch((caught) => setError(errorText(caught)));
				},
				onError: setError
			}) : null,
			week?.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UntisImport, { onDone: () => load().catch((caught) => setError(errorText(caught))) }) : null,
			week?.feedPath ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: ["Agenda-koppeling (iCal): ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "break-all text-ink",
					children: week.feedPath
				})]
			}) : null
		]
	});
}
function edgeColor(subject, colors) {
	return colors.find((item) => item.subject === subjectKey(subject))?.color ?? "";
}
/** Gewone lesdag op school. Het lesuurnummer uit Untis blijft leidend. */
var bells = {
	1: {
		start: "08:25",
		end: "09:15"
	},
	2: {
		start: "09:15",
		end: "10:05"
	},
	3: {
		start: "10:20",
		end: "11:10"
	},
	4: {
		start: "11:10",
		end: "12:00"
	},
	5: {
		start: "12:00",
		end: "12:50"
	},
	6: {
		start: "12:50",
		end: "13:40"
	},
	7: {
		start: "13:40",
		end: "14:30"
	},
	8: {
		start: "14:30",
		end: "15:20"
	},
	9: {
		start: "15:20",
		end: "16:10"
	}
};
function addIso(iso, days) {
	const [year, month, day] = iso.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}
function mondayOf(now = /* @__PURE__ */ new Date()) {
	const [year, month, day] = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(now).split("-").map(Number);
	const date = new Date(Date.UTC(year, month - 1, day));
	const weekday = date.getUTCDay() || 7;
	date.setUTCDate(date.getUTCDate() - (weekday - 1));
	return date.toISOString().slice(0, 10);
}
function nlShort(iso) {
	const [year, month, day] = iso.split("-").map(Number);
	return new Intl.DateTimeFormat("nl-BE", {
		day: "numeric",
		month: "short",
		timeZone: "UTC"
	}).format(new Date(Date.UTC(year, month - 1, day)));
}
function shortName(value) {
	const clean = value.trim();
	if (!clean) return "";
	if (!clean.includes(" ") && clean.length <= 4) return clean.toUpperCase();
	return clean.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}
function focusMatch(cell, filter) {
	if (filter === "tasks") return cell.marks.some((mark) => mark.kind === "task");
	if (filter === "tests") return cell.marks.some((mark) => mark.kind === "test");
	return true;
}
function WeekGrid({ week, filter, onOpen, onPlan }) {
	const rows = [0, ...week.periods];
	const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(/* @__PURE__ */ new Date());
	const [dayIndex, setDayIndex] = (0, import_react.useState)(() => Math.max(0, week.days.findIndex((day) => day.date === today)));
	(0, import_react.useEffect)(() => {
		const index = week.days.findIndex((day) => day.date === today);
		if (index >= 0) setDayIndex(index);
	}, [
		week.weekStart,
		today,
		week.days
	]);
	const chosen = week.days[Math.min(dayIndex, Math.max(week.days.length - 1, 0))];
	const touch = (0, import_react.useRef)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [chosen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-line bg-surface p-3 shadow-card lg:hidden",
		onTouchStart: (event) => {
			const point = event.changedTouches[0];
			if (point) touch.current = {
				x: point.clientX,
				y: point.clientY
			};
		},
		onTouchEnd: (event) => {
			const start = touch.current;
			const point = event.changedTouches[0];
			touch.current = null;
			if (!start || !point) return;
			const dx = point.clientX - start.x;
			const dy = point.clientY - start.y;
			if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy)) return;
			setDayIndex((index) => dx < 0 ? Math.min(week.days.length - 1, index + 1) : Math.max(0, index - 1));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-3 grid grid-cols-5 gap-1",
				children: week.days.map((day, index) => {
					const isToday = day.date === today;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setDayIndex(index),
						className: `flex h-14 flex-col items-center justify-center rounded-xl text-sm ${index === dayIndex ? "bg-ihh-blue font-semibold text-on-primary" : isToday ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : "bg-page text-muted"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] uppercase",
							children: day.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-base",
							children: Number(day.date.slice(8))
						})]
					}, day.date);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "mb-2 text-base font-semibold",
				children: [
					[
						"",
						"Maandag",
						"Dinsdag",
						"Woensdag",
						"Donderdag",
						"Vrijdag"
					][chosen.day] || chosen.label,
					" ",
					nlShort(chosen.date)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col",
				children: rows.map((period) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-line first:border-t-0",
					children: [period === 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bg-page px-2 py-1.5 text-[11px] font-semibold tracking-wide text-muted uppercase",
						children: "Speeltijd · 10:05–10:20"
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneSlot, {
						week,
						day: chosen,
						period,
						filter,
						onOpen,
						onPlan
					})]
				}, period))
			})
		]
	}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "hidden overflow-x-auto rounded-2xl border border-line bg-surface shadow-card lg:block",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full min-w-[48rem] border-collapse text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
				className: "w-24 border-b border-line bg-page px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-muted uppercase",
				children: "Uur"
			}), week.days.map((day) => {
				const isToday = day.date === today;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
					className: `border-b border-l border-line px-2 py-2 text-left ${isToday ? "bg-ihh-blue-soft" : "bg-page"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `block text-[11px] font-semibold tracking-wide uppercase ${isToday ? "text-ihh-blue" : "text-muted"}`,
							children: day.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-lg font-semibold leading-tight text-ink",
							children: Number(day.date.slice(8))
						}),
						isToday ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-semibold tracking-wide text-ihh-blue uppercase",
							children: "Vandaag"
						}) : null
					]
				}, day.date);
			})] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.flatMap((period) => {
				const clock = bells[period];
				const lesson = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "align-top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "border-t border-line px-3 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm font-semibold text-ink",
							children: period === 0 ? "Dag" : period
						}), clock ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block text-[11px] leading-tight text-muted",
							children: [
								clock.start,
								"–",
								clock.end
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-[11px] text-muted",
							children: "Hele dag"
						})]
					}), week.days.map((day) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: `group border-t border-l border-line p-1 align-top ${day.date === today ? "bg-ihh-blue-soft/40" : ""}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slot, {
							week,
							day,
							period,
							filter,
							onOpen,
							onPlan,
							compact: true
						})
					}, day.date))]
				}, period);
				if (period !== 3) return [lesson];
				return [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					colSpan: 6,
					className: "border-t border-line bg-page px-3 py-1.5 text-[11px] font-semibold tracking-wide text-muted uppercase",
					children: "Speeltijd · 10:05–10:20"
				}) }, "break"), lesson];
			}) })]
		})
	})] });
}
function PhoneSlot({ week, day, period, filter, onOpen, onPlan }) {
	const cell = period === 0 ? void 0 : week.cells.find((item) => item.day === day.day && item.period === period);
	const chips = week.dayItems.filter((item) => item.date === day.date && item.period === period);
	if (!cell && chips.length === 0 && !week.canPlan) return null;
	const clock = bells[period];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex gap-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "w-14 shrink-0 pt-2 text-xs text-muted",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block font-semibold text-ink",
				children: period === 0 ? "Dag" : period
			}), clock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block",
				children: clock.start
			}) : null]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-w-0 flex-1",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slot, {
				week,
				day,
				period,
				filter,
				onOpen,
				onPlan,
				compact: false
			})
		})]
	});
}
function Slot({ week, day, period, filter, onOpen, onPlan, compact }) {
	const cell = period === 0 ? void 0 : week.cells.find((item) => item.day === day.day && item.period === period);
	const chips = week.dayItems.filter((item) => item.date === day.date && item.period === period);
	const picked = cell ? edgeColor(cell.subject, week.colors) : "";
	const stripe = picked || "#327E9E";
	const quiet = Boolean(cell && filter !== "all" && filter !== "lessons" && !focusMatch(cell, filter));
	const shownMarks = cell ? cell.marks.slice(0, compact ? 2 : 4) : [];
	const planLabel = period === 0 ? `Iets inplannen op ${day.label}, hele dag` : `Iets inplannen op ${day.label} uur ${period}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex min-h-14 flex-col gap-1 ${quiet ? "opacity-35" : ""}`,
		children: [
			cell ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onOpen(cell),
				className: `flex w-full gap-2 rounded-lg text-left hover:bg-white ${compact ? "px-1 py-1" : "px-1 py-2"}`,
				style: { background: picked ? `${picked}18` : void 0 },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "w-1 shrink-0 self-stretch rounded-full",
					style: { background: stripe }
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-baseline justify-between gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `truncate font-semibold leading-tight ${compact ? "text-[13px]" : "text-base"}`,
								children: cell.subject
							}), cell.teacher ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 text-[10px] font-semibold tracking-wide text-muted uppercase",
								children: shortName(cell.teacher)
							}) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block truncate text-[11px] leading-tight text-muted",
							children: [cell.className, cell.room].filter(Boolean).join(" · ")
						}),
						cell.topic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-0.5 block truncate text-xs leading-tight",
							children: cell.topic
						}) : null,
						shownMarks.map((mark) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `mt-0.5 inline-block max-w-full truncate rounded px-1 py-0.5 text-[10px] font-semibold leading-tight ${markBar(mark)}`,
							children: [
								markLabel(mark.scale, mark.kind),
								" · ",
								mark.title
							]
						}, mark.id)),
						cell.marks.length > shownMarks.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block text-[11px] text-muted",
							children: ["+", cell.marks.length - shownMarks.length]
						}) : null
					]
				})]
			}) : null,
			chips.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DayChip, { item }, item.id)),
			week.canPlan || week.role === "student" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-label": planLabel,
				onClick: (event) => onPlan(day.date, period, event),
				className: `w-full rounded-lg text-muted hover:bg-ihh-blue-soft hover:text-ihh-blue ${compact ? "h-6 text-xs opacity-0 group-hover:opacity-100 focus:opacity-100" : "flex h-9 items-center justify-center border border-dashed border-line text-sm"}`,
				children: "+"
			}) : null
		]
	});
}
function DayChip({ item }) {
	const tone = item.tone === "meeting" ? "bg-ihh-blue text-on-primary" : item.tone === "extra" ? "bg-ihh-blue-soft text-ihh-blue" : item.tone === "remind" ? "bg-ihh-orange-soft text-ihh-orange-ink" : "bg-chip text-ink";
	const label = item.tone === "meeting" ? "Vergadering" : item.tone === "extra" ? "Extra les" : item.tone === "remind" ? "Niet vergeten" : "To do";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `block rounded-lg px-2 py-1 text-xs ${tone}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-semibold",
				children: label
			}),
			" ",
			item.title,
			item.detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-0.5 block opacity-80",
				children: item.detail
			}) : null
		]
	});
}
function ColorBar({ subjects, colors, onPick }) {
	const [open, setOpen] = (0, import_react.useState)(null);
	if (subjects.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs font-medium text-muted",
			children: "Vakkleuren, alleen voor jou"
		}), subjects.map((subject) => {
			const color = edgeColor(subject, colors) || "#327E9E";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setOpen((current) => current === subject ? null : subject),
					className: "inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 text-xs font-medium",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "size-2.5 rounded-full",
						style: { background: color }
					}), subject]
				}), open === subject ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "absolute left-0 z-20 mt-1 flex items-center gap-1 rounded-xl border border-line bg-surface p-2 shadow-card",
					children: [subjectPalette.map((swatch) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": `Kleur ${swatch}`,
						className: "size-6 rounded-full border border-line",
						style: { background: swatch },
						onClick: () => {
							onPick(subject, swatch);
							setOpen(null);
						}
					}, swatch)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "px-1 text-xs font-medium text-muted",
						onClick: () => {
							onPick(subject, "");
							setOpen(null);
						},
						children: "Geen"
					})]
				}) : null]
			}, subject);
		})]
	});
}
function PlanMenu({ date, period, x, y, staff, onPick, onClose }) {
	(0, import_react.useEffect)(() => {
		function onKey(event) {
			if (event.key === "Escape") onClose();
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [onClose]);
	const choices = [{
		id: "todo",
		label: "To do",
		hint: "Alleen in jouw agenda"
	}, {
		id: "remind",
		label: "Niet vergeten",
		hint: "Een herinnering op dit uur"
	}];
	if (staff) choices.push({
		id: "lesson",
		label: "Les",
		hint: period > 0 ? "Een extra les op dit uur" : "Komt op het eerste uur"
	}, {
		id: "meeting",
		label: "Vergadering",
		hint: "Met één of meer collega's"
	});
	const phone = typeof window !== "undefined" && window.innerWidth < 640;
	const clock = bells[period];
	const list = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "px-2 py-1 text-xs text-muted",
		children: [
			period > 0 ? `Uur ${period}` : "Hele dag",
			clock ? ` · ${clock.start}` : "",
			" · ",
			date
		]
	}), choices.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		role: "menuitem",
		className: `flex w-full flex-col rounded-xl px-3 text-left hover:bg-ihh-blue-soft ${phone ? "py-3" : "px-2 py-1.5"}`,
		onClick: () => onPick(item.id),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-base font-semibold",
			children: item.label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs text-muted",
			children: item.hint
		})]
	}, item.id))] });
	if (phone) return overlay(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[80] flex items-end bg-ink/30",
		onMouseDown: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			role: "menu",
			"aria-label": "Inplannen",
			className: "w-full rounded-t-3xl bg-surface p-2 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-soft",
			onMouseDown: (event) => event.stopPropagation(),
			children: list
		})
	}));
	const width = typeof window === "undefined" ? 800 : window.innerWidth;
	const height = typeof window === "undefined" ? 700 : window.innerHeight;
	const left = Math.max(8, Math.min(x, width - 248));
	const top = Math.max(8, Math.min(y, height - (choices.length * 52 + 40)));
	return overlay(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[80]",
		onMouseDown: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			role: "menu",
			"aria-label": "Inplannen",
			className: "absolute w-60 rounded-2xl border border-line bg-surface p-1.5 shadow-soft",
			style: {
				left,
				top
			},
			onMouseDown: (event) => event.stopPropagation(),
			children: list
		})
	}));
}
function PlanDialog({ date, period, mode: initial, role, classes, teachers, classId, items, onClose, onSaved, onError }) {
	const canStaff = role === "teacher" || role === "admin";
	const [mode, setMode] = (0, import_react.useState)(initial === "lesson" || initial === "meeting" ? initial : "todo");
	const [title, setTitle] = (0, import_react.useState)("");
	const [remind, setRemind] = (0, import_react.useState)(initial === "remind");
	const [lessonClass, setLessonClass] = (0, import_react.useState)(classId);
	const [topic, setTopic] = (0, import_react.useState)("");
	const [homework, setHomework] = (0, import_react.useState)("");
	const [meetTime, setMeetTime] = (0, import_react.useState)(timeForPeriod(period));
	const [meetTitle, setMeetTitle] = (0, import_react.useState)("");
	const [meetNote, setMeetNote] = (0, import_react.useState)("");
	const [meetIds, setMeetIds] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [localError, setLocalError] = (0, import_react.useState)(null);
	const modes = [{
		id: "todo",
		label: "To do"
	}, ...canStaff ? [{
		id: "lesson",
		label: "Extra les"
	}, {
		id: "meeting",
		label: "Vergadering"
	}] : []];
	function run(action) {
		setBusy(true);
		setLocalError(null);
		action.then(onSaved).catch((caught) => {
			const message = errorText(caught);
			setLocalError(message);
			onError(message);
		}).finally(() => setBusy(false));
	}
	return overlay(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[80] flex items-end justify-center bg-ink/30 sm:items-center sm:p-3",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Inplannen",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-h-[100dvh] w-full overflow-y-auto rounded-t-3xl bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-soft sm:max-h-[90vh] sm:max-w-lg sm:rounded-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [date, period > 0 ? ` · uur ${period}` : " · hele dag"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Iets inplannen"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm font-medium text-ihh-blue",
						onClick: onClose,
						children: "Sluiten"
					})]
				}),
				localError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-ihh-orange",
					children: localError
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-1.5",
					children: modes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setMode(item.id),
						className: `h-8 rounded-full px-3 text-xs font-medium ${mode === item.id ? "bg-ihh-blue text-on-primary" : "border border-line bg-page"}`,
						children: item.label
					}, item.id))
				}),
				items.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 flex flex-col gap-1",
					children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.title }), item.mine ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-xs font-semibold text-danger",
							onClick: () => run(removeOwnPlan({ data: item.id })),
							children: "Weg"
						}) : null]
					}, item.id))
				}) : null,
				mode === "todo" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 flex flex-col gap-3",
					onSubmit: (event) => {
						event.preventDefault();
						run(saveOwnPlan({ data: {
							date,
							title,
							remind,
							period
						} }));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: remind ? "Niet vergeten" : "To do",
							value: title,
							onChange: (event) => setTitle(event.target.value),
							placeholder: "Boek meebrengen",
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: remind,
								onChange: (event) => setRemind(event.target.checked)
							}), " Niet vergeten"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							children: "In de agenda zetten"
						})
					]
				}) : null,
				mode === "lesson" && canStaff ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 flex flex-col gap-3",
					onSubmit: (event) => {
						event.preventDefault();
						run(saveExtraLesson({ data: {
							date,
							period: Math.max(period, 1),
							classId: lessonClass,
							topic,
							homework
						} }));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex flex-col gap-1.5 text-sm font-medium",
							children: ["Klas", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: lessonClass,
								onChange: (event) => setLessonClass(event.target.value),
								required: true,
								className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Kies een klas"
								}), classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: item.id,
									children: item.name
								}, item.id))]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Lesonderwerp",
							value: topic,
							onChange: (event) => setTopic(event.target.value),
							required: true
						}),
						period < 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted",
							children: "Een les hangt aan een uur. Deze komt op uur 1."
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex flex-col gap-1.5 text-sm font-medium",
							children: ["Huistaak of notitie", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: homework,
								onChange: (event) => setHomework(event.target.value),
								className: "min-h-16 rounded-xl border border-line bg-surface px-3 py-2 font-normal"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							children: "Extra les inplannen"
						})
					]
				}) : null,
				mode === "meeting" && canStaff ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 flex flex-col gap-3",
					onSubmit: (event) => {
						event.preventDefault();
						run(saveMeeting({ data: {
							date,
							time: meetTime,
							title: meetTitle,
							note: meetNote,
							teacherIds: meetIds,
							period
						} }));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Uur",
								type: "time",
								value: meetTime,
								onChange: (event) => setMeetTime(event.target.value),
								required: true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Onderwerp",
								value: meetTitle,
								onChange: (event) => setMeetTitle(event.target.value),
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Korte notitie",
							value: meetNote,
							onChange: (event) => setMeetNote(event.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColleagueField, {
							teachers,
							picked: meetIds,
							onChange: setMeetIds
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							children: "Vergadering plannen"
						})
					]
				}) : null
			]
		})
	}));
}
function timeForPeriod(period) {
	return bells[period]?.start ?? "12:30";
}
function ColleagueField({ teachers, picked, onChange }) {
	const [query, setQuery] = (0, import_react.useState)("");
	const needle = query.trim().toLowerCase();
	const found = needle.length < 1 ? [] : teachers.filter((teacher) => !picked.includes(teacher.id) && teacher.name.toLowerCase().includes(needle));
	const hits = found.slice(0, 8);
	const names = new Map(teachers.map((teacher) => [teacher.id, teacher.name]));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-2",
		children: [
			picked.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1",
				children: picked.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "rounded-full bg-ihh-blue-soft px-2 py-1 text-xs font-medium text-ihh-blue",
					onClick: () => onChange(picked.filter((item) => item !== id)),
					children: [names.get(id) ?? "Collega", " · weg"]
				}, id))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Zoek een collega",
				value: query,
				onChange: (event) => setQuery(event.target.value),
				placeholder: "Naam"
			}),
			needle.length >= 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted",
				children: [found.length, " resultaten"]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Zoek op naam."
			}),
			hits.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "max-h-48 overflow-y-auto rounded-xl border border-line bg-page p-1",
				children: hits.map((teacher) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft",
					onClick: () => {
						onChange([...picked, teacher.id]);
						setQuery("");
					},
					children: teacher.name
				}) }, teacher.id))
			}) : null
		]
	});
}
function UntisImport({ onDone }) {
	const [report, setReport] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Untis-rooster"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Laad GPU001.TXT (dag 1 = maandag), een CSV met koppen klas, leerkracht, vak, lokaal, dag en lesuur, of XML met lesson-regels. De leerkrachtencode, bijvoorbeeld ACC, moet bij de leerkracht staan. Opnieuw laden houdt de lesonderwerpen en taken bij de uren die blijven."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-3 inline-flex h-10 cursor-pointer items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
				children: ["Bestand kiezen", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "file",
					accept: ".txt,.csv,.xml,text/plain",
					className: "sr-only",
					onChange: (event) => {
						const file = event.target.files?.[0];
						if (!file) return;
						setBusy(true);
						setError(null);
						file.text().then((text) => importUntis({ data: text })).then((next) => {
							setReport(next);
							onDone();
						}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
					}
				})]
			}),
			busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Bezig met controleren…"
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-ihh-orange",
				children: error
			}) : null,
			report ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						report.imported,
						" lesuren in ",
						report.classes,
						" klassen. ",
						report.kept,
						" uren hielden hun lesonderwerp en taken."
					] }),
					report.unmatchedClasses.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-ihh-orange",
						children: ["Klassen niet gevonden: ", report.unmatchedClasses.join(", ")]
					}) : null,
					report.unmatchedTeachers.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-ihh-orange",
						children: [
							"Leerkrachtencode niet gekoppeld: ",
							report.unmatchedTeachers.join(", "),
							". Zet die code bij de leerkracht."
						]
					}) : null,
					report.conflicts.slice(0, 8).map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-ihh-orange",
						children: line
					}, line))
				]
			}) : null
		]
	});
}
var sorts = [
	{
		id: "task",
		kind: "task",
		scale: "",
		label: "Taak"
	},
	{
		id: "small",
		kind: "test",
		scale: "small",
		label: "Kleine toets"
	},
	{
		id: "large",
		kind: "test",
		scale: "large",
		label: "Grote toets"
	},
	{
		id: "exam",
		kind: "test",
		scale: "exam",
		label: "Examen"
	},
	{
		id: "material",
		kind: "task",
		scale: "material",
		label: "Niet vergeten"
	}
];
function markLabel(scale, kind) {
	return sorts.find((item) => item.scale === scale && item.kind === kind)?.label ?? (kind === "test" ? "Toets" : "Taak");
}
function markTone(scale, kind) {
	if (scale === "exam") return "bg-danger-soft text-danger";
	if (scale === "large") return "bg-ihh-orange text-white";
	if (scale === "small" || kind === "test") return "bg-ihh-orange-soft text-ihh-orange-ink";
	if (scale === "material") return "bg-chip text-ink";
	return "bg-ihh-blue-soft text-ihh-blue";
}
function markBar(mark) {
	if (mark.kind === "task" && mark.scale !== "material") return "bg-ihh-orange text-white";
	if (mark.scale === "large" || mark.scale === "exam") return "bg-danger text-white";
	if (mark.kind === "test") return "bg-ihh-blue text-on-primary";
	return "bg-chip text-ink";
}
function Editor({ cell, staff, date, onClose, onLesson, onMark, onSaved }) {
	const [topic, setTopic] = (0, import_react.useState)(cell.topic);
	const [homework, setHomework] = (0, import_react.useState)(cell.homework);
	const [linkUrl] = (0, import_react.useState)(cell.linkUrl);
	const [title, setTitle] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [sort, setSort] = (0, import_react.useState)(sorts[0].id);
	const [goalIds, setGoalIds] = (0, import_react.useState)([]);
	const [file, setFile] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [lessonBusy, setLessonBusy] = (0, import_react.useState)(false);
	const [markBusy, setMarkBusy] = (0, import_react.useState)(false);
	const [copyOpen, setCopyOpen] = (0, import_react.useState)(false);
	const chosen = sorts.find((item) => item.id === sort) ?? sorts[0];
	async function readFile(list) {
		const picked = list?.[0];
		if (!picked) return;
		const dataUrl = await picked.arrayBuffer();
		const bytes = new Uint8Array(dataUrl);
		let binary = "";
		bytes.forEach((byte) => {
			binary += String.fromCharCode(byte);
		});
		setFile({
			fileName: picked.name,
			fileMime: picked.type || "application/octet-stream",
			fileBase64: btoa(binary)
		});
	}
	const courseId = cell.subjectId ? `${cell.classId}~${cell.subjectId}` : "";
	const jump = "inline-flex h-11 items-center rounded-full border border-line bg-page px-4 text-sm font-semibold text-ihh-blue";
	return overlay(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[80] flex items-end justify-center bg-ink/30 sm:items-center sm:p-3",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Lesuur",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "h-[100dvh] max-h-[100dvh] w-full overflow-y-auto bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:h-auto sm:max-h-[90vh] sm:max-w-3xl sm:rounded-2xl sm:shadow-soft",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								date,
								" · uur ",
								cell.period,
								cell.room ? ` · ${cell.room}` : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-lg font-semibold",
							children: [
								cell.subject,
								" · ",
								cell.className
							]
						}),
						cell.teacher ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: cell.teacher
						}) : null
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm font-medium text-ihh-blue",
						onClick: onClose,
						children: "Sluiten"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [
						staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/afwezigheden",
							search: {
								slot: cell.slotId,
								date
							},
							className: "inline-flex h-11 items-center rounded-full bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
							children: "Aanwezig"
						}) : null,
						staff && cell.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: jump,
							onClick: () => setCopyOpen(true),
							children: "Kopieer deze les"
						}) : null,
						courseId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/vak/$courseId",
							params: { courseId },
							className: jump,
							children: "Naar het vak"
						}) : null,
						staff && cell.subjectId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/punten",
							search: {
								klas: cell.classId,
								vak: cell.subjectId
							},
							className: jump,
							children: "Puntenboek"
						}) : null,
						staff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/leerplandoelen",
							className: jump,
							children: "Leerplandoelen"
						}) : null
					]
				}),
				staff && cell.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-muted",
					children: "Kopieer deze les zet het onderwerp, de fiche en de leerplandoelen op de uren die je aanvinkt. Andere klassen deze week neemt bijvoorbeeld alle techniekuren van het eerste jaar."
				}) : null,
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-ihh-orange",
					children: error
				}) : null,
				!cell.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid gap-4 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold",
							children: "Les"
						}),
						cell.topic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm",
							children: cell.topic
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: "Nog geen lesonderwerp."
						}),
						cell.homework ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 whitespace-pre-wrap text-sm",
							children: cell.homework
						}) : null
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: "Taken en toetsen"
					}), cell.marks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "Niets aangekondigd."
					}) : cell.marks.map((mark) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `rounded-full px-2 py-0.5 text-xs font-medium ${markTone(mark.scale, mark.kind)}`,
								children: markLabel(mark.scale, mark.kind)
							}),
							" ",
							mark.title
						]
					}, mark.id))] })]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid gap-4 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "flex flex-col gap-3 rounded-2xl bg-page p-3",
						onSubmit: (event) => {
							event.preventDefault();
							setLessonBusy(true);
							saveLesson({ data: {
								slotId: cell.slotId,
								occursOn: date,
								topic,
								homework,
								linkUrl,
								...file
							} }).then(() => {
								if (file) onSaved();
								else onLesson(topic, homework);
							}).catch((caught) => setError(errorText(caught))).finally(() => setLessonBusy(false));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold",
								children: "Deze les"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Lesonderwerp",
								value: topic,
								onChange: (event) => setTopic(event.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted",
								children: "Dit staat kort op het rooster. Uitleg, links en leerplandoelen zet je bij Lesinhoud. De eerste regel daarvan vult een leeg lesonderwerp."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex flex-col gap-1.5 text-sm font-medium",
								children: ["Leerstof of huistaak", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: homework,
									onChange: (event) => setHomework(event.target.value),
									className: "min-h-24 rounded-xl border border-line bg-surface px-3 py-2 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								onChange: (event) => void readFile(event.target.files),
								className: "text-sm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								loading: lessonBusy,
								children: "Les bewaren"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "flex flex-col gap-3 rounded-2xl bg-page p-3",
						onSubmit: (event) => {
							event.preventDefault();
							setMarkBusy(true);
							const markTitle = title;
							const markNote = note;
							const markKind = chosen.kind;
							const markScale = chosen.scale;
							saveAssessment({ data: {
								slotId: cell.slotId,
								occursOn: date,
								kind: markKind,
								scale: markScale,
								title: markTitle,
								body: markNote,
								linkUrl,
								goalIds,
								...file
							} }).then((saved) => {
								setTitle("");
								setNote("");
								setGoalIds([]);
								onMark({
									id: saved.id,
									kind: markKind,
									scale: markScale,
									title: markTitle,
									body: markNote,
									linkUrl,
									fileName: file?.fileName ?? null
								});
							}).catch((caught) => setError(errorText(caught))).finally(() => setMarkBusy(false));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold",
								children: "Taak of toets"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5",
								children: sorts.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSort(item.id),
									className: `h-8 rounded-full px-3 text-xs font-medium ${sort === item.id ? markTone(item.scale, item.kind) : "border border-line bg-surface"}`,
									children: item.label
								}, item.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Naam",
								value: title,
								onChange: (event) => setTitle(event.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoalPicker, {
								selected: goalIds,
								onChange: setGoalIds,
								subject: cell.subject,
								slotId: cell.slotId
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex flex-col gap-1.5 text-sm font-medium",
								children: ["Korte uitleg", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									value: note,
									onChange: (event) => setNote(event.target.value),
									className: "min-h-16 rounded-xl border border-line bg-surface px-3 py-2 font-normal"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								variant: "secondary",
								loading: markBusy,
								children: "In de agenda zetten"
							}),
							cell.marks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "flex flex-col gap-1 text-sm",
								children: cell.marks.map((mark) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `rounded-full px-2 py-0.5 text-xs font-medium ${markTone(mark.scale, mark.kind)}`,
										children: markLabel(mark.scale, mark.kind)
									}),
									" ",
									mark.title
								] }, mark.id))
							}) : null
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LessonPack, {
					slotId: cell.slotId,
					date,
					subject: cell.subject,
					marks: cell.marks.map((mark) => ({
						id: mark.id,
						title: mark.title
					})),
					onSaved
				}),
				copyOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyDialog, {
					slotId: cell.slotId,
					date,
					onClose: () => setCopyOpen(false)
				}) : null,
				cell.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RemarkFold, {
					slotId: cell.slotId,
					date
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LessonNotes, {
					slotId: cell.slotId,
					date
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileLinks, { cell })
			]
		})
	}));
}
function RemarkFold({ slotId, date }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	if (!open) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "mt-4 text-sm font-semibold text-ihh-blue",
		onClick: () => setOpen(true),
		children: "Opmerking bij een leerling"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LessonNotes, {
		slotId,
		date
	});
}
function LessonNotes({ slotId, date }) {
	const [desk, setDesk] = (0, import_react.useState)(null);
	const [studentId, setStudentId] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	function load() {
		getLessonNotes({ data: {
			slotId,
			occursOn: date
		} }).then((next) => {
			setDesk(next);
			setStudentId((current) => current || next.students[0]?.id || "");
		}).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [slotId, date]);
	if (!desk) return error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-3 text-sm text-ihh-orange",
		children: error
	}) : null;
	if (!desk.canWrite && desk.notes.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-4 rounded-2xl bg-page p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "Opmerking bij dit uur"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Eén regel voor deze leerling. De leerling en de ouder zien ze. Dit is geen zorgfiche."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-ihh-orange",
				children: error
			}) : null,
			desk.notes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Nog geen opmerking."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 flex flex-col gap-1",
				children: desk.notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start justify-between gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-medium",
							children: [note.name, "."]
						}),
						" ",
						note.body
					] }), desk.canWrite ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "shrink-0 text-xs font-medium text-ihh-blue",
						onClick: () => deleteLessonNote({ data: note.id }).then(load).catch((caught) => setError(errorText(caught))),
						children: "Weg"
					}) : null]
				}, note.id))
			}),
			desk.canWrite ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex flex-col gap-2 sm:flex-row",
				onSubmit: (event) => {
					event.preventDefault();
					saveLessonNote({ data: {
						slotId,
						occursOn: date,
						studentId,
						body
					} }).then(() => {
						setBody("");
						load();
					}).catch((caught) => setError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: studentId,
						onChange: (event) => setStudentId(event.target.value),
						className: "h-11 rounded-xl border border-line bg-surface px-2 text-sm",
						children: desk.students.map((pupil) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: pupil.id,
							children: pupil.name
						}, pupil.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: body,
						onChange: (event) => setBody(event.target.value),
						placeholder: "Boek vergeten",
						maxLength: 160,
						className: "h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						children: "Zetten"
					})
				]
			}) : null
		]
	});
}
function FileLinks({ cell }) {
	const ids = [cell.lessonId ? {
		id: cell.lessonId,
		name: cell.fileName
	} : null, ...cell.marks.map((mark) => ({
		id: mark.id,
		name: mark.fileName
	}))].filter((item) => Boolean(item?.name));
	if (ids.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-3 flex flex-col gap-1",
		children: ids.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "text-left text-sm font-medium text-ihh-blue",
			onClick: () => {
				getPlannerFile({ data: item.id }).then((file) => {
					const binary = atob(file.content);
					const bytes = new Uint8Array(binary.length);
					for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
					const url = URL.createObjectURL(new Blob([bytes], { type: file.mime }));
					const anchor = document.createElement("a");
					anchor.href = url;
					anchor.download = file.name;
					anchor.click();
					URL.revokeObjectURL(url);
				});
			},
			children: item.name
		}, item.id))
	});
}
var todoTone = {
	test: "bg-danger-soft text-danger",
	task: "bg-ihh-blue-soft text-ihh-blue",
	remind: "bg-ihh-orange-soft text-ihh-orange-ink",
	personal: "bg-chip text-ink",
	meeting: "bg-ihh-blue text-on-primary"
};
var todoLabel = {
	test: "Toets",
	task: "Taak",
	remind: "Niet vergeten",
	personal: "To do",
	meeting: "Vergadering"
};
function formatTodoDate(iso) {
	const [year, month, day] = iso.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("nl-BE", {
		weekday: "short",
		day: "numeric",
		month: "short",
		timeZone: "UTC"
	});
}
function TodoCard({ role, teachers, childId, classId, tick, onChanged, onError }) {
	const [items, setItems] = (0, import_react.useState)([]);
	const [date, setDate] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [remind, setRemind] = (0, import_react.useState)(false);
	const [meetDate, setMeetDate] = (0, import_react.useState)("");
	const [meetTime, setMeetTime] = (0, import_react.useState)("12:30");
	const [meetTitle, setMeetTitle] = (0, import_react.useState)("");
	const [meetNote, setMeetNote] = (0, import_react.useState)("");
	const [meetIds, setMeetIds] = (0, import_react.useState)([]);
	const canWrite = role === "student" || role === "teacher" || role === "admin";
	const canMeet = role === "teacher" || role === "admin";
	(0, import_react.useEffect)(() => {
		getPlannerTodos({ data: {
			childId,
			classId
		} }).then(setItems).catch((caught) => onError(errorText(caught)));
	}, [
		childId,
		classId,
		tick
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card xl:sticky xl:top-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Nog te doen en vergaderingen"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Toetsen, taken, to do's en vergaderingen. Wat je plant komt ook in de agenda."
			}),
			items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Niets open tot de komende weken."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex max-h-72 flex-col gap-2 overflow-y-auto",
				children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start justify-between gap-2 rounded-xl bg-page px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `rounded-full px-2 py-0.5 text-xs font-semibold ${todoTone[item.tone]}`,
									children: todoLabel[item.tone]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted",
									children: formatTodoDate(item.date)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 block text-sm font-medium",
								children: item.title
							}),
							item.detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-muted",
								children: item.detail
							}) : null
						]
					}), item.mine ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "shrink-0 text-xs font-semibold text-danger",
						onClick: () => removeOwnPlan({ data: item.id }).then(onChanged).catch((caught) => onError(errorText(caught))),
						children: "Weg"
					}) : null]
				}, item.id))
			}),
			canWrite ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 grid gap-3 border-t border-line pt-3 sm:grid-cols-[10rem_1fr_auto]",
				onSubmit: (event) => {
					event.preventDefault();
					saveOwnPlan({ data: {
						date,
						title,
						remind
					} }).then(() => {
						setTitle("");
						setRemind(false);
						onChanged();
					}).catch((caught) => onError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Datum",
						type: "date",
						value: date,
						onChange: (event) => setDate(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: remind ? "Niet vergeten" : "To do",
						value: title,
						onChange: (event) => setTitle(event.target.value),
						placeholder: "Boek meebrengen",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-end gap-2 pb-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: remind,
								onChange: (event) => setRemind(event.target.checked)
							}), " Niet vergeten"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: "Zetten"
						})]
					})
				]
			}) : null,
			canMeet ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-col gap-3 border-t border-line pt-3",
				onSubmit: (event) => {
					event.preventDefault();
					saveMeeting({ data: {
						date: meetDate,
						time: meetTime,
						title: meetTitle,
						note: meetNote,
						teacherIds: meetIds
					} }).then(() => {
						setMeetTitle("");
						setMeetNote("");
						setMeetIds([]);
						onChanged();
					}).catch((caught) => onError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Vergadering met collega's"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: "Die verschijnt in jouw agenda en bij de collega's die je kiest."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Datum",
								type: "date",
								value: meetDate,
								onChange: (event) => setMeetDate(event.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Uur",
								type: "time",
								value: meetTime,
								onChange: (event) => setMeetTime(event.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Onderwerp",
								value: meetTitle,
								onChange: (event) => setMeetTitle(event.target.value),
								required: true
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Korte notitie",
						value: meetNote,
						onChange: (event) => setMeetNote(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColleagueField, {
						teachers,
						picked: meetIds,
						onChange: setMeetIds
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "outline",
						children: "Vergadering plannen"
					})
				]
			}) : null
		]
	});
}
var SplitComponent = PlannerPage;
//#endregion
export { SplitComponent as component };

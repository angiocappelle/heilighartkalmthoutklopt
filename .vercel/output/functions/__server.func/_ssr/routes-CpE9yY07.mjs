import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { C as Image, F as ChevronRight, I as ChevronLeft, R as CalendarRange, b as Link2, h as Megaphone, n as Users, p as MessageSquareWarning, w as ImagePlus } from "../_libs/lucide-react.mjs";
import { t as PlatformShell } from "./shell-Dy6P3PvH.mjs";
import { a as EditButton, c as canEditHome, i as DutyEditor, n as CardEditor, o as FrameEditor, r as CellEditor, s as LinksEditor, t as CalendarEditor } from "./editor-BqgBp3gK.mjs";
import { r as Route } from "./router-0cz6p7l-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CpE9yY07.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function urlFor(links, placement) {
	if (!placement) return null;
	return links.find((link) => link.placement === placement)?.url ?? null;
}
function TextLink({ action, links }) {
	const url = urlFor(links, action.linkPlacement);
	const className = "font-medium text-ihh-blue underline decoration-ihh-blue/30 underline-offset-2 hover:text-ihh-blue-hover";
	if (url) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		href: url,
		className,
		target: "_blank",
		rel: "noreferrer",
		children: action.label
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className,
		children: action.label
	});
}
function Panel({ id, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id,
		className: "relative scroll-mt-20 rounded-2xl border border-line bg-surface p-4 shadow-soft",
		children
	});
}
function safeImage(value) {
	if (/^https:\/\/\S+$/i.test(value)) return value;
	if (/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(value)) return value;
	return null;
}
function NoticeBlock({ notice, links, onEdit }) {
	if (notice.layout === "card") {
		const image = safeImage(notice.image);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			id: notice.id,
			children: [
				onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute right-3 top-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
						label: "Kaart aanpassen",
						onClick: onEdit
					})
				}) : null,
				image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: image,
					alt: "",
					className: "mb-3 max-h-44 w-full rounded-xl object-cover"
				}) : onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mb-3 flex h-16 items-center justify-center rounded-xl bg-ihh-blue-soft text-ihh-blue",
					"aria-hidden": true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "size-6" })
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "pr-8 text-base font-semibold tracking-tight",
					children: notice.title
				}),
				notice.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm leading-relaxed",
					children: notice.body
				}) : null,
				notice.actions.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: notice.actions.map((action) => {
						const url = urlFor(links, action.linkPlacement);
						const className = "inline-flex h-10 items-center rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-white hover:bg-ihh-blue-hover";
						return url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: url,
							className,
							target: "_blank",
							rel: "noreferrer",
							children: action.label
						}, action.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className,
							children: action.label
						}, action.id);
					})
				}) : null
			]
		});
	}
	if (notice.layout === "myro") {
		const [greeting, points, warning] = notice.body.split("\n\n");
		const [open, online] = notice.actions;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			id: "myro",
			children: [
				onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute right-3 top-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
						label: "Kader aanpassen",
						onClick: onEdit
					})
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-semibold tracking-tight",
					children: notice.title
				}),
				greeting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm font-semibold",
					children: greeting
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm leading-relaxed",
					children: [
						open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextLink, {
							action: open,
							links
						}) : null,
						" om rechtstreeks in de",
						" ",
						online ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextLink, {
							action: online,
							links
						}) : null,
						" te komen voor:"
					]
				}),
				points ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm font-semibold leading-relaxed",
					children: points
				}) : null,
				warning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm leading-relaxed text-muted",
					children: warning
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 inline-flex items-baseline rounded-xl border border-line bg-ihh-blue-soft px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-2xl font-semibold tracking-tight text-ihh-blue",
						children: "My"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-2xl font-semibold tracking-tight text-ihh-orange-ink",
						children: "Ro"
					})]
				})
			]
		});
	}
	if (notice.layout === "incident") {
		const icon = notice.actions.find((action) => action.kind === "icon");
		const link = notice.actions.find((action) => action.kind === "link");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			id: "incident",
			children: [
				onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute right-3 top-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
						label: "Kader aanpassen",
						onClick: onEdit
					})
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-semibold tracking-tight",
					children: notice.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": icon?.label ?? "Melding doen",
						className: "flex size-11 shrink-0 items-center justify-center rounded-xl bg-ihh-orange-soft text-ihh-orange-ink",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareWarning, {
							className: "size-5",
							"aria-hidden": true
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-relaxed",
						children: notice.body
					})]
				}),
				link ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextLink, {
						action: link,
						links
					})
				}) : null
			]
		});
	}
	if (notice.layout === "zip-links") {
		const lines = notice.body.split("\n").filter((line) => line.trim().length > 0);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			id: "activiteiten",
			children: [
				onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute right-3 top-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
						label: "Kader aanpassen",
						onClick: onEdit
					})
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-semibold text-ihh-blue",
					children: notice.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-col gap-3 text-sm leading-relaxed",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						lines[0],
						" ",
						notice.actions[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextLink, {
							action: notice.actions[0],
							links
						}) : null,
						" om deze digitaal te raadplegen."
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						lines[1],
						": ",
						notice.actions[1] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextLink, {
							action: notice.actions[1],
							links
						}) : null
					] })]
				})
			]
		});
	}
	if (notice.layout === "file") {
		const file = notice.actions[0];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			id: "evacuatie",
			children: [
				onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute right-3 top-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
						label: "Kader aanpassen",
						onClick: onEdit
					})
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-semibold text-ihh-blue",
					children: notice.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex items-center justify-between gap-3",
					children: [file ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextLink, {
							action: file,
							links
						})
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex size-12 shrink-0 items-center justify-center rounded-xl bg-ok-soft text-ok",
						"aria-hidden": true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "size-6" })
					})]
				})
			]
		});
	}
	if (notice.layout === "banner") {
		const action = notice.actions[0];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			id: "sharepoint",
			className: "relative scroll-mt-20",
			children: [onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute -right-1 -top-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
					label: "Kader aanpassen",
					onClick: onEdit
				})
			}) : null, action ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextLink, {
				action: {
					...action,
					label: notice.body
				},
				links
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: notice.body
			})]
		});
	}
	if (notice.layout === "solo-link") {
		const action = notice.actions[0];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			id: "uitstappen",
			className: "relative scroll-mt-20 px-1",
			children: [onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute right-0 -top-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
					label: "Kader aanpassen",
					onClick: onEdit
				})
			}) : null, action ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextLink, {
				action,
				links
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: notice.title
			})]
		});
	}
	if (notice.layout === "title") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		id: notice.id,
		children: [onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "absolute right-3 top-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
				label: "Kader aanpassen",
				onClick: onEdit
			})
		}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "pr-8 text-base font-semibold tracking-tight",
			children: notice.title
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		id: notice.id,
		children: [
			onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute right-3 top-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
					label: "Kader aanpassen",
					onClick: onEdit
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "pr-8 text-base font-semibold tracking-tight",
				children: notice.title
			}),
			notice.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm leading-relaxed",
				children: notice.body
			}) : null,
			notice.actions.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 flex flex-col gap-1",
				children: notice.actions.map((action) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextLink, {
						action,
						links
					})
				}, action.id))
			}) : null
		]
	});
}
var MONTHS = [
	"januari",
	"februari",
	"maart",
	"april",
	"mei",
	"juni",
	"juli",
	"augustus",
	"september",
	"oktober",
	"november",
	"december"
];
var WEEKDAYS = [
	"ma",
	"di",
	"wo",
	"do",
	"vr",
	"za",
	"zo"
];
function monthParts(iso) {
	const [year, month] = iso.split("-").map(Number);
	return {
		year,
		month
	};
}
function pad(value) {
	return String(value).padStart(2, "0");
}
function buildCells(year, month) {
	const firstWeekday = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
	const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
	const prevDays = new Date(Date.UTC(year, month - 1, 0)).getUTCDate();
	const cells = [];
	for (let index = firstWeekday; index > 0; index -= 1) {
		const day = prevDays - index + 1;
		const date = new Date(Date.UTC(year, month - 2, day));
		cells.push({
			iso: date.toISOString().slice(0, 10),
			day,
			inMonth: false
		});
	}
	for (let day = 1; day <= daysInMonth; day += 1) cells.push({
		iso: `${year}-${pad(month)}-${pad(day)}`,
		day,
		inMonth: true
	});
	let next = 1;
	while (cells.length % 7 !== 0) {
		const date = new Date(Date.UTC(year, month, next));
		cells.push({
			iso: date.toISOString().slice(0, 10),
			day: next,
			inMonth: false
		});
		next += 1;
	}
	return cells;
}
function MonthCalendar({ today, selectedIso, onSelect }) {
	const initial = monthParts(today);
	const [cursor, setCursor] = (0, import_react.useState)(initial);
	const cells = (0, import_react.useMemo)(() => buildCells(cursor.year, cursor.month), [cursor.year, cursor.month]);
	function shift(delta) {
		setCursor((current) => {
			const date = new Date(Date.UTC(current.year, current.month - 1 + delta, 1));
			return {
				year: date.getUTCFullYear(),
				month: date.getUTCMonth() + 1
			};
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-soft",
		"aria-label": "Maandkalender",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "flex size-10 items-center justify-center rounded-xl text-ihh-blue hover:bg-ihh-blue-soft",
					"aria-label": "Vorige maand",
					onClick: () => shift(-1),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
						className: "size-4",
						"aria-hidden": true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "text-base font-semibold text-ihh-blue",
					children: [
						MONTHS[cursor.month - 1],
						" ",
						cursor.year
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "flex size-10 items-center justify-center rounded-xl text-ihh-blue hover:bg-ihh-blue-soft",
					"aria-label": "Volgende maand",
					onClick: () => shift(1),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
						className: "size-4",
						"aria-hidden": true
					})
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 grid grid-cols-7 gap-y-1 text-center",
			children: [WEEKDAYS.map((day) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "py-1 text-xs font-medium text-muted",
				children: day
			}, day)), cells.map((cell) => {
				const isToday = cell.iso === today;
				const isSelected = cell.iso === selectedIso;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onSelect(cell.iso),
					"aria-current": isToday ? "date" : void 0,
					"aria-pressed": isSelected,
					className: `mx-auto flex size-9 items-center justify-center rounded-full text-sm ${isSelected ? "bg-ihh-blue font-semibold text-on-primary" : isToday ? "ring-2 ring-ihh-blue ring-offset-2 ring-offset-surface" : cell.inMonth ? "text-ink hover:bg-ihh-blue-soft" : "text-muted hover:bg-chip"}`,
					children: cell.day
				}, cell.iso);
			})]
		})]
	});
}
function lines(value) {
	return value.split("\n").filter((line) => line.length > 0);
}
function cellMatchesDay(dayLabel, iso) {
	const found = dayLabel.match(/(\d{1,2})\/(\d{1,2})/);
	const parts = iso.split("-");
	if (!found || parts.length !== 3) return false;
	return Number(found[1]) === Number(parts[2]) && Number(found[2]) === Number(parts[1]);
}
function WeekBoard({ duties, weeks, selectedIso, onEditDuty, onEditCell, onEditBoard }) {
	const left = weeks.filter((cell) => cell.weekIndex === 0);
	const right = weeks.filter((cell) => cell.weekIndex === 1);
	const rows = Math.max(left.length, right.length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "weekkalender",
		className: "scroll-mt-20",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "flex items-center gap-2 text-lg font-semibold text-ihh-blue",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarRange, {
					className: "size-5",
					"aria-hidden": true
				}), "Weekkalender"]
			}), onEditBoard ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onEditBoard,
				className: "inline-flex h-10 items-center gap-2 rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-white hover:bg-ihh-blue-hover",
				children: "Kalender aanpassen"
			}) : null]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3 overflow-hidden rounded-2xl border border-line bg-surface shadow-soft",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[680px] border-collapse text-left text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
							className: "px-3 py-3 text-center text-sm font-semibold tracking-wide text-ink",
							children: "WEEKKALENDER"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
							className: "bg-ihh-blue-soft",
							children: duties.map((duty) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
								scope: "col",
								className: "border border-line px-3 py-2 align-top font-semibold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: duty.heading }), onEditDuty ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
										label: "Kolom aanpassen",
										onClick: () => onEditDuty(duty)
									}) : null]
								}), lines(duty.detail).map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-0.5 block font-medium text-ink",
									children: line
								}, line))]
							}, duty.position))
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: Array.from({ length: rows }, (_, index) => {
							const a = left[index];
							const b = right[index];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DayCell, {
									cell: a,
									selectedIso
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventCell, {
									cell: a,
									selectedIso,
									onEdit: onEditCell
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DayCell, {
									cell: b,
									selectedIso
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventCell, {
									cell: b,
									selectedIso,
									onEdit: onEditCell
								})
							] }, a?.dayLabel ?? index);
						}) })
					]
				})
			})
		})]
	});
}
function DayCell({ cell, selectedIso }) {
	const active = cell ? cellMatchesDay(cell.dayLabel, selectedIso) : false;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
		scope: "row",
		className: `w-[18%] border border-line px-3 py-3 align-top font-semibold ${active ? "bg-ihh-orange-soft" : "bg-surface"}`,
		children: cell?.dayLabel
	});
}
function EventCell({ cell, selectedIso, onEdit }) {
	const active = cell ? cellMatchesDay(cell.dayLabel, selectedIso) : false;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
		className: `w-[32%] border border-line px-3 py-3 align-top ${active ? "bg-ihh-orange-soft" : "bg-surface"}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: cell ? lines(cell.body).map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block leading-relaxed",
				children: line
			}, line)) : null }), cell && onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
				label: "Dag aanpassen",
				onClick: () => onEdit(cell)
			}) : null]
		})
	});
}
function StartPage({ data }) {
	const router = useRouter();
	const [selectedIso, setSelectedIso] = (0, import_react.useState)(data.today);
	const [canEdit, setCanEdit] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)(null);
	const left = data.notices.filter((notice) => notice.region === "left");
	const center = data.notices.filter((notice) => notice.region === "center");
	const right = data.notices.filter((notice) => notice.region === "right");
	const menuLinks = data.links.filter((link) => link.showInMenu && link.url);
	(0, import_react.useEffect)(() => {
		canEditHome().then(setCanEdit).catch(() => setCanEdit(false));
	}, []);
	function saved() {
		setDraft(null);
		router.invalidate();
	}
	function editNotice(notice, region) {
		if (notice.layout === "card" && region !== "center") setDraft({
			kind: "card",
			notice,
			region
		});
		else setDraft({
			kind: "frame",
			notice
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PlatformShell, {
		data,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid items-start gap-4 px-3 py-4 lg:grid-cols-[minmax(240px,280px)_minmax(0,1fr)_minmax(240px,300px)]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					id: "mededelingen",
					className: "order-2 flex scroll-mt-20 flex-col gap-3 lg:order-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 px-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "flex items-center gap-2 text-lg font-semibold text-ihh-blue",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, {
								className: "size-5",
								"aria-hidden": true
							}), "Mededelingen"]
						}), canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setDraft({
								kind: "card",
								notice: null,
								region: "left"
							}),
							className: "inline-flex h-9 items-center gap-1 rounded-xl border border-line bg-surface px-2 text-sm font-medium text-ihh-blue hover:bg-ihh-blue-soft",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {
								className: "size-4",
								"aria-hidden": true
							}), "Kaart"]
						}) : null]
					}), left.map((notice) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoticeBlock, {
						notice,
						links: data.links,
						onEdit: canEdit ? () => editNotice(notice, "left") : void 0
					}, notice.id))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "order-1 flex min-w-0 flex-col gap-4 lg:order-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeekBoard, {
						duties: data.duties,
						weeks: data.weeks,
						selectedIso,
						onEditDuty: canEdit ? (duty) => setDraft({
							kind: "duty",
							duty
						}) : void 0,
						onEditCell: canEdit ? (cell) => setDraft({
							kind: "cell",
							cell
						}) : void 0,
						onEditBoard: canEdit ? () => setDraft({ kind: "calendar" }) : void 0
					}), center.map((notice) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoticeBlock, {
						notice,
						links: data.links,
						onEdit: canEdit ? () => editNotice(notice, "center") : void 0
					}, notice.id))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "order-3 flex flex-col gap-3",
					children: [
						canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-end px-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setDraft({
									kind: "card",
									notice: null,
									region: "right"
								}),
								className: "inline-flex h-9 items-center gap-1 rounded-xl border border-line bg-surface px-2 text-sm font-medium text-ihh-blue hover:bg-ihh-blue-soft",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {
									className: "size-4",
									"aria-hidden": true
								}), "Kaart rechts"]
							})
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthCalendar, {
							today: data.today,
							selectedIso,
							onSelect: setSelectedIso
						}),
						right.map((notice) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoticeBlock, {
							notice,
							links: data.links,
							onEdit: canEdit ? () => editNotice(notice, "right") : void 0
						}, notice.id)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "rounded-2xl border border-line bg-surface p-4 shadow-soft",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "flex items-center gap-2 text-base font-semibold text-ihh-blue",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
										className: "size-4",
										"aria-hidden": true
									}), "Links"]
								}), canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
									label: "Links aanpassen",
									onClick: () => setDraft({ kind: "links" })
								}) : null]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 flex flex-col gap-2 text-sm",
								children: menuLinks.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: link.url ?? "#",
									className: "font-medium text-ihh-blue underline decoration-ihh-blue/30 underline-offset-2",
									target: "_blank",
									rel: "noreferrer",
									children: link.label
								}) }, link.id))
							})]
						})
					]
				})
			]
		}), draft ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-40 flex items-end justify-center bg-ink/30 p-3 sm:items-center",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": "Aanpassen",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface p-4 shadow-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-3 text-lg font-semibold",
						children: draft.kind === "links" ? "Links" : draft.kind === "frame" ? "Kader" : draft.kind === "duty" ? "Kolom" : draft.kind === "calendar" ? "Weekkalender" : draft.kind === "card" ? "Kaart" : "Dag"
					}),
					draft.kind === "frame" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FrameEditor, {
						notice: draft.notice,
						links: data.links,
						onClose: () => setDraft(null),
						onSaved: saved
					}) : null,
					draft.kind === "duty" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DutyEditor, {
						duty: draft.duty,
						onClose: () => setDraft(null),
						onSaved: saved
					}) : null,
					draft.kind === "cell" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CellEditor, {
						cell: draft.cell,
						onClose: () => setDraft(null),
						onSaved: saved
					}) : null,
					draft.kind === "links" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinksEditor, {
						links: data.links,
						onClose: () => setDraft(null),
						onSaved: saved
					}) : null,
					draft.kind === "calendar" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarEditor, {
						weeks: data.weeks,
						onClose: () => setDraft(null),
						onSaved: saved
					}) : null,
					draft.kind === "card" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardEditor, {
						notice: draft.notice,
						links: data.links,
						region: draft.region,
						onClose: () => setDraft(null),
						onSaved: saved
					}) : null
				]
			})
		}) : null]
	});
}
function Home() {
	const data = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StartPage, { data });
}
//#endregion
export { Home as component };

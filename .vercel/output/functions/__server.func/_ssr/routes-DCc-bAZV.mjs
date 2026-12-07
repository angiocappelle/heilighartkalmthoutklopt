import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { H as Link2, I as Megaphone, J as Image, N as MessageSquareWarning, P as MessageCircle, St as CalendarDays, Y as ImagePlus, b as School, ct as ExternalLink, d as Star, ft as ClipboardList, gt as ChevronLeft, ht as ChevronRight, pt as ClipboardCheck, r as Users, xt as CalendarRange } from "../_libs/lucide-react.mjs";
import { C as useRouter, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-EWes_vE0.mjs";
import { r as getJoinAlert } from "./api-B6KzNZCR.mjs";
import { F as useCurrentUserState, b as rememberedChild, i as PlatformShell, r as MicrosoftPlacesCard, y as rememberChild } from "./shell-B3fjkfdL.mjs";
import { a as EditButton, c as canEditHome, i as DutyEditor, n as CardEditor, o as FrameEditor, r as CellEditor, s as LinksEditor, t as CalendarEditor } from "./editor-DGZFaH2O.mjs";
import { n as useLook, t as LookSwitch } from "./look-B0kZH93z.mjs";
import { i as Route } from "./router-D6JIHT3i.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DCc-bAZV.js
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
var getTodayBoard = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("a2cf7b7a143b2e8e736ae70aed8741fe5f78ae8817321c2478e1822db7aa7358"));
function nice(iso) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
	const [year, month, day] = iso.split("-");
	return `${day}/${month}`;
}
function TodayBoard({ fresh = false }) {
	const [board, setBoard] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getTodayBoard().then(setBoard).catch(() => setBoard(null));
	}, []);
	if (!board || board.role === "member") return null;
	if (fresh && board.role === "student") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudentFresh, { board });
	if (fresh && board.role === "teacher") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherFresh, { board });
	if (fresh && board.role === "parent") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParentFresh, { board });
	if (fresh && board.role === "admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminFresh, { board });
	if (board.role === "admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-ihh-blue",
				children: "Vandaag"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Secretariaat"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: [
					board.unread,
					" ongelezen ",
					board.unread === 1 ? "bericht" : "berichten",
					". De schoolpagina hieronder blijft voor iedereen zichtbaar."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/berichten",
					className: "inline-flex h-10 items-center rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-on-primary",
					children: "Berichten"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/admin/$tab",
					params: { tab: "leerlingen" },
					className: "inline-flex h-10 items-center rounded-xl border border-line px-3 text-sm font-semibold",
					children: "Administratie"
				})]
			})
		]
	});
	if (board.role === "student") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudentToday, { board });
	if (board.role === "teacher") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherToday, { board });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParentToday, { board });
}
function StudentToday({ board }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "px-1 text-sm font-semibold text-ink",
		children: ["Vandaag · ", board.name]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2 flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible xl:grid-cols-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "w-44 shrink-0 rounded-2xl bg-ihh-blue p-3 text-on-primary shadow-soft sm:w-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold text-white/80",
						children: "Volgende les"
					}),
					board.next ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-base font-semibold",
						children: board.next.subject
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-white/80",
						children: [
							"Uur ",
							board.next.period,
							board.next.room ? ` · lokaal ${board.next.room}` : ""
						]
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-white/80",
						children: "Geen les meer op het rooster."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/planner",
						className: "mt-2 inline-block text-sm font-semibold text-white",
						children: "Agenda"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "w-44 shrink-0 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:w-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold",
					children: "Taken en toetsen"
				}), board.tasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Niets meer deze week."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 flex flex-col gap-1 text-sm",
					children: board.tasks.slice(0, 4).map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: task.kind === "test" ? "font-semibold text-danger" : "font-semibold text-ihh-orange-ink",
							children: task.kind === "test" ? "Toets" : "Taak"
						}),
						" ",
						task.title,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: nice(task.date)
						})
					] }, `${task.date}-${task.title}`))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "w-44 shrink-0 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:w-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Nieuwe punten"
					}),
					board.grades.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Nog niets zichtbaar."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-1 flex flex-col gap-1 text-sm",
						children: board.grades.slice(0, 3).map((grade) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							grade.subject,
							" · ",
							grade.score,
							"/",
							grade.max
						] }, `${grade.subject}-${grade.date}`))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/punten",
						search: {
							klas: "",
							vak: ""
						},
						className: "mt-2 inline-block text-sm font-semibold text-ihh-blue",
						children: "Punten"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "w-44 shrink-0 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:w-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Berichten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-2xl font-semibold",
						children: board.unread
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "ongelezen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/berichten",
						className: "mt-2 inline-block text-sm font-semibold text-ihh-blue",
						children: "Openen"
					})
				]
			})
		]
	})] });
}
function TeacherToday({ board }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "px-1 text-sm font-semibold text-ink",
		children: ["Vandaag · ", board.name]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,1fr)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-sm font-semibold",
			children: "Mijn lessen"
		}), board.lessons.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted",
			children: "Geen les op dit rooster vandaag."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 flex flex-col gap-2",
			children: board.lessons.map((lesson) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex flex-col gap-2 rounded-2xl border border-line bg-surface px-3 py-3 shadow-soft sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-semibold",
							children: ["Uur ", lesson.period]
						}),
						" ",
						lesson.subject,
						" · ",
						lesson.className,
						lesson.room ? ` · ${lesson.room}` : ""
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/afwezigheden",
					search: {
						slot: lesson.slotId,
						date: lesson.date
					},
					className: "inline-flex h-11 items-center justify-center rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-on-primary",
					children: "Aanwezigheden opnemen"
				})]
			}, lesson.slotId))
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold",
				children: "Vervangingen en toezichten"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: "Vergaderingen en extra uren van vandaag. Een losse vervanging zet je als extra les in de agenda."
			}),
			board.extras.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Niets extra vandaag."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 flex flex-col gap-1 text-sm",
				children: board.extras.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: item.title
					}),
					" ",
					item.detail
				] }, item.detail))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#weekkalender",
				className: "mt-2 inline-block text-sm font-semibold text-ihh-blue",
				children: "Weekkalender van het personeel"
			})
		] })]
	})] });
}
function ParentToday({ board }) {
	const [childId, setChildId] = (0, import_react.useState)(board.children[0]?.id ?? "");
	(0, import_react.useEffect)(() => {
		const stored = rememberedChild();
		if (stored && board.children.some((item) => item.id === stored)) setChildId(stored);
	}, [board.children]);
	const child = board.children.find((item) => item.id === childId) ?? board.children[0] ?? null;
	const grades = board.grades.filter((item) => item.childId === child?.id).slice(0, 3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "px-1 text-sm font-semibold text-ink",
			children: ["Vandaag · ", board.name]
		}),
		board.children.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-2 flex flex-wrap gap-2",
			children: board.children.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => {
					setChildId(item.id);
					rememberChild(item.id);
				},
				className: `h-9 rounded-full px-3 text-sm font-semibold ${item.id === child?.id ? "bg-ihh-blue text-on-primary" : "border border-line bg-page"}`,
				children: item.name
			}, item.id))
		}) : null,
		child ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChildCards, {
			child,
			grades,
			unread: board.unread
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Nog geen kind gekoppeld."
		})
	] });
}
function ChildCards({ child, grades, unread }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "w-44 shrink-0 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:w-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Recente punten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: [child.name, child.className ? ` · ${child.className}` : ""]
					}),
					grades.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Nog niets zichtbaar."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-1 text-sm",
						children: grades.map((grade) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							grade.subject,
							" · ",
							grade.score,
							"/",
							grade.max
						] }, grade.subject))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/punten",
						search: {
							klas: "",
							vak: ""
						},
						className: "mt-2 inline-block text-sm font-semibold text-ihh-blue",
						children: "Alle punten"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "w-44 shrink-0 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:w-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Afwezigheden"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted",
						children: [
							"Een attest of een melding voor ",
							child.name.split(" ")[0],
							"."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/afwezigheden",
						search: {
							slot: "",
							date: ""
						},
						className: "mt-2 inline-block text-sm font-semibold text-ihh-blue",
						children: "Melden"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "w-44 shrink-0 rounded-2xl border border-line bg-surface p-3 shadow-soft sm:w-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Berichten"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-2xl font-semibold",
						children: unread
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/berichten",
						className: "mt-2 inline-block text-sm font-semibold text-ihh-blue",
						children: "Openen"
					})
				]
			})
		]
	});
}
function Tile({ href, label, value, hint, icon: Icon, search }) {
	const className = "flex min-h-24 items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-soft";
	const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "min-w-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block text-sm text-muted",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block truncate text-2xl font-semibold leading-tight",
				children: value
			}),
			hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block truncate text-sm text-muted",
				children: hint
			}) : null
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
		className: "size-8 shrink-0 text-ihh-blue",
		strokeWidth: 1.75,
		"aria-hidden": true
	})] });
	if (href === "/punten") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/punten",
		search: {
			klas: "",
			vak: ""
		},
		className,
		children: body
	});
	if (href === "/berichten") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/berichten",
		className,
		children: body
	});
	if (href === "/afwezigheden") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/afwezigheden",
		search: search ?? {
			slot: "",
			date: ""
		},
		className,
		children: body
	});
	if (href === "/admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/admin/$tab",
		params: { tab: "leerlingen" },
		className,
		children: body
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/planner",
		className,
		children: body
	});
}
function StudentFresh({ board }) {
	const grade = board.grades[0];
	const next = board.next;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
				href: "/planner",
				label: "Agenda",
				value: next?.subject ?? "Geen les",
				hint: next ? `uur ${next.period}${next.room ? ` · lokaal ${next.room}` : ""}` : "niets meer vandaag",
				icon: CalendarDays
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
				href: "/planner",
				label: "Taken",
				value: String(board.tasks.length),
				hint: board.tasks[0]?.title ?? "deze week",
				icon: ClipboardList
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
				href: "/punten",
				label: "Punten",
				value: grade ? `${grade.score}/${grade.max}` : "–",
				hint: grade?.subject ?? "nog niets",
				icon: Star
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
				href: "/berichten",
				label: "Berichten",
				value: String(board.unread),
				hint: "ongelezen",
				icon: MessageCircle
			})
		]
	});
}
function TeacherFresh({ board }) {
	const next = board.lessons[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						href: "/planner",
						label: "Agenda",
						value: next?.subject ?? "Geen les",
						hint: next ? `uur ${next.period} · ${next.className}` : "niets meer vandaag",
						icon: CalendarDays
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						href: "/berichten",
						label: "Berichten",
						value: String(board.unread),
						hint: "ongelezen",
						icon: MessageCircle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
						href: "/afwezigheden",
						search: next ? {
							slot: next.slotId,
							date: next.date
						} : {
							slot: "",
							date: ""
						},
						label: "Aanwezig",
						value: String(board.lessons.length),
						hint: "lessen vandaag",
						icon: ClipboardCheck
					})
				]
			}),
			board.lessons.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-2",
				children: board.lessons.map((lesson) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-col gap-2 rounded-2xl border border-line bg-surface px-4 py-3 shadow-soft sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
							className: "size-4 shrink-0 text-ihh-blue",
							"aria-hidden": true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold",
								children: lesson.subject
							}),
							" · uur ",
							lesson.period,
							" · ",
							lesson.className,
							lesson.room ? ` · lokaal ${lesson.room}` : ""
						] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/afwezigheden",
						search: {
							slot: lesson.slotId,
							date: lesson.date
						},
						className: "inline-flex h-11 items-center justify-center rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-on-primary",
						children: "Aanwezig"
					})]
				}, lesson.slotId))
			}) : null,
			board.extras.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "text-sm text-muted",
				children: board.extras.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold text-ink",
						children: item.title
					}),
					" ",
					item.detail
				] }, item.detail))
			}) : null
		]
	});
}
function ParentFresh({ board }) {
	const [childId, setChildId] = (0, import_react.useState)(board.children[0]?.id ?? "");
	(0, import_react.useEffect)(() => {
		const stored = rememberedChild();
		if (stored && board.children.some((item) => item.id === stored)) setChildId(stored);
	}, [board.children]);
	const child = board.children.find((item) => item.id === childId) ?? board.children[0] ?? null;
	const grade = board.grades.find((item) => item.childId === child?.id);
	if (!child) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "Nog geen kind gekoppeld."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-3",
		children: [board.children.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: board.children.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => {
					setChildId(item.id);
					rememberChild(item.id);
				},
				className: `h-10 rounded-full px-3 text-sm font-semibold ${item.id === child.id ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`,
				children: item.name
			}, item.id))
		}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
					href: "/planner",
					label: "Agenda",
					value: child.name.split(" ")[0],
					hint: child.className || "rooster",
					icon: CalendarDays
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
					href: "/berichten",
					label: "Berichten",
					value: String(board.unread),
					hint: "ongelezen",
					icon: MessageCircle
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
					href: "/punten",
					label: "Punten",
					value: grade ? `${grade.score}/${grade.max}` : "–",
					hint: grade?.subject ?? "nog niets",
					icon: Star
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
					href: "/afwezigheden",
					label: "Afwezig",
					value: "Melden",
					hint: child.name.split(" ")[0],
					icon: ClipboardCheck
				})
			]
		})]
	});
}
function AdminFresh({ board }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
				href: "/planner",
				label: "Agenda",
				value: "Openen",
				hint: "rooster van de school",
				icon: CalendarDays
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
				href: "/berichten",
				label: "Berichten",
				value: String(board.unread),
				hint: "ongelezen",
				icon: MessageCircle
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tile, {
				href: "/admin",
				label: "Administratie",
				value: "Leerlingen",
				hint: "klassen en accounts",
				icon: Users
			})
		]
	});
}
function JoinAlert() {
	const [count, setCount] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		getJoinAlert().then((next) => setCount(next.count)).catch(() => setCount(0));
	}, []);
	if (count < 1) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/admin/$tab",
		params: { tab: "aanvragen" },
		className: "mb-4 flex items-center justify-between gap-3 rounded-2xl border border-ihh-orange bg-ihh-orange/15 px-4 py-3 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-semibold",
			children: count === 1 ? "1 persoon wacht op toelating." : `${count} mensen wachten op toelating.`
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-semibold text-ihh-blue",
			children: "Open de aanmeldingen"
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
function WeekBoard({ duties, weeks, selectedIso, onEditDuty, onEditCell, onEditBoard, variant = "table" }) {
	const left = weeks.filter((cell) => cell.weekIndex === 0);
	const right = weeks.filter((cell) => cell.weekIndex === 1);
	const rows = Math.max(left.length, right.length);
	const [showNext, setShowNext] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "weekkalender",
		className: "scroll-mt-20",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: variant === "list" ? "flex flex-wrap items-center justify-between gap-2" : "flex flex-wrap items-center justify-between gap-2",
				children: [variant === "list" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setShowNext((value) => !value),
					className: "inline-flex h-10 items-center gap-1 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-ihh-blue shadow-soft",
					children: [showNext ? "Deze week" : "Volgende week", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
						className: `size-4 ${showNext ? "rotate-180" : ""}`,
						"aria-hidden": true
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "flex items-center gap-2 text-lg font-semibold text-ink",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarRange, {
						className: "size-5 text-ihh-blue",
						"aria-hidden": true
					}), "Weekkalender"]
				}), onEditBoard ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onEditBoard,
					className: variant === "list" ? "text-sm font-semibold text-ihh-blue" : "inline-flex h-10 items-center gap-2 rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-white hover:bg-ihh-blue-hover",
					children: "Kalender aanpassen"
				}) : null]
			}),
			variant === "list" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2",
				children: showNext ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeekCard, {
					title: "Volgende week",
					duties: [duties[2], duties[3]],
					cells: right,
					selectedIso,
					onEditCell,
					onEditDuty
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeekCard, {
					title: "Deze week",
					duties: [duties[0], duties[1]],
					cells: left,
					selectedIso,
					onEditCell,
					onEditDuty
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-col gap-4 lg:hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneWeek, {
					title: duties[0]?.heading || "Deze week",
					note: duties[1],
					cells: left,
					selectedIso,
					onEdit: onEditCell
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneWeek, {
					title: duties[2]?.heading || "Volgende week",
					note: duties[3],
					cells: right,
					selectedIso,
					onEdit: onEditCell
				})]
			}),
			variant === "list" ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 hidden overflow-hidden rounded-2xl border border-line bg-surface shadow-soft lg:block",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[680px] border-collapse text-left text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
								className: "sr-only",
								children: "Weekkalender"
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
			})
		]
	});
}
function dutyText(duty) {
	if (!duty) return "";
	return [duty.heading, ...lines(duty.detail)].filter(Boolean).join(" · ");
}
function WeekCard({ title, duties, cells, selectedIso, onEditCell, onEditDuty }) {
	const subtitle = duties.map(dutyText).filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "overflow-hidden rounded-2xl border border-line bg-surface shadow-soft",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex items-start justify-between gap-2 border-b border-line px-4 py-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "flex items-center gap-2 text-base font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarRange, {
						className: "size-5 text-ihh-blue",
						"aria-hidden": true
					}), title]
				}), subtitle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-0.5 text-sm text-muted",
					children: subtitle
				}) : null]
			}), onEditDuty ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "flex shrink-0 gap-1",
				children: duties.filter((duty) => Boolean(duty)).map((duty) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
					label: `${duty.heading || title} aanpassen`,
					onClick: () => onEditDuty(duty)
				}, duty.position))
			}) : null]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: cells.map((cell) => {
			const active = cellMatchesDay(cell.dayLabel, selectedIso);
			const body = lines(cell.body);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: `flex items-start justify-between gap-3 border-t border-line px-4 py-3.5 first:border-t-0 ${active ? "bg-ihh-blue-soft" : ""}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex shrink-0 items-center gap-2 font-semibold text-ihh-blue",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
							className: "size-4",
							"aria-hidden": true
						}), cell.dayLabel]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "min-w-0 flex-1 text-right text-sm",
						children: body.map((line, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block",
							children: line
						}, `${index}-${line}`))
					}),
					onEditCell ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
						label: "Dag aanpassen",
						onClick: () => onEditCell(cell)
					}) : null
				]
			}, `${cell.weekIndex}-${cell.dayIndex}`);
		}) })]
	});
}
function PhoneWeek({ title, note, cells, selectedIso, onEdit, plain = false }) {
	if (cells.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-2",
		children: [
			title ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "px-1 text-sm font-semibold text-ink",
				children: title
			}) : null,
			note && (note.heading || note.detail) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rounded-xl bg-ihh-blue-soft px-3 py-2 text-sm",
				children: [note.heading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-semibold",
					children: note.heading
				}) : null, lines(note.detail).map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-0.5 block",
					children: line
				}, line))]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "overflow-hidden rounded-2xl border border-line bg-surface shadow-soft",
				children: cells.map((cell) => {
					const active = cellMatchesDay(cell.dayLabel, selectedIso);
					const first = lines(cell.body)[0] ?? "";
					if (plain) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: `flex items-center justify-between gap-3 border-t border-line px-4 py-3.5 first:border-t-0 ${active ? "bg-ihh-blue-soft" : ""}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 font-semibold text-ihh-blue",
								children: cell.dayLabel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "min-w-0 flex-1 truncate text-right text-sm",
								children: first
							}),
							onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
								label: "Dag aanpassen",
								onClick: () => onEdit(cell)
							}) : null
						]
					}, `${cell.weekIndex}-${cell.dayIndex}`);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: `border-t border-line px-3 py-3 first:border-t-0 ${active ? "bg-ihh-orange-soft" : ""}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: cell.dayLabel
								}), lines(cell.body).map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm leading-relaxed text-muted",
									children: line
								}, line))]
							}), onEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
								label: "Dag aanpassen",
								onClick: () => onEdit(cell)
							}) : null]
						})
					}, `${cell.weekIndex}-${cell.dayIndex}`);
				})
			})
		]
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
function emptyForVisitor(notice) {
	const body = notice.body.trim();
	const image = notice.image.trim();
	const buttons = notice.actions.filter((action) => action.label.trim());
	if (notice.layout === "card" && !body && !image && buttons.length === 0) return true;
	return /info of knop/i.test(notice.title) && !body && !image && buttons.length === 0;
}
function StartPage({ data }) {
	const router = useRouter();
	const { user } = useCurrentUserState();
	const [selectedIso, setSelectedIso] = (0, import_react.useState)(data.today);
	const [canEdit, setCanEdit] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)(null);
	const [pane, setPane] = (0, import_react.useState)("week");
	const [look, setLook] = useLook();
	const left = data.notices.filter((notice) => notice.region === "left" && (canEdit || !emptyForVisitor(notice)));
	const center = data.notices.filter((notice) => notice.region === "center" && (canEdit || !emptyForVisitor(notice)));
	const right = data.notices.filter((notice) => notice.region === "right" && (canEdit || !emptyForVisitor(notice)));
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
			className: "mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookSwitch, {
					look,
					onChange: setLook
				})
			}), look === "nieuw" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TodayBoard, { fresh: true }) : null,
				user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JoinAlert, {}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeekBoard, {
					duties: data.duties,
					weeks: data.weeks,
					selectedIso,
					variant: "list",
					onEditDuty: canEdit ? (duty) => setDraft({
						kind: "duty",
						duty
					}) : void 0,
					onEditCell: canEdit ? (cell) => setDraft({
						kind: "cell",
						cell
					}) : void 0,
					onEditBoard: canEdit ? () => setDraft({ kind: "calendar" }) : void 0
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid items-start gap-4 lg:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthCalendar, {
							today: data.today,
							selectedIso,
							onSelect: setSelectedIso
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinksCard, {
							menuLinks,
							canEdit,
							onEdit: () => setDraft({ kind: "links" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsColumn, {
							left,
							canEdit,
							links: data.links,
							onAdd: () => setDraft({
								kind: "card",
								notice: null,
								region: "left"
							}),
							onEdit: editNotice
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolColumn, {
					user: Boolean(user),
					canEdit,
					right,
					links: data.links,
					menuLinks: [],
					today: data.today,
					selectedIso,
					onSelect: setSelectedIso,
					onAdd: () => setDraft({
						kind: "card",
						notice: null,
						region: "right"
					}),
					onEdit: editNotice,
					onLinks: () => setDraft({ kind: "links" }),
					hideCalendar: true,
					hideLinks: true
				}),
				center.map((notice) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoticeBlock, {
					notice,
					links: data.links,
					onEdit: canEdit ? () => editNotice(notice, "center") : void 0
				}, notice.id))
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TodayBoard, {}) : null,
				user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JoinAlert, {}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 gap-1 rounded-2xl bg-chip p-1 lg:hidden",
					role: "tablist",
					"aria-label": "Startpagina",
					children: [
						["week", "Week"],
						["nieuws", "Nieuws"],
						["school", "School"]
					].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": pane === id,
						onClick: () => setPane(id),
						className: `inline-flex h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold ${pane === id ? "bg-surface text-ink shadow-soft" : "text-muted"}`,
						children: [id === "week" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarRange, {
							className: "size-4",
							"aria-hidden": true
						}) : id === "nieuws" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, {
							className: "size-4",
							"aria-hidden": true
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(School, {
							className: "size-4",
							"aria-hidden": true
						}), label]
					}, id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid items-start gap-4 lg:grid-cols-[minmax(240px,280px)_minmax(0,1fr)_minmax(240px,300px)]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
							id: "mededelingen",
							className: `${pane === "nieuws" ? "flex" : "hidden"} order-2 scroll-mt-20 flex-col gap-3 lg:order-1 lg:flex`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsColumn, {
								left,
								canEdit,
								links: data.links,
								onAdd: () => setDraft({
									kind: "card",
									notice: null,
									region: "left"
								}),
								onEdit: editNotice
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `${pane === "week" ? "flex" : "hidden"} order-1 min-w-0 flex-col gap-4 lg:order-2 lg:flex`,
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
							className: `${pane === "school" ? "flex" : "hidden"} order-3 flex-col gap-3 lg:flex`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolColumn, {
								user: Boolean(user),
								canEdit,
								right,
								links: data.links,
								menuLinks,
								today: data.today,
								selectedIso,
								onSelect: (iso) => {
									setSelectedIso(iso);
									setPane("week");
								},
								onAdd: () => setDraft({
									kind: "card",
									notice: null,
									region: "right"
								}),
								onEdit: editNotice,
								onLinks: () => setDraft({ kind: "links" })
							})
						})
					]
				})
			] })]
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
function NewsColumn({ left, canEdit, links, onAdd, onEdit }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id: "mededelingen",
		className: "flex scroll-mt-20 flex-col gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-2 px-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "flex items-center gap-2 text-lg font-semibold text-ink",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, {
					className: "size-5 text-ihh-blue",
					"aria-hidden": true
				}), "Mededelingen"]
			}), canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onAdd,
				className: "inline-flex h-9 items-center gap-1 rounded-xl border border-line bg-surface px-2 text-sm font-medium text-ihh-blue hover:bg-ihh-blue-soft",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {
					className: "size-4",
					"aria-hidden": true
				}), "Kaart"]
			}) : null]
		}), left.map((notice) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoticeBlock, {
			notice,
			links,
			onEdit: canEdit ? () => onEdit(notice, "left") : void 0
		}, notice.id))]
	});
}
function LinksCard({ menuLinks, canEdit, onEdit }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-soft",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "flex items-center gap-2 text-base font-semibold text-ink",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
					className: "size-4 text-ihh-blue",
					"aria-hidden": true
				}), "Links"]
			}), canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditButton, {
				label: "Links aanpassen",
				onClick: onEdit
			}) : null]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-3 flex flex-col gap-2 text-sm",
			children: menuLinks.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: link.url ?? "#",
				className: "inline-flex items-center gap-2 font-medium text-ihh-blue underline decoration-ihh-blue/30 underline-offset-2",
				target: "_blank",
				rel: "noreferrer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
					className: "size-3.5 shrink-0",
					"aria-hidden": true
				}), link.label]
			}) }, link.id))
		})]
	});
}
function SchoolColumn({ user, canEdit, right, links, menuLinks, today, selectedIso, onSelect, onAdd, onEdit, onLinks, hideCalendar, hideLinks }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicrosoftPlacesCard, {}) : null,
			canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-end px-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onAdd,
					className: "inline-flex h-9 items-center gap-1 rounded-xl border border-line bg-surface px-2 text-sm font-medium text-ihh-blue hover:bg-ihh-blue-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {
						className: "size-4",
						"aria-hidden": true
					}), "Kaart rechts"]
				})
			}) : null,
			hideCalendar ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthCalendar, {
				today,
				selectedIso,
				onSelect
			}),
			right.map((notice) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoticeBlock, {
				notice,
				links,
				onEdit: canEdit ? () => onEdit(notice, "right") : void 0
			}, notice.id)),
			hideLinks ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinksCard, {
				menuLinks,
				canEdit,
				onEdit: onLinks
			})
		]
	});
}
function Home() {
	const data = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StartPage, { data });
}
//#endregion
export { Home as component };

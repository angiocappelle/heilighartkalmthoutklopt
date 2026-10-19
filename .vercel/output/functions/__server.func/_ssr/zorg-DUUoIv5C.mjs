import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-B1gsLvHQ.mjs";
import { n as Input, t as Button } from "./input-CLiG3-95.mjs";
import { O as useCurrentUserState, n as SignInGate, t as PlatformShell } from "./shell-Dy6P3PvH.mjs";
import { t as OutlookSignIn } from "./outlook-sign-in-DzZHhDKL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/zorg-DUUoIv5C.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var categories$1 = /* @__PURE__ */ new Set([
	"care",
	"discipline",
	"medical",
	"parents"
]);
var measureKinds = /* @__PURE__ */ new Set([
	"stimulate",
	"compensate",
	"remediate",
	"dispense"
]);
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().slice(0, max);
}
function idOf(value) {
	if (typeof value !== "string" || value.length < 8 || value.length > 80) throw new Error("Leerling ontbreekt.");
	return value;
}
function optionalDay(value) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}
/** Staff may open a dossier. Family never does. */
var getCareDesk = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({
	studentId: typeof input?.studentId === "string" ? input.studentId : "",
	category: categories$1.has(input?.category) ? input?.category : "",
	from: optionalDay(input?.from),
	to: optionalDay(input?.to),
	query: plain(input?.query, 60).replace(/[%_]/g, "")
})).handler(createSsrRpc("f6fa88564c0d10283522d9cc4d8130ab47e897bbc5a1dc0c354f1350370ff7e4"));
var saveCareNote = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 140);
	const body = plain(input.body, 4e3);
	if (title.length < 2) throw new Error("Geef de fiche een titel.");
	if (!categories$1.has(input.category)) throw new Error("Kies een categorie.");
	return {
		studentId: idOf(input.studentId),
		category: input.category,
		title,
		body,
		confidential: Boolean(input.confidential),
		notedOn: optionalDay(input.notedOn)
	};
}).handler(createSsrRpc("0e56bf9d7d3cd9d295faba951f132a2cbd56fb0a6e9dd9fd45d7c541f553f6ae"));
var deleteCareNote = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => idOf(id)).handler(createSsrRpc("5ebf585a6979f0a76c94a502b9249a0966771c5edba0dded3670b0bf78f18821"));
var saveCareMeasure = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const title = plain(input.title, 140);
	if (title.length < 2) throw new Error("Geef de maatregel een naam.");
	if (!measureKinds.has(input.kind)) throw new Error("Kies een STICORDI-soort.");
	return {
		studentId: idOf(input.studentId),
		kind: input.kind,
		title,
		detail: plain(input.detail, 1e3),
		shared: Boolean(input.shared)
	};
}).handler(createSsrRpc("58d8d69b6319701d2382912eb28cc22ac001c40aa960f63f9f936d3ef0331c1e"));
var setMeasureFlags = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	id: idOf(input.id),
	active: Boolean(input.active),
	shared: Boolean(input.shared)
})).handler(createSsrRpc("d352a90b385677b17e36f63a17b487a6ecb7bf5bef279f65c7d243bbc74c312f"));
var addCareMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((email) => {
	const clean = plain(email, 120).toLowerCase();
	if (!clean.includes("@")) throw new Error("Geef het e-mailadres van een personeelslid.");
	return clean;
}).handler(createSsrRpc("b66a6fe973545fdcb0a9dba225c11a5b70a39f4604cdace55d5bc7bfaa82dfb9"));
var removeCareMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((userId) => idOf(userId)).handler(createSsrRpc("a8d990f5b8aa8df05ff61b09a1ea4441193412edeb22f7265a32478ce3fa4d6e"));
var categories = [
	{
		id: "",
		label: "Alles"
	},
	{
		id: "care",
		label: "Zorg"
	},
	{
		id: "discipline",
		label: "Discipline"
	},
	{
		id: "medical",
		label: "Medisch"
	},
	{
		id: "parents",
		label: "Oudercontact"
	}
];
var categoryLabel = {
	care: "Zorg",
	discipline: "Discipline",
	medical: "Medisch",
	parents: "Oudercontact"
};
var kindLabel = {
	stimulate: "Stimuleren",
	compensate: "Compenseren",
	remediate: "Remediëren",
	dispense: "Dispenseren"
};
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function CarePage() {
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
				children: "Zorg"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan. Het leerlingvolgsysteem is een intern dossier."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/zorg" })
		]
	});
}
function Desk() {
	const [desk, setDesk] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const [studentId, setStudentId] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [from, setFrom] = (0, import_react.useState)("");
	const [to, setTo] = (0, import_react.useState)("");
	const [openClass, setOpenClass] = (0, import_react.useState)("");
	async function load(next) {
		const data = await getCareDesk({ data: {
			studentId: next?.studentId ?? studentId,
			query: next?.query ?? query,
			category: next?.category ?? category,
			from: next?.from ?? from,
			to: next?.to ?? to
		} });
		setDesk(data);
		if (data.file) {
			setStudentId(data.file.student.id);
			setOpenClass(data.file.student.className ?? "Zonder klas");
		}
	}
	(0, import_react.useEffect)(() => {
		load().catch((caught) => setError(errorText(caught)));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto grid w-full max-w-6xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[17rem_1fr]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "flex flex-col gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ihh-blue",
					children: "Leerlingvolgsysteem"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: "Zorg"
				})] }),
				desk && desk.role !== "family" && desk.role !== "none" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
					onSubmit: (event) => {
						event.preventDefault();
						load({ query }).catch((caught) => setError(errorText(caught)));
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Zoek een leerling",
						value: query,
						onChange: (event) => setQuery(event.target.value),
						placeholder: "Naam"
					})
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex max-h-[32rem] flex-col gap-1 overflow-auto pr-1",
					children: groups(desk?.students ?? []).map(([className, people]) => {
						const open = query.trim().length > 0 || openClass === className;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-line bg-surface",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setOpenClass(open && openClass === className && !query.trim() ? "" : className),
								className: "flex w-full items-center justify-between px-3 py-2 text-left text-sm font-semibold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: className }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-medium text-muted",
									children: people.length
								})]
							}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-col gap-0.5 px-1 pb-1",
								children: people.map((student) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => load({ studentId: student.id }).catch((caught) => setError(errorText(caught))),
									className: `rounded-lg px-3 py-1.5 text-left text-sm ${student.id === studentId ? "bg-ihh-blue text-on-primary" : "hover:bg-ihh-blue-soft"}`,
									children: student.name
								}, student.id))
							}) : null]
						}, className);
					})
				}),
				desk?.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Team, {
					team: desk.team,
					onChanged: () => load().catch((caught) => setError(errorText(caught)))
				}) : null
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "flex flex-col gap-4",
			children: [error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null, !desk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-2xl bg-chip" }) : desk.role === "none" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
				children: "Dit account hangt nog niet aan een klas, een leerkracht of een kind."
			}) : !desk.file ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
				children: "Kies een leerling. Vertrouwelijke fiches blijven afgeschermd."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(File, {
				desk,
				category,
				from,
				to,
				onFilter: (next) => {
					if (next.category !== void 0) setCategory(next.category);
					if (next.from !== void 0) setFrom(next.from);
					if (next.to !== void 0) setTo(next.to);
					load(next).catch((caught) => setError(errorText(caught)));
				},
				onChanged: () => load().catch((caught) => setError(errorText(caught)))
			})]
		})]
	});
}
function groups(students) {
	const map = /* @__PURE__ */ new Map();
	for (const student of students) {
		const key = student.className ?? "Zonder klas";
		map.set(key, [...map.get(key) ?? [], student]);
	}
	return [...map.entries()];
}
function File({ desk, category, from, to, onFilter, onChanged }) {
	const file = desk.file;
	const family = !file.canWrite;
	const counts = categories.filter((item) => item.id).map((item) => ({
		...item,
		count: file.notes.filter((note) => note.category === item.id).length
	}));
	const [writing, setWriting] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex flex-wrap items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: file.student.className ?? "Geen klas"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-2xl font-semibold tracking-tight",
				children: file.student.name
			})] }), family ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rounded-full bg-chip px-3 py-1 text-xs font-medium text-muted",
				children: "Enkel gedeelde maatregelen"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rounded-full bg-ihh-blue-soft px-3 py-1 text-xs font-medium text-ihh-blue",
				children: "Intern dossier"
			})]
		}),
		!family && file.notes.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
			children: counts.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onFilter({ category: category === item.id ? "" : item.id }),
				className: `rounded-2xl border px-3 py-2 text-left ${category === item.id ? "border-ihh-blue bg-ihh-blue-soft" : "border-line bg-surface"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-lg font-semibold text-ihh-blue",
					children: item.count
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted",
					children: item.label
				})]
			}, item.id))
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Measures, {
			file,
			onChanged
		}),
		family ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "Het logboek zelf is niet zichtbaar voor leerlingen of ouders."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-9 rounded-full bg-ihh-blue px-3 text-sm font-semibold text-on-primary",
						onClick: () => setWriting((value) => !value),
						children: writing ? "Sluiten" : "Nieuwe fiche"
					}),
					category ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-9 rounded-full border border-line bg-surface px-3 text-sm",
						onClick: () => onFilter({ category: "" }),
						children: "Filter uit"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "date",
						value: from,
						onChange: (event) => onFilter({ from: event.target.value }),
						className: "h-9 rounded-xl border border-line bg-surface px-2 text-sm",
						"aria-label": "Van"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "date",
						value: to,
						onChange: (event) => onFilter({ to: event.target.value }),
						className: "h-9 rounded-xl border border-line bg-surface px-2 text-sm",
						"aria-label": "Tot"
					})
				]
			}),
			writing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteForm, {
				studentId: file.student.id,
				onSaved: () => {
					setWriting(false);
					onChanged();
				}
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "flex flex-col gap-3",
				children: file.notes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Geen fiches in deze selectie."
				}) : file.notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "grid grid-cols-[4.5rem_1fr] gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("time", {
						className: "pt-3 text-xs font-medium text-muted",
						children: [
							note.notedOn.slice(8),
							"/",
							note.notedOn.slice(5, 7)
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: `rounded-2xl border bg-surface p-4 ${note.confidential ? "border-ink/20" : "border-line"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `rounded-full px-2 py-0.5 text-xs font-medium ${note.category === "discipline" ? "bg-ihh-orange-soft text-ihh-orange-ink" : note.category === "medical" ? "bg-danger-soft text-danger" : note.category === "parents" ? "bg-chip text-muted" : "bg-ihh-blue-soft text-ihh-blue"}`,
										children: categoryLabel[note.category]
									}),
									note.confidential ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-ink px-2 py-0.5 text-xs font-medium text-on-primary",
										children: "Vertrouwelijk"
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted",
										children: note.authorName
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-2 font-semibold",
								children: note.title
							}),
							note.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 whitespace-pre-wrap text-sm",
								children: note.body
							}) : null,
							note.mine || file.canModerate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mt-2 text-xs font-medium text-ihh-orange",
								onClick: () => deleteCareNote({ data: note.id }).then(onChanged),
								children: "Schrappen"
							}) : null
						]
					})]
				}, note.id))
			})
		] })
	] });
}
function Measures({ file, onChanged }) {
	const [kind, setKind] = (0, import_react.useState)("compensate");
	const [title, setTitle] = (0, import_react.useState)("");
	const [detail, setDetail] = (0, import_react.useState)("");
	const [shared, setShared] = (0, import_react.useState)(false);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "STICORDI-maatregelen"
			}),
			file.measures.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Nog geen maatregelen."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 grid gap-2 sm:grid-cols-2",
				children: file.measures.map((measure) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: `rounded-xl border-l-4 bg-page px-3 py-2 text-sm ${measure.kind === "stimulate" ? "border-l-ok" : measure.kind === "compensate" ? "border-l-ihh-blue" : measure.kind === "remediate" ? "border-l-ihh-orange" : "border-l-danger"} ${measure.active ? "" : "opacity-60"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-muted",
							children: kindLabel[measure.kind]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: measure.title
						}),
						measure.detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted",
							children: measure.detail
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [measure.shared ? "Zichtbaar voor het gezin" : "Enkel intern", measure.active ? "" : " · gestopt"]
						}),
						file.canWrite ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1 flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs font-medium text-ihh-blue",
								onClick: () => setMeasureFlags({ data: {
									id: measure.id,
									active: !measure.active,
									shared: measure.shared
								} }).then(onChanged).catch((caught) => setError(errorText(caught))),
								children: measure.active ? "Stopzetten" : "Activeren"
							}), file.canShare ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs font-medium text-ihh-orange",
								onClick: () => setMeasureFlags({ data: {
									id: measure.id,
									active: measure.active,
									shared: !measure.shared
								} }).then(onChanged).catch((caught) => setError(errorText(caught))),
								children: measure.shared ? "Niet meer delen" : "Delen met gezin"
							}) : null]
						}) : null
					]
				}, measure.id))
			}),
			file.canWrite ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-sm font-semibold text-ihh-blue",
					onClick: () => setOpen((value) => !value),
					children: open ? "Sluiten" : "Maatregel toevoegen"
				}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-3 grid gap-3 sm:grid-cols-2",
					onSubmit: (event) => {
						event.preventDefault();
						saveCareMeasure({ data: {
							studentId: file.student.id,
							kind,
							title,
							detail,
							shared
						} }).then(() => {
							setTitle("");
							setDetail("");
							setShared(false);
							setOpen(false);
							onChanged();
						}).catch((caught) => setError(errorText(caught)));
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex flex-col gap-1.5 text-sm font-medium",
							children: ["Soort", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: kind,
								onChange: (event) => setKind(event.target.value),
								className: "h-11 rounded-xl border border-line px-3 font-normal",
								children: Object.keys(kindLabel).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: item,
									children: kindLabel[item]
								}, item))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Maatregel",
							value: title,
							onChange: (event) => setTitle(event.target.value),
							placeholder: "Extra tijd bij toetsen",
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Toelichting",
							value: detail,
							onChange: (event) => setDetail(event.target.value)
						}),
						file.canShare ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-end gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: shared,
								onChange: (event) => setShared(event.target.checked)
							}), "Deel met leerling en ouders"]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "self-end text-xs text-muted",
							children: "Delen met het gezin kan enkel het zorgteam of de directie."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "sm:col-span-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								children: "Bewaren"
							})
						})
					]
				}) : null]
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-ihh-orange",
				children: error
			}) : null
		]
	});
}
function NoteForm({ studentId, onSaved }) {
	const [category, setCategory] = (0, import_react.useState)("care");
	const [title, setTitle] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [notedOn, setNotedOn] = (0, import_react.useState)("");
	const [confidential, setConfidential] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			saveCareNote({ data: {
				studentId,
				category,
				title,
				body,
				confidential,
				notedOn
			} }).then(() => {
				setTitle("");
				setBody("");
				setConfidential(false);
				onSaved();
			}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "Nieuwe fiche"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex flex-col gap-1.5 text-sm font-medium",
					children: ["Categorie", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: category,
						onChange: (event) => setCategory(event.target.value),
						className: "h-11 rounded-xl border border-line px-3 font-normal",
						children: categories.filter((item) => item.id).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: item.id,
							children: item.label
						}, item.id))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Datum",
					type: "date",
					value: notedOn,
					onChange: (event) => setNotedOn(event.target.value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Titel",
				value: title,
				onChange: (event) => setTitle(event.target.value),
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1.5 text-sm font-medium",
				children: ["Notitie", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: body,
					onChange: (event) => setBody(event.target.value),
					className: "min-h-24 rounded-xl border border-line px-3 py-2 font-normal"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-start gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: confidential,
					onChange: (event) => setConfidential(event.target.checked),
					className: "mt-1"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Vertrouwelijk. Enkel jij, het zorgteam en de directie kunnen dit lezen. Andere leerkrachten zien de fiche niet." })]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				loading: busy,
				children: "Fiche bewaren"
			})
		]
	});
}
function Team({ team, onChanged }) {
	const [email, setEmail] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold",
				children: "Zorgteam"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: "Zij lezen ook vertrouwelijke fiches."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 flex flex-col gap-1",
				children: team.map((member) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: member.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-xs text-ihh-orange",
						onClick: () => removeCareMember({ data: member.userId }).then(onChanged).catch((caught) => setError(errorText(caught))),
						children: "Weg"
					})]
				}, member.userId))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-2 flex flex-col gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					addCareMember({ data: email }).then(() => {
						setEmail("");
						onChanged();
					}).catch((caught) => setError(errorText(caught)));
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "E-mail personeel",
					type: "email",
					value: email,
					onChange: (event) => setEmail(event.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					size: "sm",
					children: "Toevoegen"
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-ihh-orange",
				children: error
			}) : null
		]
	});
}
var SplitComponent = CarePage;
//#endregion
export { SplitComponent as component };

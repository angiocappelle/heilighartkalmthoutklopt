import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { i as OutlookSignIn, n as DateField, r as Input, t as Button } from "./input-BOFWcYUO.mjs";
import { S as useCurrentUserState, n as PlatformShell, r as SignInGate } from "./shell-D_54Zboo.mjs";
import { t as HelpNote } from "./help-note-B1i3o52t.mjs";
import { t as GuardianEditor } from "./guardians-Bke-c1Jj.mjs";
import { a as markStudentLeft, c as saveCareNote, i as getCareDesk, l as saveIncident, o as removeCareMember, r as deleteCareNote, s as saveCareMeasure, t as addCareMember, u as setMeasureFlags } from "./api-C2G4vAsF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/zorg-DU2gOVnx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
	},
	{
		id: "council",
		label: "Klassenraad"
	},
	{
		id: "clb",
		label: "CLB"
	}
];
var categoryLabel = {
	care: "Zorg",
	discipline: "Discipline",
	medical: "Medisch",
	parents: "Oudercontact",
	council: "Klassenraad",
	clb: "CLB"
};
var audienceLabel = {
	family: "Zichtbaar voor de leerling",
	teachers: "Enkel leerkrachten",
	internal: "Enkel zorg en CLB"
};
var kindLabel = {
	stimulate: "Stimulerend",
	compensate: "Compenserend",
	remediate: "Temporiserend",
	dispense: "Individuerend"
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
				children: "Leerlingvolgsysteem"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan om het leerlingvolgsysteem te openen."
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-ihh-blue",
						children: "Opvolging"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-semibold tracking-tight",
						children: "Leerlingvolgsysteem"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HelpNote, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: desk?.role === "family" ? "Hier staan de notities en afspraken die de school met jou deelt." : "Wat je hier toevoegt, ziet de leerling meteen. Vink enkel aan als iets intern moet blijven." }), desk && desk.role !== "family" && desk.role !== "none" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs",
						children: "Zorgdossiers van minderjarigen horen op een server die de directie of de DPO goedkeurt. Zet dat vast vóór er echte dossiers in staan."
					}) : null] })
				] }),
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
			children: [
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-ihh-orange",
					children: error
				}) : null,
				desk && desk.alerts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: "Te veel ongewettigde afwezigheden"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-1",
						children: desk.alerts.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							item.name,
							": ",
							item.detail
						] }, item.id))
					})]
				}) : null,
				desk && desk.detentions.length > 0 && desk.role !== "family" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-line bg-surface px-4 py-3 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: "Strafstudie"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-1 text-muted",
						children: desk.detentions.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							item.name,
							": ",
							item.detail
						] }, item.id))
					})]
				}) : null,
				!desk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-2xl bg-chip" }) : desk.role === "none" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
					children: "Dit account hangt nog niet aan een klas, een leerkracht of een kind."
				}) : !desk.file ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
					children: "Kies links een leerling. Je ziet daarna de afspraken en de notities."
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
				})
			]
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
	const family = desk.role === "family";
	const [pane, setPane] = (0, import_react.useState)("overzicht");
	const counts = categories.filter((item) => item.id).map((item) => ({
		...item,
		count: file.notes.filter((note) => note.category === item.id).length
	}));
	const [writing, setWriting] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-4",
			children: [
				file.photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: file.photo,
					alt: "",
					className: "size-16 rounded-full object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex size-16 items-center justify-center rounded-full bg-ihh-blue text-lg font-semibold text-on-primary",
					children: file.student.name.split(" ").slice(0, 2).map((part) => part[0] ?? "").join("")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [file.student.className ?? "Geen klas", file.number ? ` · ${file.number}` : ""]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-semibold tracking-tight",
							children: file.student.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: file.tutors.length > 0 ? `Titularis: ${file.tutors.join(", ")}` : "Nog geen titularis"
						})
					]
				}),
				family ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ml-auto rounded-full bg-ihh-blue-soft px-3 py-1 text-xs font-medium text-ihh-blue",
					children: "Wat de school met jou deelt"
				}) : null,
				desk.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "ml-auto text-sm font-semibold text-ihh-blue",
					onClick: () => markStudentLeft({ data: {
						studentId: file.student.id,
						left: !file.leftOn
					} }).then(onChanged),
					children: file.leftOn ? "Weer ingeschreven" : "Leerling verlaten"
				}) : null
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-4 flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setPane("overzicht"),
				className: `h-9 rounded-full px-3 text-sm font-medium ${pane === "overzicht" ? "bg-ihh-blue text-on-primary" : "border border-line"}`,
				children: "Overzicht"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setPane("contact"),
				className: `h-9 rounded-full px-3 text-sm font-medium ${pane === "contact" ? "bg-ihh-blue text-on-primary" : "border border-line"}`,
				children: "Contact"
			})]
		})]
	}), pane === "contact" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-semibold",
			children: "Ouders"
		}), desk.role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuardianEditor, {
			studentId: file.student.id,
			onSaved: onChanged
		}) : file.contacts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Nog geen ouderadressen. Het secretariaat vult die in."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 flex flex-col gap-2",
			children: file.contacts.map((contact) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium",
					children: contact.name
				}), contact.email ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-muted",
					children: [" · ", contact.email]
				}) : null]
			}, `${contact.name}-${contact.email}`))
		})]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-3 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: "Gezondheid"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Allergie, medicatie of een andere medische notitie."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 flex flex-col gap-2",
						children: file.notes.filter((note) => note.category === "medical").length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-sm text-muted",
							children: "Niets ingevuld."
						}) : file.notes.filter((note) => note.category === "medical").map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-xl bg-page px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: note.title
							}), note.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted",
								children: note.body
							}) : null]
						}, note.id))
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-line bg-ihh-orange-soft/40 p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: "Ondersteuning"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Afspraken die in de klas gelden, zoals extra tijd of een aangepaste taak."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 flex flex-col gap-2",
						children: file.measures.filter((measure) => measure.active).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-sm text-muted",
							children: "Nog geen actieve afspraak."
						}) : file.measures.filter((measure) => measure.active).map((measure) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-xl bg-surface px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium text-muted",
								children: kindLabel[measure.kind]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: measure.title
							})]
						}, measure.id))
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Incidents, {
			file,
			canWrite: file.canWrite && !family,
			onChanged
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-2xl border border-line bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-semibold",
					children: "Klassenraad en oudercontact"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Notities van een gesprek of de klassenraad. Zet ze op enkel leerkrachten als ouders en leerlingen ze niet mogen zien."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 flex flex-col gap-2",
					children: file.notes.filter((note) => note.category === "council" || note.category === "parents").length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-sm text-muted",
						children: "Nog niets genoteerd."
					}) : file.notes.filter((note) => note.category === "council" || note.category === "parents").map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl bg-page px-3 py-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-medium text-muted",
								children: [
									categoryLabel[note.category],
									" · ",
									audienceLabel[note.audience]
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: note.title
							}),
							note.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted",
								children: note.body
							}) : null
						]
					}, note.id))
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Measures, {
			file,
			onChanged
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "Notities"
			}), !family ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "h-9 rounded-full bg-ihh-blue px-3 text-sm font-semibold text-on-primary",
						onClick: () => setWriting((value) => !value),
						children: writing ? "Sluiten" : "Notitie toevoegen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateField, {
						ariaLabel: "Van",
						value: from,
						onChange: (iso) => onFilter({ from: iso }),
						className: "h-9 w-28 rounded-xl border border-line bg-surface px-2 text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateField, {
						ariaLabel: "Tot",
						value: to,
						onChange: (iso) => onFilter({ to: iso }),
						className: "h-9 w-28 rounded-xl border border-line bg-surface px-2 text-sm"
					})
				]
			}) : null]
		}),
		!family && writing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteForm, {
			studentId: file.student.id,
			onSaved: () => {
				setWriting(false);
				onChanged();
			}
		}) : null,
		!family && file.notes.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: counts.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => onFilter({ category: category === item.id ? "" : item.id }),
				className: `rounded-full border px-3 py-1 text-sm ${category === item.id ? "border-ihh-blue bg-ihh-blue-soft text-ihh-blue" : "border-line bg-surface"}`,
				children: [
					item.label,
					" · ",
					item.count
				]
			}, item.id))
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "flex flex-col gap-3",
			children: file.notes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-dashed border-line bg-surface p-4 text-sm text-muted",
				children: family ? "Er staan nog geen notities voor jou." : "Nog geen notities in deze selectie."
			}) : file.notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("time", {
								className: "font-medium text-muted",
								children: [
									note.notedOn.slice(8),
									"/",
									note.notedOn.slice(5, 7),
									"/",
									note.notedOn.slice(0, 4)
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `rounded-full px-2 py-0.5 font-medium ${note.category === "discipline" ? "bg-ihh-orange-soft text-ihh-orange-ink" : note.category === "medical" ? "bg-danger-soft text-danger" : note.category === "parents" ? "bg-chip text-muted" : "bg-ihh-blue-soft text-ihh-blue"}`,
								children: categoryLabel[note.category]
							}),
							family ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `rounded-full px-2 py-0.5 font-medium ${note.audience === "internal" ? "bg-ink text-on-primary" : note.audience === "teachers" ? "bg-ihh-orange-soft text-ihh-orange-ink" : "bg-ihh-blue-soft text-ihh-blue"}`,
								children: audienceLabel[note.audience]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted",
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
			}, note.id))
		})
	] })] });
}
function Measures({ file, onChanged }) {
	const [kind, setKind] = (0, import_react.useState)("compensate");
	const [title, setTitle] = (0, import_react.useState)("");
	const [detail, setDetail] = (0, import_react.useState)("");
	const [shared, setShared] = (0, import_react.useState)(true);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "Afspraken"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Extra tijd, een aangepaste taak of een andere afspraak. Die staat bij de leerling, tenzij je ze intern houdt."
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
							children: [measure.shared ? "Zichtbaar voor de leerling" : "Enkel voor de school", measure.active ? "" : " · gestopt"]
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
								children: measure.shared ? "Intern houden" : "Tonen aan de leerling"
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
					children: open ? "Sluiten" : "Afspraak toevoegen"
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
							setShared(true);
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
							label: "Afspraak",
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-end gap-2 text-sm sm:col-span-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: shared,
								onChange: (event) => setShared(event.target.checked)
							}), "Tonen aan de leerling en de ouders"]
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
	const [audience, setAudience] = (0, import_react.useState)("family");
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
				audience,
				notedOn
			} }).then(() => {
				setTitle("");
				setBody("");
				setAudience("family");
				onSaved();
			}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "Nieuwe notitie"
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "flex flex-col gap-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "font-medium",
						children: "Wie mag dit lezen?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "radio",
							name: "audience",
							checked: audience === "family",
							onChange: () => setAudience("family"),
							className: "mt-1"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Leerling en ouders mogen dit zien." })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "radio",
							name: "audience",
							checked: audience === "teachers",
							onChange: () => setAudience("teachers"),
							className: "mt-1"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Enkel leerkrachten. Ouders en leerlingen zien deze notitie niet." })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "radio",
							name: "audience",
							checked: audience === "internal",
							onChange: () => setAudience("internal"),
							className: "mt-1"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Intern. Enkel het zorgteam en de directie. Andere leerkrachten zien ze niet." })]
					})
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				loading: busy,
				children: "Notitie bewaren"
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
function Incidents({ file, canWrite, onChanged }) {
	const [kind, setKind] = (0, import_react.useState)("pesten");
	const [fact, setFact] = (0, import_react.useState)("");
	const [sanction, setSanction] = (0, import_react.useState)("");
	const [detentionOn, setDetentionOn] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	if (file.incidents.length === 0 && !canWrite) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "Incidenten"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 flex flex-col gap-2",
				children: file.incidents.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-medium",
						children: [
							item.notedOn,
							" · ",
							item.kind
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted",
						children: [
							" — ",
							item.fact,
							item.sanction ? ` · ${item.sanction}` : "",
							item.detentionOn ? ` · strafstudie ${item.detentionOn}` : ""
						]
					})]
				}, item.id))
			}),
			canWrite ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 grid gap-2 sm:grid-cols-2",
				onSubmit: (event) => {
					event.preventDefault();
					saveIncident({ data: {
						studentId: file.student.id,
						kind,
						fact,
						sanction,
						notedOn: "",
						detentionOn
					} }).then(() => {
						setFact("");
						onChanged();
					}).catch((caught) => setError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: kind,
						onChange: (event) => setKind(event.target.value),
						className: "h-10 rounded-xl border border-line px-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "pesten",
								children: "Pesten"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "gsm",
								children: "GSM"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "telaat",
								children: "Te laat"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "materiaal",
								children: "Materiaal"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "andere",
								children: "Andere"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: sanction,
						onChange: (event) => setSanction(event.target.value),
						className: "h-10 rounded-xl border border-line px-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Geen maatregel"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "nota",
								children: "Nota"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "strafstudie",
								children: "Strafstudie"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "schorsing",
								children: "Schorsing"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Wat gebeurde er?",
						value: fact,
						onChange: (event) => setFact(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Strafstudie op",
						type: "date",
						value: detentionOn,
						onChange: (event) => setDetentionOn(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						children: "Noteren"
					})
				]
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-ihh-orange",
				children: error
			}) : null
		]
	});
}
var SplitComponent = CarePage;
//#endregion
export { SplitComponent as component };

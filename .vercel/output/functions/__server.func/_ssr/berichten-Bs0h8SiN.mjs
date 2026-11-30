import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { A as Flag, M as FilePen, O as Forward, S as Inbox, _ as Mail, c as Search, f as Paperclip, l as Reply, o as Trash2, s as Send, t as X, u as Plus } from "../_libs/lucide-react.mjs";
import { t as Button } from "./input-Dol_2MCQ.mjs";
import { t as cleanHtml } from "./clean-html-CpLYpQHt.mjs";
import { a as getMailGroups, c as getMessage, f as moveMessage, g as saveDraft, l as getMessageFile, n as getDirectory, o as getMailRules, r as getFolderCounts, s as getMailbox, t as acknowledgeMessage, v as sendMessage, y as setFlag } from "./api-qS54LBf0.mjs";
import { n as useCurrentUserState } from "./use-current-user-gcP8Fdx1.mjs";
import { t as OutlookSignIn } from "./outlook-sign-in-BFRHgPAf.mjs";
import { _ as getViewState, i as PlatformShell, o as SignInGate } from "./shell-vz1LXvcd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/berichten-Bs0h8SiN.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Second check in the browser, so a message cannot run script in a leerkracht-account. */
function safeHtml(input) {
	return cleanHtml(input);
}
var templates = [
	{
		id: "empty",
		label: "Leeg bericht",
		subject: "",
		body: ""
	},
	{
		id: "ouder",
		label: "Oudercontact",
		subject: "Oudercontact",
		body: "<p>Beste</p><p>Graag herinner ik u aan het oudercontact. Laat weten welk moment past.</p><p>Met vriendelijke groeten</p>"
	},
	{
		id: "taak",
		label: "Herinnering taak",
		subject: "Herinnering",
		body: "<p>Beste</p><p>Deze taak staat nog open. Bezorg ze tegen de afgesproken datum.</p><p>Met vriendelijke groeten</p>"
	}
];
function ComposeLetter({ directory, groups = [], initial, busy, parentOnly = false, onSend, onDraft, onCancel }) {
	const [to, setTo] = (0, import_react.useState)(initial.to);
	const [cc, setCc] = (0, import_react.useState)(initial.cc);
	const [bcc, setBcc] = (0, import_react.useState)(initial.bcc);
	const [subject, setSubject] = (0, import_react.useState)(initial.subject);
	const [files, setFiles] = (0, import_react.useState)(initial.files);
	const [ack, setAck] = (0, import_react.useState)(Boolean(initial.ack));
	const [active, setActive] = (0, import_react.useState)("to");
	const [copies, setCopies] = (0, import_react.useState)(initial.cc.length > 0 || initial.bcc.length > 0);
	const [groupChips, setGroupChips] = (0, import_react.useState)([]);
	const bodyRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (bodyRef.current) bodyRef.current.innerHTML = safeHtml(initial.body);
	}, [initial.body]);
	const counts = (0, import_react.useMemo)(() => {
		const fromGroups = groupChips.flatMap((chip) => groups.find((group) => group.id === chip.id)?.members ?? []);
		const all = [
			...to,
			...cc,
			...bcc,
			...fromGroups
		];
		return {
			students: all.filter((person) => person.kind === "student").length,
			teachers: all.filter((person) => person.kind === "teacher").length,
			parents: all.filter((person) => person.kind === "parent").length
		};
	}, [
		to,
		cc,
		bcc,
		groupChips,
		groups
	]);
	function peopleOf(field) {
		if (field === "to") return to;
		if (field === "cc") return cc;
		return bcc;
	}
	function setPeople(field, next) {
		if (field === "to") setTo(next);
		else if (field === "cc") setCc(next);
		else setBcc(next);
	}
	function add(person, field) {
		const current = peopleOf(field);
		if (current.some((item) => item.kind === person.kind && item.personId === person.id)) return;
		setPeople(field, [...current, {
			field,
			kind: person.kind,
			personId: person.id,
			name: person.name
		}]);
	}
	function remove(field, personId, kind) {
		setPeople(field, peopleOf(field).filter((person) => !(person.personId === personId && person.kind === kind)));
	}
	function addKind(kind) {
		const current = peopleOf(active);
		const chosen = new Set(current.map((person) => `${person.kind}:${person.personId}`));
		const extra = directory.filter((person) => person.kind === kind && !chosen.has(`${person.kind}:${person.id}`)).map((person) => ({
			field: active,
			kind: person.kind,
			personId: person.id,
			name: person.name
		}));
		setPeople(active, [...current, ...extra]);
	}
	function addGroup(group, field) {
		setCopies((open) => open || field !== "to");
		setGroupChips((current) => current.some((chip) => chip.id === group.id && chip.field === field) ? current : [...current, {
			id: group.id,
			name: group.name,
			field
		}]);
	}
	function expand(field, people) {
		const extra = groupChips.filter((chip) => chip.field === field).flatMap((chip) => groups.find((group) => group.id === chip.id)?.members ?? []).map((member) => ({
			field,
			kind: member.kind,
			personId: member.personId,
			name: member.name
		}));
		const seen = /* @__PURE__ */ new Set();
		return [...people, ...extra].filter((person) => {
			const key = `${person.kind}:${person.personId}`;
			if (seen.has(key)) return false;
			seen.add(key);
			return true;
		});
	}
	const audience = (0, import_react.useMemo)(() => [
		...expand("to", to),
		...expand("cc", cc),
		...expand("bcc", bcc)
	], [
		to,
		cc,
		bcc,
		groupChips,
		groups
	]);
	function letter() {
		return {
			id: initial.id,
			to: expand("to", to),
			cc: expand("cc", cc),
			bcc: expand("bcc", bcc),
			subject,
			body: bodyRef.current?.innerHTML ?? "",
			replyTo: initial.replyTo,
			ack,
			files
		};
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex min-h-0 flex-1 flex-col bg-page",
		onSubmit: (event) => {
			event.preventDefault();
			onSend(letter());
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2 border-b border-line bg-surface px-4 py-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					loading: busy,
					children: "Versturen"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					disabled: busy,
					onClick: () => onDraft(letter()),
					children: "Ontwerp"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "ghost",
					onClick: onCancel,
					children: "Sluiten"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: ack,
						onChange: (event) => setAck(event.target.checked)
					}), "Voor kennisname"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "ml-auto flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CountPill, {
							value: counts.students,
							label: "leerlingen"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CountPill, {
							value: counts.teachers,
							label: "leerkrachten"
						}),
						counts.parents > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CountPill, {
							value: counts.parents,
							label: "ouders"
						}) : null
					]
				}),
				audience.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "w-full text-xs text-muted",
					children: [
						"Ontvangers vóór verzending: ",
						audience.slice(0, 12).map((person) => person.name).join(", "),
						audience.length > 12 ? ` en ${audience.length - 12} anderen` : "",
						"."
					]
				}) : null
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-line bg-surface px-3 shadow-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecipientField, {
							label: "Aan",
							people: to,
							directory,
							autoFocus: true,
							onActivate: () => setActive("to"),
							onAdd: (person) => add(person, "to"),
							onRemove: (personId, kind) => remove("to", personId, kind),
							aside: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-sm font-medium text-ihh-blue",
									onClick: () => setCopies((open) => !open),
									children: copies ? "Kopie verbergen" : "Cc / Bcc"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupAdd, {
									groups: parentOnly ? [] : groups,
									onPick: (group) => addGroup(group, "to")
								})]
							}),
							chips: groupChips.filter((chip) => chip.field === "to"),
							onRemoveChip: (id) => setGroupChips((current) => current.filter((chip) => !(chip.id === id && chip.field === "to")))
						}),
						copies ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecipientField, {
							label: "Cc",
							people: cc,
							directory,
							onActivate: () => setActive("cc"),
							onAdd: (person) => add(person, "cc"),
							onRemove: (personId, kind) => remove("cc", personId, kind),
							aside: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupAdd, {
								groups: parentOnly ? [] : groups,
								onPick: (group) => addGroup(group, "cc")
							}),
							chips: groupChips.filter((chip) => chip.field === "cc"),
							onRemoveChip: (id) => setGroupChips((current) => current.filter((chip) => !(chip.id === id && chip.field === "cc")))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecipientField, {
							label: "Bcc",
							hint: "Verborgen voor de andere ontvangers",
							people: bcc,
							directory,
							onActivate: () => setActive("bcc"),
							onAdd: (person) => add(person, "bcc"),
							onRemove: (personId, kind) => remove("bcc", personId, kind),
							aside: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupAdd, {
								groups: parentOnly ? [] : groups,
								onPick: (group) => addGroup(group, "bcc")
							}),
							chips: groupChips.filter((chip) => chip.field === "bcc"),
							onRemoveChip: (id) => setGroupChips((current) => current.filter((chip) => !(chip.id === id && chip.field === "bcc")))
						})] }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid items-center gap-2 py-2 sm:grid-cols-[4.5rem_1fr]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm text-muted",
								children: "Onderwerp"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: subject,
								onChange: (event) => setSubject(event.target.value),
								onKeyDown: (event) => {
									if (event.key === "Enter") event.preventDefault();
								},
								placeholder: "Onderwerp",
								className: "h-10 rounded-xl border border-transparent bg-transparent px-2 text-sm focus:border-ihh-blue focus:bg-page focus:ring-2 focus:ring-ihh-blue focus:outline-none"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						parentOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "px-2 text-sm text-muted",
							children: "Dit antwoord gaat alleen naar de leerkracht."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted",
							children: [
								"Zet op ",
								active === "to" ? "Aan" : active === "cc" ? "Cc" : "Bcc",
								":"
							]
						}),
						parentOnly ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-8 rounded-full border border-line bg-surface px-3 text-xs font-medium hover:bg-ihh-blue-soft",
							onClick: () => addKind("student"),
							children: "Alle leerlingen"
						}),
						parentOnly ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-8 rounded-full border border-line bg-surface px-3 text-xs font-medium hover:bg-ihh-blue-soft",
							onClick: () => addKind("teacher"),
							children: "Alle leerkrachten"
						}),
						parentOnly ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-8 rounded-full border border-line bg-surface px-3 text-xs font-medium hover:bg-ihh-blue-soft",
							onClick: () => addKind("parent"),
							children: "Alle ouders"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "ml-auto text-sm text-muted",
							children: ["Sjabloon", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "ml-2 h-8 rounded-xl border border-line bg-surface px-2 text-sm text-ink",
								defaultValue: "empty",
								onChange: (event) => {
									const template = templates.find((item) => item.id === event.target.value);
									if (!template || !bodyRef.current) return;
									setSubject(template.subject);
									bodyRef.current.innerHTML = safeHtml(template.body);
								},
								children: templates.map((template) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: template.id,
									children: template.label
								}, template.id))
							})]
						})
					]
				}),
				directory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Er staan nog geen leerlingen of leerkrachten in de administratie. Voeg die eerst toe, daarna kun je ze hier kiezen."
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormatButton, {
							command: "bold",
							label: "Vet"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormatButton, {
							command: "italic",
							label: "Cursief"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormatButton, {
							command: "underline",
							label: "Onderlijnd"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-line bg-surface px-3 text-sm font-semibold hover:bg-ihh-blue-soft",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, {
									className: "size-4",
									"aria-hidden": true
								}),
								"Bijlage",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "file",
									className: "sr-only",
									onChange: (event) => {
										const picked = event.target.files?.[0];
										event.target.value = "";
										if (!picked) return;
										if (files.length >= 3) return;
										const reader = new FileReader();
										reader.onload = () => {
											const content = typeof reader.result === "string" ? reader.result : "";
											if (!content) return;
											setFiles((current) => current.length >= 3 ? current : [...current, {
												name: picked.name,
												mime: picked.type || "application/octet-stream",
												content
											}]);
										};
										reader.readAsDataURL(picked);
									}
								})
							]
						})
					]
				}),
				files.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "flex flex-wrap gap-2",
					children: files.map((file) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1 text-xs",
						onClick: () => setFiles((current) => current.filter((item) => item !== file)),
						children: [file.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							className: "size-3",
							"aria-hidden": true
						})]
					}) }, `${file.id ?? file.name}-${file.content?.length ?? 0}`))
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: bodyRef,
					contentEditable: true,
					role: "textbox",
					"aria-label": "Bericht",
					onPaste: (event) => {
						event.preventDefault();
						const text = event.clipboardData.getData("text/plain");
						document.execCommand("insertText", false, text);
					},
					className: "min-h-56 flex-1 rounded-2xl border border-line bg-surface p-4 text-sm leading-relaxed focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
				})
			]
		})]
	});
}
function CountPill({ value, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1.5 rounded-full bg-page px-2.5 py-1 text-xs text-muted",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-semibold text-ihh-blue",
			children: value
		}), label]
	});
}
function FormatButton({ command, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "h-9 rounded-xl border border-line bg-surface px-3 text-sm font-semibold hover:bg-ihh-blue-soft",
		onMouseDown: (event) => {
			event.preventDefault();
			document.execCommand(command);
		},
		children: label
	});
}
function fold(value) {
	return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
function chipTone(kind) {
	if (kind === "teacher") return "bg-ihh-orange-soft text-ihh-orange-ink";
	if (kind === "parent") return "bg-chip text-ink";
	return "bg-ihh-blue-soft text-ihh-blue";
}
function initials(name) {
	return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
}
function groupKind(id) {
	return /^(klas|vak|jaar|graad)-/.test(id) ? "Automatisch" : "Handmatig";
}
function GroupAdd({ groups, onPick }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [query, setQuery] = (0, import_react.useState)("");
	const boxRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		function close(event) {
			if (!boxRef.current?.contains(event.target)) setOpen(false);
		}
		document.addEventListener("mousedown", close);
		return () => document.removeEventListener("mousedown", close);
	}, [open]);
	if (groups.length === 0) return null;
	const needle = query.trim().toLowerCase();
	const found = groups.filter((group) => group.name.toLowerCase().includes(needle));
	const shown = found.slice(0, 8);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "relative",
		ref: boxRef,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"aria-label": "Groep toevoegen",
			title: "Groep toevoegen",
			className: "inline-flex size-8 items-center justify-center rounded-full border border-line bg-surface text-ihh-blue",
			onClick: () => setOpen((value) => !value),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
				className: "size-4",
				"aria-hidden": true
			})
		}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "absolute right-0 z-30 mt-1 w-72 rounded-xl border border-line bg-surface p-2 shadow-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "Naam, klas of vak",
					className: "h-9 w-full rounded-lg border border-line px-2 text-sm",
					autoFocus: true
				}),
				needle ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "px-2 pt-1 text-xs text-muted",
					children: [found.length, " resultaten"]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-1 max-h-52 overflow-auto",
					children: [shown.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "px-2 py-1.5 text-sm text-muted",
						children: "Geen groep."
					}) : null, shown.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-ihh-blue-soft",
						onClick: () => {
							onPick(group);
							setOpen(false);
							setQuery("");
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: group.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "shrink-0 text-xs text-muted",
							children: [
								groupKind(group.id),
								" · ",
								group.members.length
							]
						})]
					}) }, group.id))]
				})
			]
		}) : null]
	});
}
function kindName(kind) {
	if (kind === "teacher") return "Leerkracht";
	if (kind === "parent") return "Ouder";
	return "Leerling";
}
function RecipientField({ label, hint, people, directory, autoFocus = false, aside, chips = [], onRemoveChip, onActivate, onAdd, onRemove }) {
	const [text, setText] = (0, import_react.useState)("");
	const [open, setOpen] = (0, import_react.useState)(false);
	const [cursor, setCursor] = (0, import_react.useState)(0);
	const fieldRef = (0, import_react.useRef)(null);
	const chosen = new Set(people.map((person) => `${person.kind}:${person.personId}`));
	const needle = fold(text.trim());
	const found = directory.filter((person) => !chosen.has(`${person.kind}:${person.id}`)).filter((person) => {
		if (!needle) return true;
		const name = fold(person.name);
		const detail = fold(person.detail);
		return name.includes(needle) || detail.includes(needle) || name.split(/[\s-]+/).some((part) => part.startsWith(needle));
	}).sort((a, b) => {
		const aName = fold(a.name);
		const bName = fold(b.name);
		return (aName.split(/[\s-]+/).some((part) => part.startsWith(needle)) ? 0 : 1) - (bName.split(/[\s-]+/).some((part) => part.startsWith(needle)) ? 0 : 1) || aName.localeCompare(bName, "nl");
	});
	const matches = found.slice(0, 8);
	const showList = open && needle.length > 0;
	function pick(person) {
		onAdd(person);
		setText("");
		setCursor(0);
		setOpen(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid items-start gap-2 border-b border-line py-2.5 sm:grid-cols-[4.5rem_1fr_auto]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "pt-2 text-sm font-medium text-muted",
				children: [label, hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-0.5 block text-[11px] font-normal leading-tight",
					children: hint
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-h-10 flex-wrap items-center gap-1 rounded-xl border border-line bg-page px-2 py-1 focus-within:border-ihh-blue focus-within:ring-2 focus-within:ring-ihh-blue",
					children: [
						chips.map((chip) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 rounded-full bg-ihh-blue py-0.5 pr-1.5 pl-2 text-xs font-medium text-on-primary",
							children: [chip.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": `${chip.name} verwijderen`,
								onClick: () => onRemoveChip?.(chip.id),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "size-3",
									"aria-hidden": true
								})
							})]
						}, chip.id)),
						people.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `inline-flex items-center gap-1 rounded-full py-0.5 pr-1.5 pl-0.5 text-xs font-medium ${chipTone(person.kind)}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex size-5 items-center justify-center rounded-full bg-surface/80 text-[10px]",
									children: initials(person.name)
								}),
								person.name,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": `${person.name} verwijderen`,
									onClick: () => onRemove(person.personId, person.kind),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
										className: "size-3",
										"aria-hidden": true
									})
								})
							]
						}, `${person.kind}-${person.personId}`)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: fieldRef,
							value: text,
							autoFocus,
							onChange: (event) => {
								setText(event.target.value);
								setCursor(0);
								setOpen(true);
							},
							onFocus: () => onActivate(),
							onBlur: () => setOpen(false),
							onKeyDown: (event) => {
								if (event.key === "ArrowDown") {
									event.preventDefault();
									setOpen(true);
									setCursor((current) => Math.min(current + 1, Math.max(matches.length - 1, 0)));
								}
								if (event.key === "ArrowUp") {
									event.preventDefault();
									setCursor((current) => Math.max(current - 1, 0));
								}
								if (event.key === "Enter") {
									event.preventDefault();
									const person = matches[cursor] ?? matches[0];
									if (person && needle) pick(person);
								}
								if (event.key === "Backspace" && text === "" && people.length > 0) {
									const last = people[people.length - 1];
									if (last) onRemove(last.personId, last.kind);
								}
								if (event.key === "Escape") setOpen(false);
							},
							placeholder: people.length === 0 ? "Naam, klas of vak" : "",
							autoComplete: "off",
							role: "combobox",
							"aria-expanded": showList,
							"aria-autocomplete": "list",
							className: "h-8 min-w-32 flex-1 bg-transparent text-sm text-ink outline-none"
						})
					]
				}), showList ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "absolute top-full right-0 left-0 z-20 mt-1 max-h-60 overflow-auto rounded-xl border border-line bg-surface shadow-card",
					role: "listbox",
					children: [
						directory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "px-3 py-2 text-sm text-muted",
							children: "Nog niemand om te kiezen."
						}) : null,
						directory.length > 0 && matches.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "px-3 py-2 text-sm text-muted",
							children: [
								"Geen ",
								text.trim(),
								" gevonden. 0 resultaten."
							]
						}) : null,
						needle && matches.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "px-3 py-1 text-xs text-muted",
							children: [found.length, " resultaten"]
						}) : null,
						matches.map((person, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "option",
							"aria-selected": index === cursor,
							className: `flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${index === cursor ? "bg-ihh-blue-soft" : "hover:bg-ihh-blue-soft"}`,
							onMouseDown: (event) => event.preventDefault(),
							onMouseEnter: () => setCursor(index),
							onClick: () => pick(person),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${chipTone(person.kind)}`,
									children: initials(person.name)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block truncate font-medium",
										children: person.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block truncate text-xs text-muted",
										children: person.detail || kindName(person.kind)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-auto text-xs text-muted",
									children: kindName(person.kind)
								})
							]
						}) }, `${person.kind}-${person.id}`))
					]
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-1 pt-1",
				children: aside
			})
		]
	});
}
var folders = [
	{
		id: "inbox",
		label: "Postvak in",
		icon: Inbox
	},
	{
		id: "drafts",
		label: "In ontwerp",
		icon: FilePen
	},
	{
		id: "sent",
		label: "Verzonden",
		icon: Send
	},
	{
		id: "trash",
		label: "Prullenmand",
		icon: Trash2
	}
];
var flagMeta = [
	{
		id: "green",
		label: "Groen",
		dot: "bg-emerald-500"
	},
	{
		id: "yellow",
		label: "Geel",
		dot: "bg-amber-400"
	},
	{
		id: "red",
		label: "Rood",
		dot: "bg-red-500"
	},
	{
		id: "blue",
		label: "Blauw",
		dot: "bg-sky-500"
	}
];
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function BerichtenPage() {
	const { isPending } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mailbox, {})
	}) });
}
function SignedOut() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex max-w-md flex-col gap-4 px-4 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
				children: "Berichten"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan om berichten te lezen en te versturen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/berichten" })
		]
	});
}
function Mailbox() {
	const [view, setView] = (0, import_react.useState)("inbox");
	const [items, setItems] = (0, import_react.useState)([]);
	const [counts, setCounts] = (0, import_react.useState)({
		inbox: 0,
		drafts: 0,
		sent: 0,
		trash: 0,
		unread: 0
	});
	const [directory, setDirectory] = (0, import_react.useState)([]);
	const [groups, setGroups] = (0, import_react.useState)([]);
	const [parentOnly, setParentOnly] = (0, import_react.useState)(false);
	const [shield, setShield] = (0, import_react.useState)(null);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [compose, setCompose] = (0, import_react.useState)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const load = (0, import_react.useCallback)(async () => {
		const folder = folders.some((item) => item.id === view) ? view : void 0;
		const flag = folder ? void 0 : view;
		const [list, nextCounts, people, rules, nextGroups, lens] = await Promise.all([
			getMailbox({ data: {
				folder,
				flag
			} }),
			getFolderCounts(),
			getDirectory(),
			getMailRules(),
			getMailGroups(),
			getViewState().catch(() => null)
		]);
		setItems(list);
		setCounts(nextCounts);
		setDirectory(people);
		setParentOnly(rules.parentOnly);
		setGroups(nextGroups);
		setShield(lens?.viewing ? lens.viewing.name : null);
		window.dispatchEvent(new Event("klopt-mail"));
	}, [view]);
	(0, import_react.useEffect)(() => {
		let active = true;
		load().catch((caught) => {
			if (active) setError(errorText(caught));
		});
		return () => {
			active = false;
		};
	}, [load]);
	const visible = (0, import_react.useMemo)(() => {
		const needle = query.trim().toLowerCase();
		if (!needle) return items;
		return items.filter((item) => `${item.senderName} ${item.subject} ${item.preview} ${item.toLine}`.toLowerCase().includes(needle));
	}, [items, query]);
	const title = folders.find((item) => item.id === view)?.label ?? flagMeta.find((item) => item.id === view)?.label ?? "Postvak";
	async function openItem(item) {
		setCompose(null);
		setError(null);
		try {
			const message = await getMessage({ data: {
				id: item.id,
				folder: item.folder
			} });
			setSelected(message);
			if (item.unread) {
				setItems((current) => current.map((row) => row.id === item.id ? {
					...row,
					unread: false
				} : row));
				window.dispatchEvent(new Event("klopt-mail"));
			}
			if (item.folder === "drafts") setCompose(letterFrom(message, "draft"));
		} catch (caught) {
			setError(errorText(caught));
		}
	}
	function blankLetter() {
		return {
			to: [],
			cc: [],
			bcc: [],
			subject: "",
			body: "",
			files: []
		};
	}
	async function run(action) {
		setBusy(true);
		setError(null);
		try {
			await action();
			setCompose(null);
			setSelected(null);
			await load();
		} catch (caught) {
			setError(errorText(caught));
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid min-h-[calc(100dvh-7.5rem)] lg:min-h-[calc(100dvh-3.5rem)] lg:grid-cols-[240px_minmax(280px,380px)_minmax(0,1fr)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: `border-b border-line bg-page p-3 lg:block lg:border-r lg:border-b-0 ${selected || compose ? "hidden" : "block"}`,
				children: [
					parentOnly ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-xl bg-surface px-3 py-2 text-sm text-muted",
						children: "Je antwoordt op een leerkracht. De post van je kind zie je niet, en je begint zelf geen gesprek."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-ihh-blue text-sm font-semibold text-white hover:bg-ihh-blue-hover",
						onClick: () => {
							setSelected(null);
							setCompose(blankLetter());
							getDirectory().then(setDirectory).catch(() => void 0);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
							className: "size-4",
							"aria-hidden": true
						}), "Nieuw bericht"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 hidden px-2 text-xs font-semibold tracking-wide text-muted uppercase lg:block",
						children: "Postvak"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 flex gap-1 overflow-x-auto lg:flex-col",
						children: folders.map((item) => {
							const Icon = item.icon;
							const active = view === item.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setView(item.id);
									setSelected(null);
									setCompose(null);
								},
								className: `flex h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-sm lg:w-full ${active ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : "bg-surface lg:bg-transparent lg:hover:bg-surface"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
										className: "size-4 shrink-0",
										"aria-hidden": true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex-1 text-left",
										children: item.label
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-muted",
										children: counts[item.id]
									})
								]
							}) }, item.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 hidden px-2 text-xs font-semibold tracking-wide text-muted uppercase lg:block",
						children: "Vlaggen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 flex gap-1 overflow-x-auto lg:flex-col",
						children: flagMeta.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setView(item.id);
								setSelected(null);
								setCompose(null);
							},
							className: `flex h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-sm lg:w-full ${view === item.id ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : "bg-surface lg:bg-transparent lg:hover:bg-surface"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `size-3 rounded-full ${item.dot}` }), item.label]
						}) }, item.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: `flex min-h-0 flex-col border-line lg:border-r ${selected || compose ? "hidden lg:flex" : "flex"}`,
				children: [
					shield ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "border-b border-line bg-ihh-orange-soft px-3 py-2 text-sm text-ink",
						children: [
							"Je bekijkt de site als ",
							shield,
							". Dit postvak is het jouwe. Berichten van ",
							shield,
							" blijven dicht."
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 border-b border-line p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-sm font-semibold",
								children: title
							}),
							query.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-muted",
								children: [visible.length, " resultaten"]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "relative ml-auto block min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 text-muted",
									"aria-hidden": true
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: query,
									onChange: (event) => setQuery(event.target.value),
									placeholder: "Afzender, onderwerp of klas",
									className: "h-9 w-full rounded-xl border border-line bg-surface pr-3 pl-8 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
								})]
							})
						]
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-3 py-2 text-sm text-ihh-orange",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "min-h-0 flex-1 overflow-auto",
						children: visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "grid place-items-center px-6 py-16 text-center text-sm text-muted",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
								className: "mb-3 size-10 text-ihh-blue",
								"aria-hidden": true
							}), query.trim() ? "Geen berichten voor die zoekterm." : "Deze map is leeg."]
						}) : visible.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void openItem(item),
							className: `flex w-full flex-col gap-1 border-b border-line px-3 py-3 text-left hover:bg-ihh-blue-soft ${selected?.id === item.id && selected.folder === item.folder ? "bg-ihh-blue-soft" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlagDot, { flag: item.flag }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `min-w-0 flex-1 truncate text-sm ${item.unread ? "font-semibold" : ""}`,
											children: item.senderName
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "shrink-0 text-xs text-muted",
											children: item.at.slice(0, 10)
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `truncate text-sm ${item.unread ? "font-semibold" : ""}`,
									children: item.subject
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate text-xs text-muted",
									children: item.preview || item.toLine
								})
							]
						}) }, `${item.folder}-${item.id}`))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: `min-h-[28rem] flex-col bg-surface ${selected || compose ? "flex" : "hidden lg:flex"}`,
				children: compose ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComposeLetter, {
					directory,
					groups,
					initial: compose,
					parentOnly,
					busy,
					onCancel: () => setCompose(null),
					onDraft: (letter) => void run(async () => {
						await saveDraft({ data: letter });
					}),
					onSend: (letter) => void run(async () => {
						await sendMessage({ data: letter });
					})
				}, compose.id ?? "nieuw") : selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "flex min-h-0 flex-1 flex-col",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
							className: "flex flex-wrap items-center gap-2 border-b border-line p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-sm font-medium text-ihh-blue lg:hidden",
									onClick: () => setSelected(null),
									children: "Terug"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "min-w-0 flex-1 truncate text-base font-semibold",
									children: selected.subject
								}),
								selected.ack && selected.folder === "inbox" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "h-9 rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-on-primary disabled:opacity-50",
									disabled: selected.acked,
									onClick: () => void run(async () => {
										await acknowledgeMessage({ data: selected.id });
									}),
									children: selected.acked ? "Afgetekend" : "Gelezen, voor kennisname"
								}) : null,
								selected.ack && selected.ackTotal > 0 && selected.folder === "sent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted",
									children: [
										selected.ackDone,
										"/",
										selected.ackTotal,
										" afgetekend"
									]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 text-sm",
									onClick: () => setCompose(letterFrom(selected, "reply")),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reply, {
										className: "size-4",
										"aria-hidden": true
									}), " Antwoord"]
								}),
								parentOnly ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 text-sm",
									onClick: () => setCompose(letterFrom(selected, "forward")),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Forward, {
										className: "size-4",
										"aria-hidden": true
									}), " Doorsturen"]
								}),
								selected.folder !== "trash" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "inline-flex size-9 items-center justify-center rounded-xl border border-line",
									"aria-label": "Naar de prullenmand",
									onClick: () => void run(async () => {
										await moveMessage({ data: {
											id: selected.id,
											from: selected.folder,
											to: "trash"
										} });
									}),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
										className: "size-4",
										"aria-hidden": true
									})
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "h-9 rounded-xl border border-line px-3 text-sm",
									onClick: () => void run(async () => {
										await moveMessage({ data: {
											id: selected.id,
											from: "trash",
											to: "inbox"
										} });
									}),
									children: "Herstellen"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 border-b border-line px-3 py-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: selected.senderName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: ["aan ", selected.toLine || "—"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-auto text-xs text-muted",
									children: selected.at
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-1 px-3 py-2",
							children: [flagMeta.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": `Vlag ${item.label}`,
								className: `size-7 rounded-full border ${selected.flag === item.id ? "border-ink" : "border-transparent"}`,
								onClick: () => {
									const next = selected.flag === item.id ? "" : item.id;
									setSelected({
										...selected,
										flag: next
									});
									setFlag({ data: {
										id: selected.id,
										folder: selected.folder,
										flag: next
									} }).catch((caught) => setError(errorText(caught)));
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `mx-auto block size-3 rounded-full ${item.dot}` })
							}, item.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "sr-only" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "prose-sm min-h-0 flex-1 overflow-auto px-4 py-3 text-sm leading-relaxed",
							dangerouslySetInnerHTML: { __html: safeHtml(selected.body || "<p></p>") }
						}),
						selected.files.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "flex flex-wrap gap-2 border-t border-line px-4 py-3",
							children: selected.files.map((file) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-sm text-ihh-blue",
								onClick: () => {
									getMessageFile({ data: file.id }).then((loaded) => {
										const binary = atob(loaded.content);
										const bytes = new Uint8Array(binary.length);
										for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
										const url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
										const link = document.createElement("a");
										link.href = url;
										link.download = loaded.name;
										link.click();
										URL.revokeObjectURL(url);
									}).catch((caught) => setError(errorText(caught)));
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, {
									className: "size-3.5",
									"aria-hidden": true
								}), file.name]
							}) }, file.id))
						}) : null
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid flex-1 place-items-center px-6 text-center text-sm text-muted",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
						className: "mx-auto mb-3 size-12 text-ihh-blue",
						"aria-hidden": true
					}), parentOnly ? "Kies een bericht van een leerkracht om te antwoorden." : "Kies een bericht, of schrijf een nieuw bericht."] })
				})
			})
		]
	});
}
function letterFrom(message, mode) {
	const files = mode === "draft" ? message.files.map((file) => ({
		id: file.id,
		name: file.name,
		mime: file.mime
	})) : [];
	if (mode === "draft") return {
		id: message.id,
		to: message.recipients.filter((person) => person.field === "to"),
		cc: message.recipients.filter((person) => person.field === "cc"),
		bcc: message.recipients.filter((person) => person.field === "bcc"),
		subject: message.subject === "(geen onderwerp)" ? "" : message.subject,
		body: message.body,
		files
	};
	const quoted = `<p></p><p>----</p>${message.body}`;
	if (mode === "forward") return {
		to: [],
		cc: [],
		bcc: [],
		subject: message.subject.startsWith("Fw:") ? message.subject : `Fw: ${message.subject}`,
		body: quoted,
		files
	};
	return {
		to: message.answer ? [{
			...message.answer,
			field: "to"
		}] : [],
		cc: [],
		bcc: [],
		subject: message.subject.startsWith("Re:") ? message.subject : `Re: ${message.subject}`,
		body: quoted,
		replyTo: message.id,
		files
	};
}
function FlagDot({ flag }) {
	const meta = flagMeta.find((item) => item.id === flag);
	if (!meta) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2.5 shrink-0 rounded-full border border-line" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `size-2.5 shrink-0 rounded-full ${meta.dot}` });
}
var SplitComponent = BerichtenPage;
//#endregion
export { SplitComponent as component };

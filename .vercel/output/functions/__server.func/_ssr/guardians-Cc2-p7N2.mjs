import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as Input, t as Button } from "./input-BRNOis38.mjs";
import { D as sendParentWelcomes, b as saveGuardians, c as getParentWelcome, f as getStudentGuardians, h as listParents, p as linkParent, u as getSchoolDesk, y as resetParentPassword } from "./outlook-sign-in-CQ8kfMwK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/guardians-Cc2-p7N2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
var blank = () => [
	{
		slot: 1,
		name: "",
		email: "",
		hasLogin: false,
		also: []
	},
	{
		slot: 2,
		name: "",
		email: "",
		hasLogin: false,
		also: []
	},
	{
		slot: 3,
		name: "",
		email: "",
		hasLogin: false,
		also: []
	}
];
function slipKey(studentId) {
	return `klopt-ouder-${studentId}`;
}
function readSlips(studentId) {
	try {
		const raw = sessionStorage.getItem(slipKey(studentId));
		const parsed = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.email === "string" && item.password) : [];
	} catch {
		return [];
	}
}
function storeSlips(studentId, logins) {
	try {
		const fresh = logins.filter((item) => item.password);
		if (fresh.length === 0) sessionStorage.removeItem(slipKey(studentId));
		else sessionStorage.setItem(slipKey(studentId), JSON.stringify(fresh));
	} catch {}
}
function childLine(children) {
	return children.length > 0 ? children.join(", ") : "dit kind";
}
function LoginCards({ logins, busy, onRenew, onDismiss }) {
	if (logins.length === 0) return null;
	const fresh = logins.filter((item) => item.password);
	const known = logins.filter((item) => !item.password);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [fresh.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "rounded-2xl border border-ihh-orange/40 bg-ihh-orange-soft p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-semibold",
					children: ["Login voor ", item.name]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm",
					children: [
						"Zelfde account voor ",
						childLine(item.children),
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm",
					children: ["E-mail: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: item.email
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm",
					children: ["Tijdelijk wachtwoord: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-base font-semibold",
						children: item.password
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: item.mailed ? "De mail is verstuurd. Noteer het wachtwoord toch, voor als de mail niet aankomt." : "De mail is niet vertrokken. Noteer dit wachtwoord en geef het aan de ouder."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => navigator.clipboard?.writeText(`E-mail: ${item.email}\nWachtwoord: ${item.password}`).catch(() => void 0),
						children: "Kopieer"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "secondary",
						onClick: onDismiss,
						children: "Ik heb het genoteerd"
					})]
				})
			]
		}, item.email)), known.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm text-muted",
			children: [
				item.name,
				" (",
				item.email,
				") heeft al een login. Die geldt voor ",
				childLine(item.children),
				".",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "ml-2 font-semibold text-ihh-blue",
					disabled: busy,
					onClick: () => onRenew(item.email),
					children: "Nieuw tijdelijk wachtwoord"
				})
			]
		}, item.email))]
	});
}
function GuardianEditor({ studentId, onSaved }) {
	const [slots, setSlots] = (0, import_react.useState)(blank);
	const [known, setKnown] = (0, import_react.useState)([]);
	const [third, setThird] = (0, import_react.useState)(false);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [logins, setLogins] = (0, import_react.useState)([]);
	const [parentQuery, setParentQuery] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!studentId) return;
		let live = true;
		setReady(false);
		setError(null);
		setLogins(readSlips(studentId));
		Promise.all([getStudentGuardians({ data: studentId }), listParents()]).then(([rows, parents]) => {
			if (!live) return;
			const next = blank();
			for (const row of rows) if (row.slot === 1 || row.slot === 2 || row.slot === 3) next[row.slot - 1] = {
				...next[row.slot - 1],
				...row,
				slot: row.slot
			};
			setSlots(next);
			setKnown(parents);
			setThird(Boolean(next[2]?.name || next[2]?.email));
			setReady(true);
		}).catch((caught) => {
			if (live) setError(errorText(caught));
		});
		return () => {
			live = false;
		};
	}, [studentId]);
	function patch(index, field, value) {
		setSlots((current) => current.map((item, itemIndex) => itemIndex === index ? {
			...item,
			[field]: value
		} : item));
	}
	function takeExisting(email) {
		const parent = known.find((item) => item.email === email);
		if (!parent) return;
		setSlots((current) => {
			const index = current.findIndex((item) => !item.email.trim());
			if (index < 0) return current;
			if (index === 2) setThird(true);
			const also = parent.children.filter((child) => child.id !== studentId).map((child) => child.className ? `${child.name} · ${child.className}` : child.name);
			return current.map((item, itemIndex) => itemIndex === index ? {
				...item,
				name: parent.name,
				email: parent.email,
				hasLogin: parent.hasLogin,
				also
			} : item);
		});
	}
	function renew(email) {
		setBusy(true);
		setError(null);
		resetParentPassword({ data: email }).then((slip) => {
			setLogins((current) => {
				const next = [slip, ...current.filter((item) => item.email !== slip.email)];
				storeSlips(studentId, next);
				return next;
			});
		}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
	}
	if (!studentId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-3 text-sm text-muted",
		children: "Kies eerst een leerling."
	});
	const visible = third ? slots : slots.slice(0, 2);
	const parentNeedle = parentQuery.trim().toLowerCase();
	const parentHits = parentNeedle.length < 2 ? [] : known.filter((parent) => !slots.some((slot) => slot.email.trim().toLowerCase() === parent.email)).filter((parent) => `${parent.name} ${parent.email} ${parent.children.map((child) => `${child.name} ${child.className ?? ""}`).join(" ")}`.toLowerCase().includes(parentNeedle)).slice(0, 8);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-3 flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			if (!ready) return;
			setBusy(true);
			setError(null);
			saveGuardians({ data: {
				studentId,
				guardians: slots
			} }).then(async (result) => {
				setLogins(result.logins);
				storeSlips(studentId, result.logins);
				const [rows, parents] = await Promise.all([getStudentGuardians({ data: studentId }), listParents()]);
				const next = blank();
				for (const row of rows) if (row.slot === 1 || row.slot === 2 || row.slot === 3) next[row.slot - 1] = {
					...next[row.slot - 1],
					...row,
					slot: row.slot
				};
				setSlots(next);
				setKnown(parents);
				setThird(Boolean(next[2]?.name || next[2]?.email));
				onSaved?.();
			}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Eén e-mailadres is één ouderaccount, ook als er broers of zussen op school zitten. Ouder 2 en 3 zijn niet verplicht."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoginCards, {
				logins,
				busy,
				onRenew: renew,
				onDismiss: () => {
					storeSlips(studentId, []);
					setLogins([]);
				}
			}),
			!ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-xl bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex max-w-xl flex-col gap-1 text-sm font-medium",
					children: ["Bestaande ouder koppelen", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: parentQuery,
						onChange: (event) => setParentQuery(event.target.value),
						placeholder: "Typ minstens 2 letters: naam, e-mail of kind",
						className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal"
					})]
				}),
				parentNeedle.length >= 2 && parentHits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Geen ouder gevonden. Vul hieronder een nieuw adres in."
				}) : null,
				parentHits.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "flex flex-col gap-1",
					children: parentHits.map((parent) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "flex w-full flex-col rounded-xl bg-page px-3 py-2 text-left text-sm hover:bg-ihh-blue-soft",
						onClick: () => {
							takeExisting(parent.email);
							setParentQuery("");
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold",
								children: parent.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted",
								children: parent.email
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-ihh-blue",
								children: parent.children.map((child) => child.className ? `${child.name} · ${child.className}` : child.name).join(", ")
							})
						]
					}) }, parent.email))
				}) : null,
				visible.map((slot, index) => {
					const match = known.find((parent) => parent.email === slot.email.trim().toLowerCase());
					const also = match ? match.children.filter((child) => child.id !== studentId).map((child) => child.className ? `${child.name} · ${child.className}` : child.name) : slot.also ?? [];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "flex flex-col gap-3 rounded-2xl border border-line p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
								className: "px-1 text-sm font-semibold",
								children: [
									"Ouder ",
									slot.slot,
									slot.slot > 1 ? " · niet verplicht" : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "Naam",
								value: slot.name,
								onChange: (event) => patch(index, "name", event.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								label: "E-mail",
								type: "email",
								value: slot.email,
								onChange: (event) => patch(index, "email", event.target.value)
							}),
							also.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-ihh-blue",
								children: [
									"Ook ouder van ",
									also.join(", "),
									". Zelfde login."
								]
							}) : null,
							slot.slot > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "self-start text-sm font-semibold text-muted",
								onClick: () => {
									patch(index, "name", "");
									patch(index, "email", "");
									if (index === 2) setThird(false);
								},
								children: "Leegmaken"
							}) : null
						]
					}, slot.slot);
				}),
				!third ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "self-start text-sm font-semibold text-ihh-blue",
					onClick: () => setThird(true),
					children: "Derde ouder toevoegen"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					loading: busy,
					disabled: !ready,
					children: "Ouders bewaren"
				})
			] })
		]
	});
}
function WelcomeMail({ onSent }) {
	const [waiting, setWaiting] = (0, import_react.useState)(null);
	const [mailReady, setMailReady] = (0, import_react.useState)(true);
	const [ask, setAsk] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [logins, setLogins] = (0, import_react.useState)([]);
	function load() {
		getParentWelcome().then((desk) => {
			setWaiting(desk.waiting);
			setMailReady(desk.mailReady);
		}).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	function finish(batch) {
		setLogins(batch.logins);
		setAsk(false);
		const parts = [`${batch.sent} welkomstmails verstuurd.`];
		if (batch.failed > 0) parts.push(`${batch.failed} niet vertrokken. Die ouders blijven in de lijst.`);
		if (batch.left > 0) parts.push(`Nog ${batch.left}. Klik opnieuw voor de volgende lichting.`);
		if (batch.logins.length > 0) parts.push("Noteer de wachtwoorden hieronder. Die staan niet in de mailgeschiedenis.");
		onSent(parts.join(" "));
		load();
	}
	const count = waiting ?? 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-page p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted",
					children: [waiting === null ? "Welkomstmail nakijken…" : count === 0 ? "Elke ouder met een adres kreeg al een mail over Klopt." : `${count} ${count === 1 ? "ouder kreeg" : "ouders kregen"} nog geen mail over Klopt.`, !mailReady ? " Koppel eerst de mailserver onder Beveiliging." : ""]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "secondary",
					disabled: count === 0 || !mailReady || busy,
					loading: busy,
					onClick: () => {
						setAsk(true);
						setError(null);
					},
					children: "Welkomstmail sturen"
				})]
			}),
			ask ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 rounded-xl border border-line bg-surface p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: "De mail legt Klopt uit: agenda, punten, afwezigheden, berichten en oudercontact. Ouders die al een wachtwoord hebben, houden dat. Wie nog geen login heeft, krijgt in die mail een tijdelijk wachtwoord. We sturen er hoogstens 20 per keer."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						loading: busy,
						onClick: () => {
							setBusy(true);
							setError(null);
							sendParentWelcomes().then(finish).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
						},
						children: [
							"Verstuur naar ",
							Math.min(count, 20),
							" ouders"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						disabled: busy,
						onClick: () => setAsk(false),
						children: "Annuleren"
					})]
				})]
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null,
			logins.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoginCards, {
					logins,
					busy: false,
					onRenew: () => void 0,
					onDismiss: () => setLogins([])
				})
			}) : null
		]
	});
}
function GuardianPicker() {
	const [students, setStudents] = (0, import_react.useState)([]);
	const [studentId, setStudentId] = (0, import_react.useState)("");
	const [query, setQuery] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [mode, setMode] = (0, import_react.useState)("leerling");
	const [tick, setTick] = (0, import_react.useState)(0);
	const [klass, setKlass] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		getSchoolDesk().then((desk) => {
			setStudents(desk.students);
			setStudentId((current) => current || desk.students[0]?.id || "");
		}).catch(() => setStudents([]));
	}, []);
	const classNames = (0, import_react.useMemo)(() => {
		const names = /* @__PURE__ */ new Set();
		for (const student of students) names.add(student.className || "Zonder klas");
		return [...names].sort((left, right) => left.localeCompare(right, "nl"));
	}, [students]);
	(0, import_react.useEffect)(() => {
		if (!klass && classNames[0]) setKlass(classNames[0]);
	}, [klass, classNames]);
	const needle = query.trim().toLowerCase();
	const pool = needle ? students.filter((student) => `${student.name} ${student.className ?? ""}`.toLowerCase().includes(needle)) : students.filter((student) => (student.className || "Zonder klas") === klass);
	const index = pool.findIndex((student) => student.id === studentId);
	function chooseClass(name) {
		setKlass(name);
		setQuery("");
		const first = students.find((student) => (student.className || "Zonder klas") === name);
		if (first) setStudentId(first.id);
		setNote("");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setMode("leerling"),
					className: `h-10 rounded-full px-3 text-sm font-semibold ${mode === "leerling" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`,
					children: "Per leerling"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setMode("ouder"),
					className: `h-10 rounded-full px-3 text-sm font-semibold ${mode === "ouder" ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`,
					children: "Per ouder"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WelcomeMail, { onSent: (text) => {
				setNote(text);
				setTick((value) => value + 1);
			} }),
			mode === "ouder" && note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ok",
				children: note
			}) : null,
			mode === "ouder" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParentDesk, { students }, tick) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-2 overflow-x-auto pb-1",
					children: classNames.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => chooseClass(name),
						className: `h-10 shrink-0 rounded-full px-4 text-sm font-medium ${!needle && name === klass ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`,
						children: name
					}, name))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex max-w-md flex-col gap-1 text-sm font-medium",
					children: ["Zoek in de hele school", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: query,
						onChange: (event) => setQuery(event.target.value),
						placeholder: "Naam of klas",
						className: "h-11 rounded-xl border border-line bg-surface px-3 font-normal"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: needle ? `${pool.length} gevonden` : `${pool.length} leerlingen in ${klass || "deze klas"}`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							disabled: index <= 0,
							onClick: () => {
								const prev = pool[index - 1];
								if (prev) {
									setStudentId(prev.id);
									setNote("");
								}
							},
							children: "Vorige"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							disabled: index < 0 || index >= pool.length - 1,
							onClick: () => {
								const next = pool[index + 1];
								if (next) {
									setStudentId(next.id);
									setNote("");
								}
							},
							children: "Volgende"
						})]
					})]
				}),
				pool.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Geen leerling gevonden."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid gap-1 sm:grid-cols-2",
					children: pool.map((student) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setStudentId(student.id);
							setNote("");
						},
						className: `flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm ${student.id === studentId ? "bg-ihh-blue font-semibold text-on-primary" : "bg-page hover:bg-ihh-blue-soft"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: student.name }), needle && student.className ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: student.id === studentId ? "text-on-primary/80" : "text-muted",
							children: student.className
						}) : null]
					}) }, student.id))
				}),
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-ok",
					children: note
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuardianEditor, {
					studentId,
					onSaved: () => setNote("Bewaard. Nieuwe ouders krijgen hier meteen hun login.")
				})
			] })
		]
	});
}
function ParentDesk({ students }) {
	const [parents, setParents] = (0, import_react.useState)([]);
	const [query, setQuery] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)("");
	const [logins, setLogins] = (0, import_react.useState)([]);
	const [pick, setPick] = (0, import_react.useState)({});
	const [pickClass, setPickClass] = (0, import_react.useState)({});
	const [linkOpen, setLinkOpen] = (0, import_react.useState)("");
	const [klass, setKlass] = (0, import_react.useState)("");
	function load() {
		listParents().then(setParents).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const needle = query.trim().toLowerCase();
	const classNames = (0, import_react.useMemo)(() => {
		const names = /* @__PURE__ */ new Set();
		for (const parent of parents) {
			if (parent.children.length === 0) names.add("Zonder klas");
			for (const child of parent.children) names.add(child.className || "Zonder klas");
		}
		return [...names].sort((left, right) => left.localeCompare(right, "nl"));
	}, [parents]);
	(0, import_react.useEffect)(() => {
		if (!klass && classNames[0]) setKlass(classNames[0]);
	}, [klass, classNames]);
	const shown = parents.filter((parent) => {
		const text = `${parent.name} ${parent.email} ${parent.children.map((child) => `${child.name} ${child.className ?? ""}`).join(" ")}`.toLowerCase();
		if (needle) return text.includes(needle);
		if (parent.children.length === 0) return klass === "Zonder klas";
		return parent.children.some((child) => (child.className || "Zonder klas") === klass);
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: query,
				onChange: (event) => setQuery(event.target.value),
				placeholder: "Zoek op ouder, e-mail of kind",
				className: "h-11 rounded-xl border border-line bg-surface px-3 text-sm"
			}),
			!needle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2 overflow-x-auto pb-1",
				children: classNames.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setKlass(name),
					className: `h-10 shrink-0 rounded-full px-4 text-sm font-medium ${name === klass ? "bg-ihh-blue text-on-primary" : "border border-line bg-surface"}`,
					children: name
				}, name))
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoginCards, {
				logins,
				busy: Boolean(busy),
				onRenew: (email) => {
					setBusy(email);
					setError(null);
					resetParentPassword({ data: email }).then((slip) => setLogins((current) => [slip, ...current.filter((item) => item.email !== slip.email)])).catch((caught) => setError(errorText(caught))).finally(() => setBusy(""));
				},
				onDismiss: () => setLogins((current) => current.filter((item) => !item.password))
			}),
			shown.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: needle ? "Geen ouder gevonden." : "In deze klas staan nog geen ouders."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					shown.length,
					" ",
					shown.length === 1 ? "ouder" : "ouders",
					needle ? " gevonden" : ` in ${klass}`,
					"."
				]
			}),
			shown.map((parent) => {
				const linked = new Set(parent.children.map((child) => child.id));
				const free = students.filter((student) => !linked.has(student.id));
				const freeClasses = [...new Set(free.map((student) => student.className || "Zonder klas"))].sort((left, right) => left.localeCompare(right, "nl"));
				const chosenClass = freeClasses.includes(pickClass[parent.email] || "") ? pickClass[parent.email] : freeClasses[0] || "";
				const inClass = free.filter((student) => (student.className || "Zonder klas") === chosenClass);
				const studentId = inClass.some((student) => student.id === pick[parent.email]) ? pick[parent.email] : inClass[0]?.id || "";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-2xl border border-line p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-baseline justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold",
								children: parent.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: parent.email
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [
								parent.hasLogin ? "heeft een login" : "nog geen wachtwoord",
								" · ",
								parent.welcomed ? "welkomstmail verstuurd" : "nog geen welkomstmail"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 flex flex-wrap gap-2",
							children: parent.children.map((child) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-full bg-ihh-blue-soft px-3 py-1 text-sm text-ihh-blue",
								children: [child.name, child.className ? ` · ${child.className}` : ""]
							}, child.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-sm font-semibold text-ihh-blue",
								onClick: () => setLinkOpen((current) => current === parent.email ? "" : parent.email),
								children: linkOpen === parent.email ? "Koppelen sluiten" : "Ook bij een ander kind"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-sm font-semibold text-muted",
								disabled: busy === `${parent.email}-pw`,
								onClick: () => {
									setBusy(`${parent.email}-pw`);
									setError(null);
									resetParentPassword({ data: parent.email }).then((slip) => {
										setLogins((current) => [slip, ...current.filter((item) => item.email !== slip.email)]);
										load();
									}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(""));
								},
								children: busy === `${parent.email}-pw` ? "Bezig…" : "Tijdelijk wachtwoord"
							})]
						}),
						linkOpen === parent.email ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-col gap-2 sm:flex-row sm:items-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: chosenClass,
									onChange: (event) => {
										const name = event.target.value;
										setPickClass((current) => ({
											...current,
											[parent.email]: name
										}));
										const first = free.find((student) => (student.className || "Zonder klas") === name);
										if (first) setPick((current) => ({
											...current,
											[parent.email]: first.id
										}));
									},
									className: "h-11 rounded-xl border border-line bg-surface px-2 text-sm",
									children: freeClasses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Geen klas meer vrij"
									}) : freeClasses.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: name,
										children: name
									}, name))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: studentId,
									onChange: (event) => setPick((current) => ({
										...current,
										[parent.email]: event.target.value
									})),
									className: "h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-2 text-sm",
									children: inClass.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Geen leerling in deze klas"
									}) : inClass.map((student) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: student.id,
										children: student.name
									}, student.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									disabled: !studentId || busy === parent.email,
									loading: busy === parent.email,
									onClick: () => {
										setBusy(parent.email);
										setError(null);
										linkParent({ data: {
											studentId,
											email: parent.email
										} }).then((slip) => {
											setLogins((current) => [slip, ...current.filter((item) => item.email !== slip.email)]);
											load();
										}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(""));
									},
									children: "Koppelen"
								})
							]
						}) : null
					]
				}, parent.email);
			})
		]
	});
}
//#endregion
export { GuardianPicker as n, GuardianEditor as t };

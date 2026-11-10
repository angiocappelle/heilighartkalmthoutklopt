import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-DgGJOn8r.mjs";
import { n as useCurrentUserState } from "./use-current-user-CBIG-Ati.mjs";
import { n as Users, t as X } from "../_libs/lucide-react.mjs";
import { i as OutlookSignIn, r as Input, t as Button } from "./input-D_dd71DN.mjs";
import { i as SignInGate, r as PlatformShell } from "./shell-CvoBvcDe.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/mijn-vakken-ZSl4Vomp.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cleanName(value) {
	if (typeof value !== "string") throw new Error("Vak ontbreekt.");
	const name = value.trim().replace(/\s+/g, " ");
	if (name.length < 1 || name.length > 60) throw new Error("Vak is ongeldig.");
	return name;
}
function cleanId(value, label) {
	if (typeof value !== "string") throw new Error(`${label} ontbreekt.`);
	const id = value.trim();
	if (id.length < 4 || id.length > 80) throw new Error(`${label} ontbreekt.`);
	return id;
}
var getMyTeaching = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("8c65c6321fec2aeabfacef2ffa1daffc8bcc0f2a98da79085afaa7f61aa64a9c"));
var addMySubject = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const classIds = [...new Set((input.classIds ?? []).map((id) => cleanId(id, "Klas")))];
	if (classIds.length < 1) throw new Error("Kies minstens één klas.");
	if (classIds.length > 80) throw new Error("Te veel klassen.");
	return {
		name: cleanName(input.name),
		classIds
	};
}).handler(createSsrRpc("0a42de0817a0c5213fd9e179898d9def0e4eab301334c1def6645f15fdb1a0cb"));
var addMyClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	assignmentId: cleanId(input.assignmentId, "Vak"),
	classId: cleanId(input.classId, "Klas")
})).handler(createSsrRpc("2ba33d9343752daf51355157da76276009ceb67898d75b0079345cc165f75a9a"));
var removeMyClass = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	assignmentId: cleanId(input.assignmentId, "Vak"),
	classId: cleanId(input.classId, "Klas")
})).handler(createSsrRpc("9e100861b03c3bef970e91a18148448421b2112813b19efe230a6876d3ad8a81"));
var addColleague = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	assignmentId: cleanId(input.assignmentId, "Vak"),
	teacherId: cleanId(input.teacherId, "Collega")
})).handler(createSsrRpc("fb1a6fd1f6ad6c8b40657284cbec03baa29882ebdc783efc25abb9de6efa071d"));
var removeColleague = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	assignmentId: cleanId(input.assignmentId, "Vak"),
	teacherId: cleanId(input.teacherId, "Collega")
})).handler(createSsrRpc("9c0fc67353857f2cb5077457d0e36924390c8d3042e04122b7da1a4eb64e8bd6"));
var dropMySubject = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => cleanId(id, "Vak")).handler(createSsrRpc("20249626e4103ae64708402053d837f3fb8243ff01ed56aeb37bb9274370dd65"));
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
var selectClass = "h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-sm";
function AssignPage() {
	const { isPending } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto h-64 max-w-3xl animate-pulse bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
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
				children: "Klassen en collega's"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan als leerkracht om klassen aan je vak te hangen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/mijn-vakken" })
		]
	});
}
function Desk() {
	const [board, setBoard] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	function load() {
		return getMyTeaching().then(setBoard).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	async function run(action) {
		setBusy(true);
		setError(null);
		try {
			await action();
			await load();
			return true;
		} catch (caught) {
			setError(errorText(caught));
			return false;
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-3xl flex-col gap-4 px-3 py-5 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/vakken",
					className: "text-sm font-medium text-ihh-blue",
					children: "Alle vakken"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
						className: "size-6 text-ihh-blue",
						"aria-hidden": true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-semibold tracking-tight",
						children: "Klassen en collega's"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Hang zelf een klas aan je vak. Een collega die je toevoegt, krijgt dezelfde klassen. Je kan er meer dan één toevoegen."
				})
			] }),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				role: "alert",
				children: error
			}) : null,
			!board ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" }) : !board.ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
				children: board.note
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				board.forSomeoneElse ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rounded-2xl bg-ihh-orange-soft px-4 py-3 text-sm",
					children: [
						"Je past dit aan voor ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold",
							children: board.teacherName
						}),
						"."
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewSubject, {
					classes: board.classes,
					known: board.knownSubjects,
					busy,
					onSave: (name, classIds) => run(() => addMySubject({ data: {
						name,
						classIds
					} }))
				}),
				board.subjects.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
					children: "Nog geen vak. Voeg er hierboven één toe, of vraag de administratie om je te koppelen."
				}) : board.subjects.map((subject) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubjectCard, {
					subject,
					classes: board.classes,
					people: board.people,
					busy,
					onAddClass: (classId) => run(() => addMyClass({ data: {
						assignmentId: subject.id,
						classId
					} })),
					onRemoveClass: (classId) => run(() => removeMyClass({ data: {
						assignmentId: subject.id,
						classId
					} })),
					onAddColleague: (teacherId) => run(() => addColleague({ data: {
						assignmentId: subject.id,
						teacherId
					} })),
					onRemoveColleague: (teacherId) => run(() => removeColleague({ data: {
						assignmentId: subject.id,
						teacherId
					} })),
					onDrop: () => run(() => dropMySubject({ data: subject.id }))
				}, subject.id))
			] })
		]
	});
}
function NewSubject({ classes, known, busy, onSave }) {
	const [name, setName] = (0, import_react.useState)("");
	const [classIds, setClassIds] = (0, import_react.useState)([]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		onSubmit: (event) => {
			event.preventDefault();
			onSave(name, classIds).then((ok) => {
				if (!ok) return;
				setName("");
				setClassIds([]);
			});
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-base font-semibold",
				children: "Nieuw vak"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Typ de naam en vink minstens één klas aan."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Vak",
					value: name,
					onChange: (event) => setName(event.target.value),
					list: "bekende-vakken",
					required: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
					id: "bekende-vakken",
					children: known.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: item }, item))
				})]
			}),
			classes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Nog geen klassen. Die maakt de administratie aan."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 grid grid-cols-2 gap-2",
				children: classes.map((schoolClass) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						className: "size-4 accent-[#327E9E]",
						checked: classIds.includes(schoolClass.id),
						onChange: () => setClassIds((current) => current.includes(schoolClass.id) ? current.filter((id) => id !== schoolClass.id) : [...current, schoolClass.id])
					}), schoolClass.name]
				}) }, schoolClass.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				className: "mt-3",
				loading: busy,
				disabled: classes.length === 0,
				children: "Vak toevoegen"
			})
		]
	});
}
function SubjectCard({ subject, classes, people, busy, onAddClass, onRemoveClass, onAddColleague, onRemoveColleague, onDrop }) {
	const [classId, setClassId] = (0, import_react.useState)("");
	const [teacherId, setTeacherId] = (0, import_react.useState)("");
	const [confirmDrop, setConfirmDrop] = (0, import_react.useState)(false);
	const freeClasses = classes.filter((item) => !subject.classes.some((current) => current.id === item.id));
	const freePeople = people.filter((item) => !subject.colleagues.some((current) => current.id === item.id));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-surface p-4 shadow-card",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: subject.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm font-medium",
				children: "Klassen"
			}),
			subject.classes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Nog geen klas."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 flex flex-wrap gap-2",
				children: subject.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1 rounded-full bg-ihh-blue-soft px-3 py-1 text-sm font-medium",
					children: [item.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rounded-full p-0.5 hover:bg-ihh-blue/15",
						"aria-label": `${item.name} weghalen`,
						disabled: busy,
						onClick: () => onRemoveClass(item.id),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							className: "size-3.5",
							"aria-hidden": true
						})
					})]
				}) }, item.id))
			}),
			freeClasses.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex flex-wrap gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					if (classId) onAddClass(classId);
					setClassId("");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: classId,
					onChange: (event) => setClassId(event.target.value),
					className: selectClass,
					"aria-label": "Klas kiezen",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Kies een klas"
					}), freeClasses.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item.id,
						children: item.name
					}, item.id))]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					variant: "outline",
					disabled: !classId || busy,
					children: "Klas toevoegen"
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-5 text-sm font-medium",
				children: "Collega's"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Die collega krijgt de klassen die jij nu aan dit vak hangt. Klassen die die collega al had, blijven staan."
			}),
			subject.colleagues.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Nog geen collega bij deze klassen."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2 flex flex-col gap-1",
				children: subject.colleagues.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center justify-between gap-2 rounded-xl bg-page px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-medium",
						children: item.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						size: "sm",
						variant: "ghost",
						disabled: busy,
						onClick: () => onRemoveColleague(item.id),
						children: "Weghalen"
					})]
				}, item.id))
			}),
			freePeople.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex flex-wrap gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					if (teacherId) onAddColleague(teacherId);
					setTeacherId("");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: teacherId,
					onChange: (event) => setTeacherId(event.target.value),
					className: selectClass,
					"aria-label": "Collega kiezen",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Kies een collega"
					}), freePeople.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: item.id,
						children: item.name
					}, item.id))]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					variant: "outline",
					disabled: !teacherId || busy || subject.classes.length === 0,
					children: "Collega toevoegen"
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 border-t border-line pt-3",
				children: confirmDrop ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Het vak verdwijnt bij jou. Collega's houden hun klassen."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							size: "sm",
							variant: "ghost",
							disabled: busy,
							onClick: onDrop,
							children: "Ja, weghalen"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							size: "sm",
							variant: "outline",
							onClick: () => setConfirmDrop(false),
							children: "Annuleren"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-sm text-muted underline",
					onClick: () => setConfirmDrop(true),
					children: "Dit vak van mij halen"
				})
			})
		]
	});
}
var SplitComponent = AssignPage;
//#endregion
export { SplitComponent as component };

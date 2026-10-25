import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { f as getSchoolDesk, p as getStudentGuardians, r as Input, t as Button, v as saveGuardians } from "./input-jRjdoGh1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/guardians-CdHQoWu4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
var empty = [{
	slot: 1,
	name: "",
	email: ""
}, {
	slot: 2,
	name: "",
	email: ""
}];
function GuardianEditor({ studentId, onSaved }) {
	const [slots, setSlots] = (0, import_react.useState)(empty);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!studentId) return;
		getStudentGuardians({ data: studentId }).then(setSlots).catch((caught) => setError(errorText(caught)));
	}, [studentId]);
	if (!studentId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-3 text-sm text-muted",
		children: "Kies eerst een leerling."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-3 flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			setError(null);
			saveGuardians({ data: {
				studentId,
				guardians: slots
			} }).then(() => onSaved?.()).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Enkel het secretariaat vult dit in. Een leerling kan hier geen eigen adres zetten."
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			slots.map((slot, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "flex flex-col gap-3 rounded-2xl border border-line p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
						className: "px-1 text-sm font-semibold",
						children: ["Ouder ", slot.slot]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Naam",
						value: slot.name,
						onChange: (event) => setSlots((current) => current.map((item, itemIndex) => itemIndex === index ? {
							...item,
							name: event.target.value
						} : item)),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "E-mail",
						type: "email",
						value: slot.email,
						onChange: (event) => setSlots((current) => current.map((item, itemIndex) => itemIndex === index ? {
							...item,
							email: event.target.value
						} : item)),
						required: true
					})
				]
			}, slot.slot)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				loading: busy,
				children: "Ouderadressen bewaren"
			})
		]
	});
}
function GuardianPicker() {
	const [students, setStudents] = (0, import_react.useState)([]);
	const [studentId, setStudentId] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		getSchoolDesk().then((desk) => {
			setStudents(desk.students);
			setStudentId(desk.students[0]?.id ?? "");
		}).catch(() => setStudents([]));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex max-w-md flex-col gap-1 text-sm font-medium",
				children: ["Leerling", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: studentId,
					onChange: (event) => {
						setStudentId(event.target.value);
						setNote("");
					},
					className: "h-11 rounded-xl border border-line bg-surface px-2 font-normal",
					children: students.map((student) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: student.id,
						children: [student.name, student.className ? ` · ${student.className}` : ""]
					}, student.id))
				})]
			}),
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-ok",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GuardianEditor, {
				studentId,
				onSaved: () => setNote("Bewaard.")
			})
		]
	});
}
//#endregion
export { GuardianPicker as n, GuardianEditor as t };

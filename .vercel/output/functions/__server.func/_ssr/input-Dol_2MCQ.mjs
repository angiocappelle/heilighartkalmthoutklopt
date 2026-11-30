import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as LoaderCircle } from "../_libs/lucide-react.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/input-Dol_2MCQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihh-blue focus-visible:ring-offset-2 focus-visible:ring-offset-page disabled:pointer-events-none disabled:opacity-50", {
	variants: {
		variant: {
			primary: "bg-ihh-blue text-on-primary shadow-soft hover:bg-ihh-blue-hover",
			secondary: "bg-ihh-orange text-ink shadow-soft hover:bg-ihh-orange-hover",
			outline: "border border-line bg-surface text-ink hover:border-ihh-blue/40 hover:bg-ihh-blue-soft",
			ghost: "text-ink hover:bg-ihh-blue-soft"
		},
		size: {
			sm: "h-10 px-3 text-sm",
			md: "h-11 px-4 text-sm",
			lg: "h-12 px-5 text-base"
		}
	},
	defaultVariants: {
		variant: "primary",
		size: "md"
	}
});
function Button({ className, variant, size, loading = false, leftIcon, rightIcon, children, disabled, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type,
		className: cn(buttonVariants({
			variant,
			size
		}), className),
		disabled: disabled || loading,
		"aria-busy": loading || void 0,
		...props,
		children: [
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
				className: "size-4 animate-spin",
				"aria-hidden": true
			}) : leftIcon,
			children,
			!loading ? rightIcon : null
		]
	});
}
function isoToFlemish(iso) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
	const [year, month, day] = iso.split("-");
	return `${day}/${month}/${year}`;
}
function flemishToIso(value) {
	const match = value.trim().match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
	if (!match) return null;
	const day = Number(match[1]);
	const month = Number(match[2]);
	const year = Number(match[3]);
	if (month < 1 || month > 12 || day < 1 || day > 31 || year < 2e3 || year > 2100) return null;
	const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
	const check = /* @__PURE__ */ new Date(`${iso}T00:00:00Z`);
	if (check.getUTCFullYear() !== year || check.getUTCMonth() + 1 !== month || check.getUTCDate() !== day) return null;
	return iso;
}
/** Tekstveld dd/mm/jjjj. De waarde naar de pagina blijft jjjj-mm-dd. */
function DateField({ id, name, value, defaultValue, required, disabled, className, ariaLabel, onChange }) {
	const controlled = value !== void 0;
	const [iso, setIso] = (0, import_react.useState)(value || defaultValue || "");
	const [text, setText] = (0, import_react.useState)(isoToFlemish(value || defaultValue || ""));
	(0, import_react.useEffect)(() => {
		if (!controlled) return;
		setIso(value || "");
		setText(isoToFlemish(value || ""));
	}, [controlled, value]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [name ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		type: "hidden",
		name,
		value: controlled ? value || "" : iso
	}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		id,
		type: "text",
		inputMode: "numeric",
		lang: "nl-BE",
		autoComplete: "off",
		placeholder: "dd/mm/jjjj",
		"aria-label": ariaLabel,
		required,
		disabled,
		value: text,
		onChange: (event) => {
			const next = event.target.value;
			setText(next);
			if (next.trim() === "") {
				setIso("");
				onChange?.("");
				return;
			}
			const parsed = flemishToIso(next);
			if (parsed) {
				setIso(parsed);
				onChange?.(parsed);
			}
		},
		className
	})] });
}
function Input({ id, label, hint, error, leftIcon, rightIcon, className, disabled, type, value, defaultValue, name, required, onChange, ...props }) {
	const generatedId = (0, import_react.useId)();
	const inputId = id ?? generatedId;
	const message = error || hint;
	const messageId = message ? `${inputId}-message` : void 0;
	const fieldClass = cn("h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink shadow-soft placeholder:text-muted", "transition-colors duration-200 focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none", "disabled:cursor-not-allowed disabled:bg-chip disabled:opacity-70", leftIcon && "pl-10", rightIcon && "pr-10", error && "border-danger focus:border-danger focus:ring-danger", className);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex w-full flex-col gap-1.5",
		children: [
			label ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: inputId,
				className: "text-sm font-medium text-ink",
				children: label
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [
					leftIcon ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted",
						"aria-hidden": true,
						children: leftIcon
					}) : null,
					type === "date" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateField, {
						id: inputId,
						name,
						value: typeof value === "string" ? value : void 0,
						defaultValue: typeof defaultValue === "string" ? defaultValue : void 0,
						required,
						disabled,
						className: fieldClass,
						onChange: (iso) => onChange?.({ target: { value: iso } })
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: inputId,
						name,
						type,
						value,
						defaultValue,
						required,
						disabled,
						onChange,
						"aria-invalid": error ? true : void 0,
						"aria-describedby": messageId,
						className: fieldClass,
						...props
					}),
					rightIcon ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted",
						"aria-hidden": true,
						children: rightIcon
					}) : null
				]
			}),
			message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: messageId,
				className: cn("text-sm", error ? "text-danger" : "text-muted"),
				children: message
			}) : null
		]
	});
}
//#endregion
export { cn as i, DateField as n, Input as r, Button as t };

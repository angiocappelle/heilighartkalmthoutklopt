import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-B1gsLvHQ.mjs";
import { f as Pencil } from "../_libs/lucide-react.mjs";
import { n as Input, t as Button } from "./input-CLiG3-95.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/editor-BqgBp3gK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function plain(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").trim().replace(/\s+/g, " ").slice(0, max);
}
function bodyOf(value, max) {
	if (typeof value !== "string") return "";
	return value.replace(/[<>]/g, "").replace(/\r\n/g, "\n").trim().slice(0, max);
}
function urlOf(value) {
	const url = plain(value, 400);
	if (!url) return null;
	if (!/^https?:\/\/\S+$/i.test(url)) throw new Error("Een link begint met https://");
	return url;
}
var canEditHome = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("c74d70312eccdaa14a2bb24f400ee95e5e1023944d90ef4d496c8ba0a485437d"));
var saveFrame = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input.id, 40);
	const title = plain(input.title, 160);
	if (!id || title.length < 1) throw new Error("Het kader heeft een titel nodig.");
	const actions = (input.actions ?? []).slice(0, 8).map((action) => ({
		id: plain(action.id, 40),
		label: plain(action.label, 160),
		url: typeof action.url === "string" ? action.url : ""
	}));
	if (actions.some((action) => !action.id || action.label.length < 1)) throw new Error("Elke link heeft een tekst nodig.");
	return {
		id,
		title,
		body: bodyOf(input.body, 2e3),
		actions: actions.map((action) => ({
			...action,
			url: urlOf(action.url)
		}))
	};
}).handler(createSsrRpc("c1b974c85b3f0e47ff59dc7baccf6a3d2cc23c75c69f8913c105c8dd3f586309"));
var saveDuty = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const position = Number(input.position);
	const heading = plain(input.heading, 80);
	if (!Number.isInteger(position) || position < 0 || position > 7 || !heading) throw new Error("Die kolom bestaat niet.");
	return {
		position,
		heading,
		detail: bodyOf(input.detail, 240)
	};
}).handler(createSsrRpc("cb47f613d34a19c2b129ec582fb1b1042bc9e5df220fa0c1ba2402b4a0deb5e0"));
var saveWeekCell = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const weekIndex = Number(input.weekIndex);
	const dayIndex = Number(input.dayIndex);
	const dayLabel = plain(input.dayLabel, 40);
	if (![0, 1].includes(weekIndex) || dayIndex < 0 || dayIndex > 6 || !dayLabel) throw new Error("Die dag bestaat niet.");
	return {
		weekIndex,
		dayIndex,
		dayLabel,
		body: bodyOf(input.body, 400)
	};
}).handler(createSsrRpc("cfdb1b6563375c18fef394dab15c598742d07f8fd29f7a1e4830d209b4407023"));
var saveHomeLink = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input.id, 40);
	const label = plain(input.label, 80);
	if (!id || label.length < 2) throw new Error("Geef de link een naam.");
	return {
		id,
		label,
		url: urlOf(input.url),
		showInMenu: Boolean(input.showInMenu)
	};
}).handler(createSsrRpc("c9334d25ae25a26ee2792f19fc438771dc8728797fbf84a9afcb1e12cf7600b7"));
var addHomeLink = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const label = plain(input.label, 80);
	const url = urlOf(input.url);
	if (label.length < 2 || !url) throw new Error("Naam en https-adres zijn allebei nodig.");
	return {
		label,
		url
	};
}).handler(createSsrRpc("e81b462cdef7924a4c371750560191999b809a41efa701ec2c7e571162793c0e"));
var removeHomeLink = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => plain(id, 40)).handler(createSsrRpc("9471ead4630eddd438b6914341803cb0954f6db27103d19748277a47efd0a0ec"));
var saveWeekBoard = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const cells = (input.cells ?? []).slice(0, 14).map((cell) => {
		const weekIndex = Number(cell.weekIndex);
		const dayIndex = Number(cell.dayIndex);
		const dayLabel = plain(cell.dayLabel, 40);
		if (![0, 1].includes(weekIndex) || dayIndex < 0 || dayIndex > 6 || !dayLabel) throw new Error("Een dag klopt niet.");
		return {
			weekIndex,
			dayIndex,
			dayLabel,
			body: bodyOf(cell.body, 400)
		};
	});
	if (cells.length === 0) throw new Error("De kalender is leeg.");
	return { cells };
}).handler(createSsrRpc("58bf4dfef82d0ac7236edf3c91a75bfb6652c5c0b3a7539cc68eaa79ac13e45a"));
var shiftWeekBoard = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("1b3a9a46a69abf82c2851f8e0e78277b0576b0c3432d5db97f946ef0c656b178"));
function imageOf(value) {
	if (typeof value !== "string") return "";
	const image = value.trim();
	if (!image) return "";
	if (/^https:\/\/\S+$/i.test(image) && image.length <= 400) return image;
	if (/^data:image\/jpeg;base64,[a-z0-9+/=\s]+$/i.test(image) && image.length <= 12e4) return image.replace(/\s/g, "");
	throw new Error("Kies een foto, of een adres dat met https:// begint.");
}
var addHomeCard = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const region = input.region === "right" ? "right" : input.region === "left" ? "left" : "";
	const title = plain(input.title, 80);
	if (!region || title.length < 2) throw new Error("Geef de kaart een titel en een kant.");
	return {
		region,
		title
	};
}).handler(createSsrRpc("8745019a469c5281efb9635318101d9214b65424d1772a08832a6ed709b90426"));
var saveHomeCard = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const id = plain(input.id, 40);
	const title = plain(input.title, 80);
	if (!id.startsWith("card-") || title.length < 2) throw new Error("Deze kaart kan je zo niet bewaren.");
	const buttons = (input.buttons ?? []).slice(0, 4).map((button) => ({
		label: plain(button.label, 40),
		url: typeof button.url === "string" ? button.url.trim() : ""
	})).filter((button) => button.label || button.url);
	if (buttons.some((button) => button.label.length < 1 || !button.url)) throw new Error("Elke knop heeft een tekst en een https-adres.");
	return {
		id,
		title,
		body: bodyOf(input.body, 600),
		image: imageOf(input.image),
		buttons: buttons.map((button) => ({
			...button,
			url: urlOf(button.url)
		}))
	};
}).handler(createSsrRpc("788875adc0d7862c2aaca33f31da315836944aeabc3168d6cf50935779bb6e97"));
var removeHomeCard = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => {
	const clean = plain(id, 40);
	if (!clean.startsWith("card-")) throw new Error("Dit kader hoort bij de school. Dat schrap je niet.");
	return clean;
}).handler(createSsrRpc("64192d56fae8f1d2bec2f070c2fe0f1eda503808eec08284d736ae87d843dece"));
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Opslaan lukte niet.";
}
function EditButton({ label, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": label,
		title: label,
		onClick,
		className: "inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ihh-blue hover:bg-ihh-blue-soft",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
			className: "size-3.5",
			"aria-hidden": true
		})
	});
}
function FrameEditor({ notice, links, onClose, onSaved }) {
	const [title, setTitle] = (0, import_react.useState)(notice.title);
	const [body, setBody] = (0, import_react.useState)(notice.body);
	const [actions, setActions] = (0, import_react.useState)(notice.actions.filter((action) => action.kind === "link").map((action) => ({
		id: action.id,
		label: action.label,
		url: links.find((link) => link.placement === action.linkPlacement)?.url ?? ""
	})));
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			saveFrame({ data: {
				id: notice.id,
				title,
				body,
				actions
			} }).then(onSaved).catch((caught) => {
				setError(errorText(caught));
				setBusy(false);
			});
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Titel",
				value: title,
				onChange: (event) => setTitle(event.target.value),
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm font-medium",
				children: ["Tekst", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: body,
					onChange: (event) => setBody(event.target.value),
					className: "min-h-28 rounded-xl border border-line px-3 py-2 font-normal"
				})]
			}),
			actions.map((action, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2 rounded-xl bg-page p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Tekst van de link",
					value: action.label,
					onChange: (event) => setActions((current) => current.map((item, itemIndex) => itemIndex === index ? {
						...item,
						label: event.target.value
					} : item))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Adres",
					value: action.url ?? "",
					onChange: (event) => setActions((current) => current.map((item, itemIndex) => itemIndex === index ? {
						...item,
						url: event.target.value
					} : item)),
					placeholder: "https://"
				})]
			}, action.id)),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					loading: busy,
					children: "Bewaren"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					onClick: onClose,
					children: "Sluiten"
				})]
			})
		]
	});
}
function DutyEditor({ duty, onClose, onSaved }) {
	const [heading, setHeading] = (0, import_react.useState)(duty.heading);
	const [detail, setDetail] = (0, import_react.useState)(duty.detail);
	const [error, setError] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			saveDuty({ data: {
				position: duty.position,
				heading,
				detail
			} }).then(onSaved).catch((caught) => setError(errorText(caught)));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Titel",
				value: heading,
				onChange: (event) => setHeading(event.target.value),
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm font-medium",
				children: ["Regels", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: detail,
					onChange: (event) => setDetail(event.target.value),
					className: "min-h-20 rounded-xl border border-line px-3 py-2 font-normal"
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					children: "Bewaren"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					onClick: onClose,
					children: "Sluiten"
				})]
			})
		]
	});
}
function CellEditor({ cell, onClose, onSaved }) {
	const [dayLabel, setDayLabel] = (0, import_react.useState)(cell.dayLabel);
	const [body, setBody] = (0, import_react.useState)(cell.body);
	const [error, setError] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			saveWeekCell({ data: {
				weekIndex: cell.weekIndex,
				dayIndex: cell.dayIndex,
				dayLabel,
				body
			} }).then(onSaved).catch((caught) => setError(errorText(caught)));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Dag",
				value: dayLabel,
				onChange: (event) => setDayLabel(event.target.value),
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm font-medium",
				children: ["Wat er die dag gebeurt", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: body,
					onChange: (event) => setBody(event.target.value),
					className: "min-h-20 rounded-xl border border-line px-3 py-2 font-normal"
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					children: "Bewaren"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					onClick: onClose,
					children: "Sluiten"
				})]
			})
		]
	});
}
function LinksEditor({ links, onClose, onSaved }) {
	const [label, setLabel] = (0, import_react.useState)("");
	const [url, setUrl] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-3",
				children: links.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LinkRow, {
					link,
					onSaved,
					onError: setError
				}, link.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "rounded-xl bg-page p-3",
				onSubmit: (event) => {
					event.preventDefault();
					addHomeLink({ data: {
						label,
						url
					} }).then(() => {
						setLabel("");
						setUrl("");
						onSaved();
					}).catch((caught) => setError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "Nieuwe link"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 grid gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Naam",
							value: label,
							onChange: (event) => setLabel(event.target.value),
							required: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Adres",
							value: url,
							onChange: (event) => setUrl(event.target.value),
							placeholder: "https://",
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "outline",
						className: "mt-2",
						children: "Toevoegen"
					})
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			onClose ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: "outline",
				onClick: onClose,
				children: "Sluiten"
			}) : null
		]
	});
}
function LinkRow({ link, onSaved, onError }) {
	const [label, setLabel] = (0, import_react.useState)(link.label);
	const [url, setUrl] = (0, import_react.useState)(link.url ?? "");
	const [showInMenu, setShowInMenu] = (0, import_react.useState)(link.showInMenu);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "rounded-xl border border-line p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Naam",
					value: label,
					onChange: (event) => setLabel(event.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Adres",
					value: url,
					onChange: (event) => setUrl(event.target.value),
					placeholder: "https://"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: showInMenu,
						onChange: (event) => setShowInMenu(event.target.checked)
					}), " Tonen in het menu en op de startpagina"]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-2 flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				size: "sm",
				onClick: () => {
					saveHomeLink({ data: {
						id: link.id,
						label,
						url,
						showInMenu
					} }).then(onSaved).catch((caught) => onError(errorText(caught)));
				},
				children: "Bewaren"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				size: "sm",
				variant: "ghost",
				onClick: () => {
					removeHomeLink({ data: link.id }).then(onSaved).catch((caught) => onError(errorText(caught)));
				},
				children: "Schrappen"
			})]
		})]
	});
}
function CalendarEditor({ weeks, onClose, onSaved }) {
	const [cells, setCells] = (0, import_react.useState)(weeks.map((cell) => ({ ...cell })));
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			saveWeekBoard({ data: { cells } }).then(onSaved).catch((caught) => {
				setError(errorText(caught));
				setBusy(false);
			});
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Elke dag heeft een datum en wat er die dag gebeurt. Eén regel per gebeurtenis."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex max-h-[50vh] flex-col gap-3 overflow-y-auto pr-1",
				children: cells.map((cell, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2 rounded-xl bg-page p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Dag",
						value: cell.dayLabel,
						onChange: (event) => setCells((current) => current.map((item, itemIndex) => itemIndex === index ? {
							...item,
							dayLabel: event.target.value
						} : item)),
						required: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-col gap-1 text-sm font-medium",
						children: ["Gebeurtenis", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: cell.body,
							onChange: (event) => setCells((current) => current.map((item, itemIndex) => itemIndex === index ? {
								...item,
								body: event.target.value
							} : item)),
							className: "min-h-16 rounded-xl border border-line px-3 py-2 font-normal"
						})]
					})]
				}, `${cell.weekIndex}-${cell.dayIndex}`))
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						children: "Bewaren"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => {
							setBusy(true);
							shiftWeekBoard().then(onSaved).catch((caught) => {
								setError(errorText(caught));
								setBusy(false);
							});
						},
						children: "Een week opschuiven"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						onClick: onClose,
						children: "Sluiten"
					})
				]
			})
		]
	});
}
async function shrinkCardImage(file) {
	const url = URL.createObjectURL(file);
	try {
		const image = await new Promise((resolve, reject) => {
			const element = new Image();
			element.onload = () => resolve(element);
			element.onerror = () => reject(/* @__PURE__ */ new Error("Die foto kan ik niet lezen."));
			element.src = url;
		});
		const scale = Math.min(1, 640 / Math.max(image.width, image.height));
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round(image.width * scale));
		canvas.height = Math.max(1, Math.round(image.height * scale));
		const context = canvas.getContext("2d");
		if (!context) throw new Error("Die foto kan ik niet lezen.");
		context.drawImage(image, 0, 0, canvas.width, canvas.height);
		const data = canvas.toDataURL("image/jpeg", .72);
		if (data.length > 12e4) throw new Error("Die foto is te groot. Kies een kleinere.");
		return data;
	} finally {
		URL.revokeObjectURL(url);
	}
}
function CardEditor({ notice, links, region, onClose, onSaved }) {
	const [title, setTitle] = (0, import_react.useState)(notice?.title ?? "");
	const [body, setBody] = (0, import_react.useState)(notice?.body ?? "");
	const [image, setImage] = (0, import_react.useState)(notice?.image ?? "");
	const [buttons, setButtons] = (0, import_react.useState)(() => {
		const current = (notice?.actions ?? []).filter((action) => action.kind === "link").map((action) => ({
			label: action.label,
			url: links.find((link) => link.placement === action.linkPlacement)?.url ?? ""
		}));
		return current.length ? current : [{
			label: "",
			url: ""
		}];
	});
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function keep(id) {
		const filled = buttons.filter((button) => button.label.trim() || button.url.trim());
		await saveHomeCard({ data: {
			id,
			title,
			body,
			image,
			buttons: filled
		} });
		onSaved();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			setBusy(true);
			(notice ? keep(notice.id) : addHomeCard({ data: {
				region,
				title
			} }).then((created) => keep(created.id))).catch((caught) => {
				setError(errorText(caught));
				setBusy(false);
			});
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: region === "left" ? "Deze kaart komt links, bij de mededelingen." : "Deze kaart komt rechts, bij de kalender."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Titel",
				value: title,
				onChange: (event) => setTitle(event.target.value),
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm font-medium",
				children: ["Tekst", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: body,
					onChange: (event) => setBody(event.target.value),
					className: "min-h-20 rounded-xl border border-line px-3 py-2 font-normal"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Adres van een afbeelding",
				value: image.startsWith("data:") ? "" : image,
				onChange: (event) => setImage(event.target.value),
				placeholder: "https://"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-1 text-sm font-medium",
				children: ["Of kies een foto", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "file",
					accept: "image/jpeg,image/png,image/webp",
					className: "text-sm font-normal",
					onChange: (event) => {
						const file = event.target.files?.[0];
						if (!file) return;
						shrinkCardImage(file).then(setImage).catch((caught) => setError(errorText(caught)));
					}
				})]
			}),
			/^https:\/\//i.test(image) || image.startsWith("data:image/jpeg") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: image,
				alt: "",
				className: "max-h-32 w-full rounded-xl object-cover"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "Knoppen"
					}),
					buttons.map((button, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 rounded-xl bg-page p-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Tekst op de knop",
							value: button.label,
							onChange: (event) => setButtons((current) => current.map((item, itemIndex) => itemIndex === index ? {
								...item,
								label: event.target.value
							} : item))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							label: "Adres",
							value: button.url,
							onChange: (event) => setButtons((current) => current.map((item, itemIndex) => itemIndex === index ? {
								...item,
								url: event.target.value
							} : item)),
							placeholder: "https://"
						})]
					}, index)),
					buttons.length < 4 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "self-start text-sm font-medium text-ihh-blue",
						onClick: () => setButtons((current) => [...current, {
							label: "",
							url: ""
						}]),
						children: "Nog een knop"
					}) : null
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						loading: busy,
						children: "Bewaren"
					}),
					notice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => {
							setBusy(true);
							removeHomeCard({ data: notice.id }).then(onSaved).catch((caught) => {
								setError(errorText(caught));
								setBusy(false);
							});
						},
						children: "Kaart schrappen"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						onClick: onClose,
						children: "Sluiten"
					})
				]
			})
		]
	});
}
//#endregion
export { EditButton as a, canEditHome as c, DutyEditor as i, CardEditor as n, FrameEditor as o, CellEditor as r, LinksEditor as s, CalendarEditor as t };

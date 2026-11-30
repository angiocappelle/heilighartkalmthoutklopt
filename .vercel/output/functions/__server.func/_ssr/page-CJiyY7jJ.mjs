import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as Input, t as Button } from "./input-Dol_2MCQ.mjs";
import { n as useCurrentUserState } from "./use-current-user-gcP8Fdx1.mjs";
import { t as OutlookSignIn } from "./outlook-sign-in-BFRHgPAf.mjs";
import { A as saveQuiz, C as reviewTask, D as saveCoursePost, E as saveCourseLink, F as submitQuiz, M as setCourseFileVisible, N as setCourseFileWindow, O as saveCourseTask, S as removeCourseFile, T as saveCourseFolder, d as getCourseRoom, h as getQuiz, i as PlatformShell, o as SignInGate, p as getMyCourses, u as downloadCourseBlob, w as saveCourseFile, y as handInTask } from "./shell-vz1LXvcd.mjs";
import { i as GoalsDesk, n as CoverageBoard, o as SheetDesk } from "./panel-BjWfN0oc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/page-CJiyY7jJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
async function readFile(file) {
	const bytes = new Uint8Array(await file.arrayBuffer());
	let binary = "";
	bytes.forEach((byte) => {
		binary += String.fromCharCode(byte);
	});
	return {
		fileName: file.name,
		fileMime: file.type || "application/octet-stream",
		fileBase64: btoa(binary)
	};
}
async function download(kind, id) {
	const file = await downloadCourseBlob({ data: {
		kind,
		id
	} });
	const bytes = Uint8Array.from(atob(file.content), (char) => char.charCodeAt(0));
	const url = URL.createObjectURL(new Blob([bytes], { type: file.mime || "application/octet-stream" }));
	const anchor = document.createElement("a");
	anchor.href = url;
	anchor.download = file.name;
	anchor.click();
	URL.revokeObjectURL(url);
}
function CourseListPage() {
	const { isPending } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CourseList, {})
	}) });
}
function CourseRoomPage({ courseId }) {
	const { isPending } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse bg-chip" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInGate, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Room, { courseId })
	}) });
}
function SignedOut() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto flex max-w-md flex-col gap-4 px-4 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-semibold tracking-tight",
				children: "Vakken"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Meld je aan om je vakken te openen."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OutlookSignIn, { callbackURL: "/vakken" })
		]
	});
}
function CourseList() {
	const [courses, setCourses] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getMyCourses().then(setCourses).catch((caught) => setError(errorText(caught)));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-3xl flex-col gap-4 px-3 py-5 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-medium text-ihh-blue",
					children: "E-learning"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold tracking-tight",
					children: "Vakken"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Een vak is niet per klas. Geef je techniek aan heel het eerste jaar, dan staat alles één keer klaar voor al die klassen."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/mijn-vakken",
						className: "inline-flex h-10 items-center rounded-xl border border-line bg-surface px-3 text-sm font-semibold hover:bg-ihh-blue-soft",
						children: "Klassen en collega's"
					})
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoalsDesk, {}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			!courses ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-2xl bg-chip" }) : courses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-line bg-surface p-6 text-sm text-muted",
				children: "Nog geen vakken. Een leerkracht hangt klassen aan een vak via Klassen en collega's."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-3 sm:grid-cols-2",
				children: courses.map((course) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/vak/$courseId",
					params: { courseId: course.id },
					className: "block rounded-2xl border border-line bg-surface p-4 shadow-card hover:bg-ihh-blue-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: course.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: course.groupLabel
						}),
						course.shared && course.groupLabel.includes("·") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs font-medium text-ihh-blue",
							children: "Gedeeld over deze klassen"
						}) : null
					]
				}) }, course.id))
			})
		]
	});
}
function Room({ courseId }) {
	const [room, setRoom] = (0, import_react.useState)(null);
	const [tab, setTab] = (0, import_react.useState)("nieuws");
	const [error, setError] = (0, import_react.useState)(null);
	function load() {
		return getCourseRoom({ data: courseId }).then(setRoom).catch((caught) => setError(errorText(caught)));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [courseId]);
	if (!room) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-3xl px-4 py-6",
		children: error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-danger",
			children: error
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-2xl bg-chip" })
	});
	const tabs = [
		{
			id: "nieuws",
			label: "Nieuws"
		},
		{
			id: "documenten",
			label: "Documenten"
		},
		{
			id: "links",
			label: "Links"
		},
		{
			id: "uploadzone",
			label: "Uploadzone"
		},
		{
			id: "oefeningen",
			label: "Oefeningen"
		},
		...room.canEdit ? [{
			id: "lesfiches",
			label: "Lesfiches"
		}, {
			id: "doelen",
			label: "Doelendekking"
		}] : [],
		{
			id: "deelnemers",
			label: "Deelnemers"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 py-4 min-[90rem]:grid min-[90rem]:grid-cols-[240px_minmax(0,1fr)] min-[90rem]:px-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "min-[90rem]:sticky min-[90rem]:top-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/vakken",
					className: "text-sm font-medium text-ihh-blue",
					children: "Alle vakken"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 text-xl font-semibold tracking-tight",
					children: room.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: room.shared ? `Dit jaar: ${room.coverage}` : room.coverage
				}),
				room.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/leerplandoelen",
					className: "mt-2 inline-flex h-10 items-center text-sm font-semibold text-ihh-blue",
					children: "Leerplandoelen van dit vak"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex gap-1 overflow-x-auto pb-1 min-[90rem]:flex-col",
					role: "tablist",
					"aria-label": "Onderdelen van dit vak",
					children: tabs.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "tab",
						"aria-selected": tab === item.id,
						onClick: () => setTab(item.id),
						className: `h-10 shrink-0 rounded-xl px-3 text-sm font-medium min-[90rem]:text-left ${tab === item.id ? "bg-ihh-blue text-on-primary" : "bg-surface text-ink"}`,
						children: item.label
					}, item.id))
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-4",
			children: [
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-danger",
					children: error
				}) : null,
				tab === "nieuws" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(News, {
					room,
					onChanged: load
				}) : null,
				tab === "documenten" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Documents, {
					room,
					onChanged: load
				}) : null,
				tab === "links" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Links, {
					room,
					onChanged: load
				}) : null,
				tab === "uploadzone" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tasks, {
					room,
					onChanged: load
				}) : null,
				tab === "oefeningen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quizzes, {
					room,
					onChanged: load
				}) : null,
				tab === "lesfiches" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDesk, { subject: room.title.split("·")[0]?.trim() || room.title }) : null,
				tab === "doelen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverageBoard, {
					subject: room.title.split("·")[0]?.trim() || room.title,
					classes: room.shared ? room.coverage.split("·").map((part) => part.trim()).filter(Boolean) : [room.title.split("·").slice(1).join("·").trim()].filter(Boolean)
				}) : null,
				tab === "deelnemers" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(People, { room }) : null
			]
		})]
	});
}
function ShareNote({ room, share, onShare }) {
	if (!room.canEdit) return null;
	if (room.shared || room.multi) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex items-start gap-2 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "checkbox",
			className: "mt-1",
			checked: share,
			onChange: (event) => onShare(event.target.checked)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			"Voor al mijn klassen in dit jaar",
			room.coverage ? ` (${room.coverage})` : "",
			". Een ander jaar is een apart vak."
		] })]
	});
	return null;
}
function News({ room, onChanged }) {
	const [title, setTitle] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [share, setShare] = (0, import_react.useState)(room.shared || room.multi);
	const [error, setError] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-3",
		children: [room.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4",
			onSubmit: (event) => {
				event.preventDefault();
				saveCoursePost({ data: {
					courseId: room.id,
					title,
					body,
					share: room.shared || share
				} }).then(() => {
					setTitle("");
					setBody("");
					return onChanged();
				}).catch((caught) => setError(errorText(caught)));
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Nieuw bericht",
					value: title,
					onChange: (event) => setTitle(event.target.value),
					required: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: body,
					onChange: (event) => setBody(event.target.value),
					placeholder: "Korte aankondiging voor de leerlingen",
					className: "min-h-20 rounded-xl border border-line px-3 py-2 text-sm"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareNote, {
					room,
					share,
					onShare: setShare
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-danger",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					children: "Plaatsen"
				})
			]
		}) : null, room.posts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "Nog geen vaknieuws."
		}) : room.posts.map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "rounded-2xl border border-line bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: post.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 whitespace-pre-wrap text-sm",
					children: post.body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-muted",
					children: post.at
				})
			]
		}, post.id))]
	});
}
function Documents({ room, onChanged }) {
	const [open, setOpen] = (0, import_react.useState)(room.folders[0]?.id ?? null);
	const [name, setName] = (0, import_react.useState)("");
	const [visibleFrom, setVisibleFrom] = (0, import_react.useState)("");
	const [share, setShare] = (0, import_react.useState)(room.shared || room.multi);
	const [error, setError] = (0, import_react.useState)(null);
	const [sure, setSure] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!open && room.folders[0]) setOpen(room.folders[0].id);
	}, [open, room.folders]);
	const folder = room.folders.find((item) => item.id === open) ?? null;
	const files = folder ? room.files.filter((file) => file.folderId === folder.id) : room.files;
	function fail(caught) {
		setError(errorText(caught));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-3",
		children: [
			room.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4",
				onSubmit: (event) => {
					event.preventDefault();
					const form = event.currentTarget;
					const picked = form.elements.namedItem("file").files?.[0];
					if (!picked) return;
					readFile(picked).then((file) => saveCourseFile({ data: {
						courseId: room.id,
						folderId: folder?.id,
						share: room.shared || share,
						name: file.fileName,
						mime: file.fileMime,
						content: file.fileBase64
					} })).then(() => {
						form.reset();
						return onChanged();
					}).catch(fail);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Document uploaden"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Een nieuw bestand is meteen zichtbaar. Zet het vinkje uit, of kies een periode. Buiten die periode zien leerlingen het niet."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "file",
						type: "file",
						className: "text-sm",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareNote, {
						room,
						share,
						onShare: setShare
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-danger",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						children: "Uploaden"
					})
				]
			}) : null,
			room.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-wrap items-end gap-2 rounded-2xl border border-line bg-surface p-4",
				onSubmit: (event) => {
					event.preventDefault();
					saveCourseFolder({ data: {
						courseId: room.id,
						parentId: open ?? "",
						name,
						visibleFrom,
						share: room.shared || share
					} }).then(() => {
						setName("");
						return onChanged();
					}).catch(fail);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: open ? "Nieuwe submap" : "Nieuwe map",
						value: name,
						onChange: (event) => setName(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Map zichtbaar vanaf",
						type: "date",
						value: visibleFrom,
						onChange: (event) => setVisibleFrom(event.target.value),
						hint: "Leeg = meteen. Dit geldt voor de hele map."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "outline",
						children: "Map maken"
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1 overflow-x-auto",
				children: room.folders.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setOpen(item.id),
					className: `h-10 shrink-0 rounded-xl border px-3 text-sm ${open === item.id ? "border-ihh-blue bg-ihh-blue-soft font-semibold" : "border-line bg-surface"}`,
					children: [item.name, item.hidden ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ml-2 text-xs text-ihh-orange-ink",
						children: ["tot ", item.visibleFrom]
					}) : null]
				}, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: folder ? folder.name : "Documenten"
				}), files.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: "Nog geen documenten in deze map."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2",
					children: files.map((file) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: `border-t border-line py-3 ${file.shown ? "" : "text-muted"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-left font-medium text-ihh-blue",
									onClick: () => download("file", file.id).catch(fail),
									children: file.name
								}), room.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 text-sm text-ink",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										className: "size-4 accent-ihh-blue",
										checked: file.visible,
										"aria-label": file.visible ? `${file.name} verbergen` : `${file.name} zichtbaar maken`,
										onChange: () => {
											setCourseFileVisible({ data: {
												id: file.id,
												visible: !file.visible
											} }).then(() => onChanged()).catch(fail);
										}
									}), "Zichtbaar"]
								}) : null]
							}),
							room.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										label: "Van",
										type: "date",
										value: file.visibleFrom,
										onChange: (event) => {
											setCourseFileWindow({ data: {
												id: file.id,
												visibleFrom: event.target.value,
												visibleUntil: file.visibleUntil
											} }).then(() => onChanged()).catch(fail);
										}
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										label: "Tot",
										type: "date",
										value: file.visibleUntil,
										onChange: (event) => {
											setCourseFileWindow({ data: {
												id: file.id,
												visibleFrom: file.visibleFrom,
												visibleUntil: event.target.value
											} }).then(() => onChanged()).catch(fail);
										}
									}),
									sure === file.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										onClick: () => removeCourseFile({ data: file.id }).then(() => onChanged()).catch(fail),
										children: "Zeker, weg"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "h-11 text-left text-sm font-medium text-danger",
										onClick: () => setSure(file.id),
										children: "Verwijderen"
									})
								]
							}) : null,
							room.canEdit && !file.shown ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs",
								children: "Leerlingen zien dit nu niet."
							}) : null
						]
					}, file.id))
				})]
			})
		]
	});
}
function Links({ room, onChanged }) {
	const [title, setTitle] = (0, import_react.useState)("");
	const [url, setUrl] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [share, setShare] = (0, import_react.useState)(room.shared || room.multi);
	const [error, setError] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-3",
		children: [room.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4",
			onSubmit: (event) => {
				event.preventDefault();
				saveCourseLink({ data: {
					courseId: room.id,
					title,
					url,
					note,
					share: room.shared || share
				} }).then(() => {
					setTitle("");
					setUrl("");
					setNote("");
					return onChanged();
				}).catch((caught) => setError(errorText(caught)));
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Link voor de les"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Naam",
					value: title,
					onChange: (event) => setTitle(event.target.value),
					placeholder: "Bijvoorbeeld: oefensite elektriciteit",
					required: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Adres",
					value: url,
					onChange: (event) => setUrl(event.target.value),
					placeholder: "https://",
					required: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					label: "Korte uitleg",
					value: note,
					onChange: (event) => setNote(event.target.value),
					placeholder: "Wanneer gebruiken de leerlingen deze link?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareNote, {
					room,
					share,
					onShare: setShare
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-danger",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					children: "Link toevoegen"
				})
			]
		}) : null, room.links.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "Nog geen links."
		}) : room.links.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
			href: link.url,
			target: "_blank",
			rel: "noreferrer",
			className: "rounded-2xl border border-line bg-surface p-4 hover:bg-ihh-blue-soft",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold text-ihh-blue",
					children: link.title
				}),
				link.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm",
					children: link.note
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 truncate text-xs text-muted",
					children: link.url
				})
			]
		}, link.id))]
	});
}
function Tasks({ room, onChanged }) {
	const [title, setTitle] = (0, import_react.useState)("");
	const [instructions, setInstructions] = (0, import_react.useState)("");
	const [dueAt, setDueAt] = (0, import_react.useState)("");
	const [groupWork, setGroupWork] = (0, import_react.useState)(false);
	const [maxScore, setMaxScore] = (0, import_react.useState)("20");
	const [share, setShare] = (0, import_react.useState)(room.shared || room.multi);
	const [error, setError] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Uploadzone"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Leerlingen leveren hier hun taak in. Jij geeft daarna feedback, een cijfer of een verbeterd bestand terug."
			})] }),
			room.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4",
				onSubmit: (event) => {
					event.preventDefault();
					const form = event.currentTarget;
					const picked = form.elements.namedItem("file").files?.[0];
					(picked ? readFile(picked) : Promise.resolve(null)).then((file) => saveCourseTask({ data: {
						courseId: room.id,
						title,
						instructions,
						dueAt,
						groupWork,
						maxScore: Number(maxScore),
						share: room.shared || share,
						...file
					} })).then(() => {
						setTitle("");
						setInstructions("");
						form.reset();
						return onChanged();
					}).catch((caught) => setError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: "Nieuwe taak"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Titel",
						value: title,
						onChange: (event) => setTitle(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: instructions,
						onChange: (event) => setInstructions(event.target.value),
						placeholder: "Wat moeten de leerlingen indienen?",
						className: "min-h-16 rounded-xl border border-line px-3 py-2 text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Deadline",
						type: "datetime-local",
						value: dueAt,
						onChange: (event) => setDueAt(event.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Maximum",
						type: "number",
						value: maxScore,
						onChange: (event) => setMaxScore(event.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: groupWork,
							onChange: (event) => setGroupWork(event.target.checked)
						}), " Groepsopdracht, één inzending per klas"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareNote, {
						room,
						share,
						onShare: setShare
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "file",
						type: "file",
						className: "text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						children: "Taak klaarzetten"
					})
				]
			}) : null,
			room.tasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TaskCard, {
				task,
				canHandIn: room.canHandIn,
				canEdit: room.canEdit,
				onChanged
			}, task.id)),
			room.tasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Nog geen taken in de uploadzone."
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null
		]
	});
}
function TaskCard({ task, canHandIn, canEdit, onChanged }) {
	const [error, setError] = (0, import_react.useState)(null);
	const closed = task.mine && task.groupWork && !canEdit;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-2xl border border-line bg-surface p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-baseline justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: task.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted",
					children: [
						"tot ",
						task.dueAt.replace("T", " "),
						" · /",
						task.maxScore,
						task.groupWork ? " · groep" : ""
					]
				})]
			}),
			task.instructions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 whitespace-pre-wrap text-sm",
				children: task.instructions
			}) : null,
			task.hasFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-2 text-sm font-medium text-ihh-blue",
				onClick: () => download("task", task.id),
				children: "Bijlage"
			}) : null,
			task.mine ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: `mt-2 text-sm ${task.mine.late ? "text-danger" : "text-ok"}`,
				children: [
					task.mine.late ? "Te laat ingediend" : "Op tijd ingediend",
					" · ",
					task.mine.at.replace("T", " "),
					" · ",
					task.mine.fileName,
					task.mine.score !== null ? ` · ${task.mine.score}/${task.maxScore}` : ""
				]
			}) : null,
			task.mine?.feedback ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm",
				children: ["Feedback: ", task.mine.feedback]
			}) : null,
			task.mine?.hasReturn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-sm font-medium text-ihh-blue",
				onClick: () => download("return", task.mine?.id ?? ""),
				children: "Verbeterd bestand"
			}) : null,
			canHandIn && !closed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 rounded-2xl border border-dashed border-ihh-blue bg-ihh-blue-soft p-4",
				onSubmit: (event) => {
					event.preventDefault();
					const picked = event.currentTarget.elements.namedItem("file").files?.[0];
					if (!picked) return;
					readFile(picked).then((file) => handInTask({ data: {
						taskId: task.id,
						...file
					} })).then(onChanged).catch((caught) => setError(errorText(caught)));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: "Jouw bestand indienen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-muted",
						children: "Na de deadline komt er automatisch te laat op te staan."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "file",
						type: "file",
						className: "mt-2 text-sm",
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "outline",
						className: "mt-2",
						children: "Indienen"
					})
				]
			}) : null,
			canEdit && task.inbox.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-col gap-2",
				children: [...new Set(task.inbox.map((item) => item.className))].map((className) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium uppercase tracking-wide text-muted",
					children: className
				}), task.inbox.filter((item) => item.className === className).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Review, {
					item,
					maxScore: task.maxScore,
					onChanged
				}, item.id))] }, className))
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				children: error
			}) : null
		]
	});
}
function Review({ item, maxScore, onChanged }) {
	const [feedback, setFeedback] = (0, import_react.useState)(item.feedback);
	const [score, setScore] = (0, import_react.useState)(item.score === null ? "" : String(item.score));
	const [error, setError] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-2 rounded-xl bg-page p-3",
		onSubmit: (event) => {
			event.preventDefault();
			const picked = event.currentTarget.elements.namedItem("file").files?.[0];
			(picked ? readFile(picked) : Promise.resolve(null)).then((file) => reviewTask({ data: {
				submissionId: item.id,
				feedback,
				score: score === "" ? null : Number(score),
				...file
			} })).then(onChanged).catch((caught) => setError(errorText(caught)));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm font-medium",
				children: [
					item.name,
					" · ",
					item.late ? "te laat" : "op tijd",
					" · ",
					item.at.replace("T", " ")
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-sm text-ihh-blue",
				onClick: () => download("handin", item.id),
				children: item.fileName
			}),
			item.feedback ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-muted",
				children: [
					"Huidige feedback: ",
					item.feedback,
					item.score !== null ? ` · ${item.score}/${maxScore}` : ""
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Feedback",
				value: feedback,
				onChange: (event) => setFeedback(event.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Cijfer",
				type: "number",
				value: score,
				onChange: (event) => setScore(event.target.value),
				hint: "Komt in het puntenboek"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "file",
				type: "file",
				className: "mt-2 text-sm"
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				variant: "secondary",
				className: "mt-2",
				children: "Teruggeven"
			})
		]
	});
}
function Quizzes({ room, onChanged }) {
	const [open, setOpen] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-3",
		children: [
			room.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuizForm, {
				courseId: room.id,
				onChanged
			}) : null,
			room.quizzes.map((quiz) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-2xl border border-line bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-baseline justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: quiz.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted",
							children: [
								quiz.mode === "exam" ? "Toets, één keer" : "Oefenen, zo vaak je wil",
								quiz.minutes ? ` · ${quiz.minutes} min` : "",
								" · ",
								quiz.questions,
								" vragen"
							]
						})]
					}),
					quiz.attempt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-ihh-blue",
						children: [
							"Laatste score ",
							quiz.attempt.score,
							"/",
							quiz.attempt.max
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-2 text-sm font-semibold text-ihh-blue",
						onClick: () => setOpen(open === quiz.id ? null : quiz.id),
						children: open === quiz.id ? "Sluiten" : "Openen"
					}),
					open === quiz.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuizRun, {
						quizId: quiz.id,
						onDone: onChanged
					}) : null
				]
			}, quiz.id)),
			room.quizzes.length === 0 && !room.canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Nog geen oefeningen."
			}) : null
		]
	});
}
function QuizForm({ courseId, onChanged }) {
	const [title, setTitle] = (0, import_react.useState)("");
	const [mode, setMode] = (0, import_react.useState)("practice");
	const [minutes, setMinutes] = (0, import_react.useState)("");
	const [questions, setQuestions] = (0, import_react.useState)([{
		id: "q1",
		kind: "choice",
		prompt: "",
		choices: ["", ""],
		correct: 0
	}]);
	const [error, setError] = (0, import_react.useState)(null);
	function patch(index, next) {
		setQuestions((current) => current.map((item, itemIndex) => itemIndex === index ? next : item));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4",
		onSubmit: (event) => {
			event.preventDefault();
			saveQuiz({ data: {
				courseId,
				title,
				mode,
				minutes: minutes ? Number(minutes) : null,
				questions,
				share: true
			} }).then(() => {
				setTitle("");
				setQuestions([{
					id: "q1",
					kind: "choice",
					prompt: "",
					choices: ["", ""],
					correct: 0
				}]);
				return onChanged();
			}).catch((caught) => setError(errorText(caught)));
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Nieuwe oefening"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Titel",
				value: title,
				onChange: (event) => setTitle(event.target.value),
				required: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `h-9 rounded-full px-3 text-sm ${mode === "practice" ? "bg-ihh-blue text-on-primary" : "border border-line"}`,
					onClick: () => setMode("practice"),
					children: "Oefenen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `h-9 rounded-full px-3 text-sm ${mode === "exam" ? "bg-ihh-orange text-white" : "border border-line"}`,
					onClick: () => setMode("exam"),
					children: "Toets"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				label: "Tijdslimiet in minuten",
				type: "number",
				value: minutes,
				onChange: (event) => setMinutes(event.target.value),
				hint: "Leeg = geen limiet. De timer loopt op het toestel van de leerling."
			}),
			questions.map((question, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "rounded-xl bg-page p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: question.kind,
						onChange: (event) => {
							const kind = event.target.value;
							if (kind === "choice") patch(index, {
								id: question.id,
								kind,
								prompt: question.prompt,
								choices: ["", ""],
								correct: 0
							});
							if (kind === "gap") patch(index, {
								id: question.id,
								kind,
								prompt: question.prompt,
								answer: ""
							});
							if (kind === "match") patch(index, {
								id: question.id,
								kind,
								prompt: question.prompt,
								pairs: [{
									left: "",
									right: ""
								}, {
									left: "",
									right: ""
								}]
							});
							if (kind === "open") patch(index, {
								id: question.id,
								kind,
								prompt: question.prompt
							});
						},
						className: "mb-2 h-9 rounded-lg border border-line px-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "choice",
								children: "Meerkeuze"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "gap",
								children: "Invullen"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "match",
								children: "Koppelen"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "open",
								children: "Open vraag"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: `Vraag ${index + 1}`,
						value: question.prompt,
						onChange: (event) => patch(index, {
							...question,
							prompt: event.target.value
						})
					}),
					question.kind === "choice" ? question.choices.map((choice, choiceIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-1 flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "radio",
							name: `correct-${question.id}`,
							checked: question.correct === choiceIndex,
							onChange: () => patch(index, {
								...question,
								correct: choiceIndex
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: choice,
							onChange: (event) => patch(index, {
								...question,
								choices: question.choices.map((item, itemIndex) => itemIndex === choiceIndex ? event.target.value : item)
							}),
							className: "h-9 flex-1 rounded-lg border border-line px-2",
							placeholder: `Keuze ${choiceIndex + 1}`
						})]
					}, choiceIndex)) : null,
					question.kind === "gap" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						label: "Juist antwoord",
						value: question.answer,
						onChange: (event) => patch(index, {
							...question,
							answer: event.target.value
						})
					}) : null,
					question.kind === "match" ? question.pairs.map((pair, pairIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-1 grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: pair.left,
							onChange: (event) => patch(index, {
								...question,
								pairs: question.pairs.map((item, itemIndex) => itemIndex === pairIndex ? {
									...item,
									left: event.target.value
								} : item)
							}),
							className: "h-9 rounded-lg border border-line px-2 text-sm",
							placeholder: "Links"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: pair.right,
							onChange: (event) => patch(index, {
								...question,
								pairs: question.pairs.map((item, itemIndex) => itemIndex === pairIndex ? {
									...item,
									right: event.target.value
								} : item)
							}),
							className: "h-9 rounded-lg border border-line px-2 text-sm",
							placeholder: "Rechts"
						})]
					}, pairIndex)) : null
				]
			}, question.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-sm font-medium text-ihh-blue",
				onClick: () => setQuestions((current) => [...current, {
					id: `q${current.length + 1}`,
					kind: "open",
					prompt: ""
				}]),
				children: "Vraag toevoegen"
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				children: "Oefening bewaren"
			})
		]
	});
}
function QuizRun({ quizId, onDone }) {
	const [paper, setPaper] = (0, import_react.useState)(null);
	const [answers, setAnswers] = (0, import_react.useState)({});
	const [left, setLeft] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [result, setResult] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getQuiz({ data: quizId }).then((next) => {
			setPaper(next);
			if (next.minutes) setLeft(next.minutes * 60);
		}).catch((caught) => setError(errorText(caught)));
	}, [quizId]);
	(0, import_react.useEffect)(() => {
		if (left === null || paper?.locked || paper?.canEdit) return;
		if (left <= 0) return;
		const timer = window.setTimeout(() => setLeft((value) => value === null ? null : value - 1), 1e3);
		return () => window.clearTimeout(timer);
	}, [
		left,
		paper?.locked,
		paper?.canEdit
	]);
	if (!paper) return error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-2 text-sm text-danger",
		children: error
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-2 text-sm text-muted",
		children: "Laden…"
	});
	if (paper.canEdit) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "mt-2 text-sm text-muted",
		children: [paper.questions.length, " vragen. Leerlingen zien de antwoorden pas na het indienen."]
	});
	function send() {
		submitQuiz({ data: {
			quizId,
			answers
		} }).then((scored) => {
			setResult(`${scored.score} op ${scored.max}. Gesloten vragen zijn automatisch nagekeken.`);
			return onDone();
		}).catch((caught) => setError(errorText(caught)));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "mt-3 flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			send();
		},
		children: [
			paper.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ihh-orange-ink",
				children: "Je hebt deze toets al gemaakt."
			}) : null,
			left !== null && !paper.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-ihh-orange-ink",
				children: [
					"Nog ",
					Math.floor(left / 60),
					":",
					String(left % 60).padStart(2, "0")
				]
			}) : null,
			paper.questions.map((question, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "rounded-xl bg-page p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
						className: "text-sm font-medium",
						children: [
							index + 1,
							". ",
							question.prompt
						]
					}),
					question.kind === "choice" ? question.choices.map((choice, choiceIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-1 flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "radio",
							name: question.id,
							disabled: paper.locked,
							checked: answers[question.id] === String(choiceIndex),
							onChange: () => setAnswers((current) => ({
								...current,
								[question.id]: String(choiceIndex)
							}))
						}), choice]
					}, choice)) : null,
					question.kind === "gap" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						disabled: paper.locked,
						value: answers[question.id] ?? "",
						onChange: (event) => setAnswers((current) => ({
							...current,
							[question.id]: event.target.value
						})),
						className: "mt-2 h-9 w-full rounded-lg border border-line px-2 text-sm"
					}) : null,
					question.kind === "match" ? question.pairs.map((pair, pairIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-1 grid grid-cols-2 gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: pair.left }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							disabled: paper.locked,
							value: (answers[question.id] ?? "").split("|")[pairIndex] ?? "",
							onChange: (event) => {
								const parts = (answers[question.id] ?? "").split("|");
								parts[pairIndex] = event.target.value;
								setAnswers((current) => ({
									...current,
									[question.id]: parts.join("|")
								}));
							},
							className: "h-9 rounded-lg border border-line px-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Kies"
							}), question.pairs.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: option.right,
								children: option.right
							}, option.right))]
						})]
					}, pair.left)) : null,
					question.kind === "open" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						disabled: paper.locked,
						value: answers[question.id] ?? "",
						onChange: (event) => setAnswers((current) => ({
							...current,
							[question.id]: event.target.value
						})),
						className: "mt-2 min-h-16 w-full rounded-lg border border-line px-2 py-1 text-sm",
						placeholder: "Open vraag, niet automatisch nagekeken"
					}) : null
				]
			}, question.id)),
			result ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-ihh-blue",
				children: result
			}) : null,
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-danger",
				children: error
			}) : null,
			paper.locked ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				children: "Indienen"
			}),
			left === 0 && !paper.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-sm text-ihh-orange",
				onClick: send,
				children: "Tijd om, antwoorden worden verstuurd."
			}) : null
		]
	});
}
function People({ room }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "flex flex-col gap-2",
		children: room.people.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "flex items-center justify-between rounded-xl border border-line bg-surface px-3 py-2 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-medium",
				children: person.name
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-muted",
				children: person.kind === "teacher" ? "Leerkracht" : person.detail
			})]
		}, `${person.kind}-${person.detail}-${person.name}`))
	});
}
//#endregion
export { CourseRoomPage as n, CourseListPage as t };

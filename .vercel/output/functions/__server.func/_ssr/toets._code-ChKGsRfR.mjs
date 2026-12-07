import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { H as Link2, h as ShieldAlert, z as LogIn } from "../_libs/lucide-react.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as signOut } from "./client-DF0Z2VKi.mjs";
import { t as HeadingMark } from "./outlook-sign-in-2-LPa9xN.mjs";
import { F as useCurrentUserState } from "./shell-B3fjkfdL.mjs";
import { a as examStorageKey, m as presetAllows, t as applyPreset } from "./policy-CT8-nJNn.mjs";
import { n as emptyBody, o as pickWorkspace, r as isBlank, s as sanitizeBody, t as clampView } from "./model-weZmr66v.mjs";
import { a as StatsPanel, c as fnKeys, d as tabLabel, f as tabOff, i as ModeButton, l as formatNumber, n as GraphPanel, o as TablePanel, p as tabOn, r as Key, s as evaluate, u as numKeys } from "./page-BVYmIrRT.mjs";
import { c as getExamHome, f as pulseExam, l as joinExam, o as finishExam, p as saveExamWork, r as Route, u as loadExamWork } from "./router-D6JIHT3i.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/toets._code-ChKGsRfR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function readLocal(userId, sessionId) {
	try {
		const raw = localStorage.getItem(examStorageKey(userId, sessionId));
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (parsed.userId !== userId || parsed.sessionId !== sessionId) return null;
		const body = sanitizeBody(parsed.body);
		if ("error" in body) return null;
		return {
			userId,
			revision: Number(parsed.revision) || 0,
			updatedAt: Number(parsed.updatedAt) || 0,
			body
		};
	} catch {
		return null;
	}
}
function writeLocal(userId, sessionId, workspace, preset) {
	try {
		const body = applyPreset(workspace.body, preset);
		localStorage.setItem(examStorageKey(userId, sessionId), JSON.stringify({
			...workspace,
			body,
			userId,
			sessionId
		}));
	} catch {}
}
function ExamScreen({ code }) {
	const { user, isPending } = useCurrentUserState();
	const [phase, setPhase] = (0, import_react.useState)("load");
	const [notice, setNotice] = (0, import_react.useState)("");
	const [sessionId, setSessionId] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [preset, setPreset] = (0, import_react.useState)("wetenschappelijk");
	const [plannedEnd, setPlannedEnd] = (0, import_react.useState)("");
	const [done, setDone] = (0, import_react.useState)(false);
	const [confirmDone, setConfirmDone] = (0, import_react.useState)(false);
	const [online, setOnline] = (0, import_react.useState)(true);
	const [body, setBody] = (0, import_react.useState)(emptyBody);
	const [revision, setRevision] = (0, import_react.useState)(0);
	const [status, setStatus] = (0, import_react.useState)("Toetswerk bewaren…");
	const [ready, setReady] = (0, import_react.useState)(false);
	const [result, setResult] = (0, import_react.useState)(null);
	const [ans, setAns] = (0, import_react.useState)(null);
	const [decimal, setDecimal] = (0, import_react.useState)(false);
	const [traceX, setTraceX] = (0, import_react.useState)(null);
	const [wide, setWide] = (0, import_react.useState)(false);
	const inputRef = (0, import_react.useRef)(null);
	const revisionRef = (0, import_react.useRef)(0);
	const userRef = (0, import_react.useRef)("");
	const sessionRef = (0, import_react.useRef)("");
	const presetRef = (0, import_react.useRef)("wetenschappelijk");
	const pushRef = (0, import_react.useRef)(false);
	const seenRef = (0, import_react.useRef)(false);
	revisionRef.current = revision;
	userRef.current = user?.id ?? "";
	sessionRef.current = sessionId;
	presetRef.current = preset;
	const limits = presetAllows(preset);
	(0, import_react.useEffect)(() => {
		const query = window.matchMedia("(min-width: 1024px)");
		const sync = () => setWide(query.matches);
		sync();
		query.addEventListener("change", sync);
		return () => query.removeEventListener("change", sync);
	}, []);
	(0, import_react.useEffect)(() => {
		if (isPending) return;
		if (!user) {
			setPhase("need-login");
			return;
		}
		let cancel = false;
		joinExam({ data: code }).then((gate) => {
			if (cancel || !gate.locked) return;
			setSessionId(gate.sessionId);
			setTitle(gate.title);
			setPreset(gate.preset);
			setPlannedEnd(gate.plannedEnd);
			setDone(gate.done);
			setPhase("ready");
			sessionStorage.setItem("klopt-exam-hold", gate.code);
		}).catch(async (caught) => {
			if (cancel) return;
			const message = caught instanceof Error ? caught.message : "";
			if (message.includes("code hoort niet")) {
				try {
					const home = await getExamHome();
					if (!cancel && home.canTeach) {
						setPhase("teacher");
						return;
					}
				} catch {}
				if (!cancel) {
					setNotice(message);
					setPhase("denied");
				}
				return;
			}
			if (!cancel) {
				setNotice("Geen verbinding. Vernieuw de pagina als het netwerk terug is. De toets blijft gelden tot je leerkracht ze beëindigt.");
				setPhase("denied");
			}
		});
		return () => {
			cancel = true;
		};
	}, [
		code,
		isPending,
		user
	]);
	(0, import_react.useEffect)(() => {
		if (phase !== "ready" || !user || !sessionId) return;
		let cancel = false;
		const local = readLocal(user.id, sessionId);
		loadExamWork({ data: sessionId }).then((server) => {
			if (cancel) return;
			if (server.ended) {
				leave();
				return;
			}
			const picked = pickWorkspace({
				userId: user.id,
				server: server.body ? {
					revision: server.revision,
					updatedAt: server.updatedAt,
					body: server.body
				} : null,
				local
			});
			const next = applyPreset(picked.workspace.body, presetRef.current);
			setBody(next);
			setRevision(picked.workspace.revision);
			setAns(next.history[0]?.answer ?? null);
			pushRef.current = picked.source === "local";
			seenRef.current = false;
			setReady(true);
			setOnline(true);
			setStatus("Opgeslagen in deze toets");
		}).catch(() => {
			if (cancel) return;
			if (local && !isBlank(local.body)) {
				const next = applyPreset(local.body, presetRef.current);
				setBody(next);
				setRevision(local.revision);
				setAns(next.history[0]?.answer ?? null);
			}
			setReady(true);
			setOnline(false);
			setStatus("Geen verbinding. Je rekenwerk van deze toets blijft op dit toestel.");
		});
		return () => {
			cancel = true;
		};
	}, [
		phase,
		sessionId,
		user
	]);
	(0, import_react.useEffect)(() => {
		if (!ready || !sessionRef.current) return;
		const snapshot = applyPreset(body, presetRef.current);
		writeLocal(userRef.current, sessionRef.current, {
			revision: revisionRef.current,
			updatedAt: Date.now(),
			body: snapshot
		}, presetRef.current);
		if (pushRef.current) {
			pushRef.current = false;
			seenRef.current = true;
			persist(snapshot);
			return;
		}
		if (!seenRef.current) {
			seenRef.current = true;
			return;
		}
		const handle = window.setTimeout(() => void persist(snapshot), 2e3);
		return () => window.clearTimeout(handle);
	}, [body, ready]);
	(0, import_react.useEffect)(() => {
		if (phase !== "ready" || !sessionId) return;
		const tick = () => {
			pulseExam({ data: sessionId }).then((pulse) => {
				if (!pulse.active) {
					leave();
					return;
				}
				setOnline(true);
				if ("done" in pulse && pulse.done) setDone(true);
			}).catch(() => setOnline(false));
		};
		const id = window.setInterval(tick, 8e3);
		return () => window.clearInterval(id);
	}, [phase, sessionId]);
	function leave() {
		if (userRef.current && sessionRef.current) localStorage.removeItem(examStorageKey(userRef.current, sessionRef.current));
		sessionStorage.removeItem("klopt-exam-hold");
		window.location.replace("/");
	}
	async function persist(snapshot) {
		setStatus("Opslaan…");
		try {
			const saved = await saveExamWork({ data: {
				sessionId: sessionRef.current,
				revision: revisionRef.current,
				body: snapshot
			} });
			if (saved.ended) {
				leave();
				return;
			}
			if (saved.conflict && saved.body) {
				revisionRef.current = saved.revision;
				setRevision(saved.revision);
				setBody(saved.body);
				setAns(saved.body.history[0]?.answer ?? null);
				setStatus("Nieuwere versie van deze toets geladen");
				return;
			}
			if (saved.ok && !saved.throttled) {
				revisionRef.current = saved.revision;
				setRevision(saved.revision);
				writeLocal(userRef.current, sessionRef.current, {
					revision: saved.revision,
					updatedAt: saved.updatedAt,
					body: snapshot
				}, presetRef.current);
			}
			setOnline(true);
			setStatus("Opgeslagen in deze toets");
		} catch {
			setOnline(false);
			setStatus("Geen verbinding. Je kan verder rekenen. Andere onderdelen blijven dicht.");
		}
	}
	function patch(next) {
		setBody((current) => applyPreset({
			...current,
			...next
		}, presetRef.current));
	}
	function insert(chunk) {
		const field = inputRef.current;
		const start = field?.selectionStart ?? body.expression.length;
		const end = field?.selectionEnd ?? start;
		patch({ expression: body.expression.slice(0, start) + chunk + body.expression.slice(end) });
		const cursor = start + chunk.length;
		window.requestAnimationFrame(() => {
			field?.focus();
			field?.setSelectionRange(cursor, cursor);
		});
	}
	function backspace() {
		const field = inputRef.current;
		const start = field?.selectionStart ?? body.expression.length;
		const end = field?.selectionEnd ?? start;
		if (start !== end) {
			patch({ expression: body.expression.slice(0, start) + body.expression.slice(end) });
			window.requestAnimationFrame(() => field?.setSelectionRange(start, start));
			return;
		}
		if (start === 0) return;
		patch({ expression: body.expression.slice(0, start - 1) + body.expression.slice(end) });
		window.requestAnimationFrame(() => field?.setSelectionRange(start - 1, start - 1));
	}
	function calculate() {
		const next = evaluate(body.expression, {
			angle: body.angle,
			ans
		});
		setResult(next);
		setDecimal(false);
		if (!next.ok) return;
		const answer = {
			value: next.value,
			exact: next.exact
		};
		setAns(answer);
		patch({ history: [{
			expression: body.expression,
			display: next.display,
			approximate: next.approximate,
			answer
		}, ...body.history].slice(0, 40) });
	}
	if (phase === "load" || isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-screen place-items-center bg-page px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "Toets openen…"
		})
	});
	if (phase === "need-login") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-3 px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: LogIn,
				children: "Eerst aanmelden"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Meld je aan met je schoolaccount vóór de iPad wordt afgeschermd. De code ",
					code.toUpperCase(),
					" vervangt die aanmelding niet."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: "inline-flex h-12 items-center justify-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
				children: "Aanmelden"
			})
		]
	});
	if (phase === "teacher") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-3 px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: Link2,
				children: "Dit is de leerlinglink"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted",
				children: [
					"Jij volgt de toets bij Rekentoestel. Leerlingen openen /toets/",
					code.toUpperCase(),
					" nadat ze aangemeld zijn."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/rekentoestel",
				className: "inline-flex h-12 items-center justify-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary",
				children: "Naar het rekentoestel"
			})
		]
	});
	if (phase === "denied") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-3 px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: ShieldAlert,
				children: "Geen toegang tot deze toets"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: notice
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "text-sm font-semibold text-ihh-blue",
				children: "Terug naar de start"
			})
		]
	});
	const showCalc = wide || body.tab === "rekenen" || !limits.graph;
	const showTable = limits.table && body.tab === "tabel";
	const showStats = limits.stats && body.tab === "statistiek";
	const graphVisible = limits.graph && (wide ? body.tab !== "tabel" && body.tab !== "statistiek" : body.tab === "grafiek");
	const tabs = [
		"rekenen",
		"grafiek",
		"tabel",
		"statistiek"
	].filter((tab) => tab === "rekenen" || tab === "grafiek" && limits.graph || tab === "tabel" && limits.table || tab === "statistiek" && limits.stats);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-page",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-20 border-b border-line bg-ihh-blue px-3 py-3 text-on-primary",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-wide",
						children: "Toets"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-lg font-semibold",
							children: title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: online ? "Verbonden met Klopt" : "Geen verbinding"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							"Gepland tot ",
							plannedLabel(plannedEnd),
							". De toets stopt niet vanzelf en niet als de verbinding wegvalt."
						]
					})
				]
			}),
			!online ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "bg-ihh-orange px-3 py-2 text-sm text-ink",
				role: "status",
				children: "Geen verbinding met Klopt. Je kan verder rekenen op dit toestel. Mails, punten en ander werk blijven dicht. De toets wordt niet opgeheven."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex w-full max-w-6xl flex-col gap-3 px-3 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [status, done ? " · Je leerkracht ziet dat je klaar bent." : ""]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex rounded-2xl bg-surface p-1 shadow-soft",
							role: "group",
							"aria-label": "Hoekmaat",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModeButton, {
								active: body.angle === "deg",
								onClick: () => patch({ angle: "deg" }),
								children: "Graden"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModeButton, {
								active: body.angle === "rad",
								onClick: () => patch({ angle: "rad" }),
								children: "Radialen"
							})]
						})]
					}),
					tabs.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `grid gap-1 rounded-2xl bg-surface p-1 shadow-soft ${tabs.length === 2 ? "grid-cols-2" : tabs.length === 3 ? "grid-cols-3" : "grid-cols-4"}`,
						role: "tablist",
						children: tabs.map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": body.tab === tab,
							className: body.tab === tab ? tabOn : tabOff,
							onClick: () => patch({ tab }),
							children: tabLabel[tab]
						}, tab))
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: wide && limits.graph ? "grid items-start gap-4 lg:grid-cols-[minmax(20rem,26rem)_minmax(0,1fr)]" : "flex flex-col gap-3",
						children: [
							showCalc ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "min-w-0",
								"aria-label": "Rekenen",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block rounded-3xl border border-line bg-surface p-3 shadow-soft",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-semibold text-muted",
												children: "Berekening"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												ref: inputRef,
												value: body.expression,
												onChange: (event) => patch({ expression: event.target.value }),
												onKeyDown: (event) => {
													if (event.key === "Enter") {
														event.preventDefault();
														calculate();
													}
												},
												placeholder: "2+3*4 of sin(30)",
												className: "mt-1 h-12 w-full bg-transparent text-2xl font-semibold tracking-tight outline-none",
												autoCapitalize: "off",
												autoCorrect: "off",
												spellCheck: false,
												"aria-label": "Expressie"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `mt-1 min-h-8 text-lg ${result && !result.ok ? "text-danger" : "text-ink"}`,
												role: result && !result.ok ? "alert" : "status",
												children: result ? result.ok ? decimal || !result.exact ? formatNumber(result.value) : result.display : result.error : " "
											}),
											result?.ok && result.exact ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "text-sm font-semibold text-ihh-blue",
												onClick: () => setDecimal((value) => !value),
												children: decimal ? "Toon breuk" : "Toon decimaal"
											}) : null
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-3 grid grid-cols-5 gap-1.5",
										children: fnKeys.map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, {
											label: key.label,
											aria: key.aria,
											onClick: () => insert(key.insert)
										}, key.insert))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1.5 grid grid-cols-4 gap-1.5",
										children: numKeys.map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, {
											label: key.label,
											aria: key.aria,
											tone: key.tone,
											onClick: () => {
												if (key.tone === "eq") calculate();
												else if (key.insert === "back") backspace();
												else if (key.insert === "clear") patch({ expression: "" });
												else insert(key.insert);
											}
										}, key.label))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
										className: "mt-3 max-h-40 overflow-auto rounded-2xl border border-line bg-surface",
										children: [body.history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "px-3 py-3 text-sm text-muted",
											children: "Nog niets in deze toets. Je gewone geschiedenis zit hier niet bij."
										}) : null, body.history.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "flex h-11 w-full items-center justify-between gap-3 px-3 text-left",
											onClick: () => {
												patch({ expression: item.expression });
												setAns(item.answer);
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "min-w-0 truncate text-sm text-muted",
												children: item.expression
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "shrink-0 font-semibold",
												children: item.display
											})]
										}) }, `${item.expression}-${index}`))]
									})
								]
							}) : null,
							graphVisible ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraphPanel, {
								functions: body.functions,
								angle: body.angle,
								view: body.window,
								traceX,
								onFunctions: (functions) => patch({ functions }),
								onView: (next) => patch({ window: clampView(next) }),
								onTrace: setTraceX
							}) : null,
							showTable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TablePanel, {
								body,
								traceX,
								onTable: (table) => patch({ table }),
								onTrace: setTraceX
							}) : null,
							showStats ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatsPanel, {
								text: body.statsText,
								fit: body.fit,
								onText: (statsText) => patch({ statsText }),
								onFit: (fit) => patch({ fit })
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-12 rounded-xl bg-ihh-orange px-4 text-sm font-semibold text-ink",
							onClick: () => {
								if (!confirmDone) {
									setConfirmDone(true);
									return;
								}
								finishExam({ data: sessionId }).then(() => setDone(true)).catch(() => setOnline(false));
							},
							children: done ? "Je bent klaar" : confirmDone ? "Bevestig: ik ben klaar" : "Ik ben klaar"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "h-12 rounded-xl border border-line bg-surface px-4 text-sm font-semibold",
							onClick: () => void signOut("/login"),
							children: "Afmelden"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Klaar melden opent de rest van Klopt niet. Je gewone rekenwerk, mails en punten blijven weg tot je leerkracht de toets beëindigt. Jamf op de iPad is een aparte afscherming: die heft Klopt niet op, en omgekeerd."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "In een gewone browser zonder Jamf kan je nog andere websites openen, en gegevens die je al eerder bekeek of buiten Klopt bewaarde, kan de school niet terughalen."
					})
				]
			})
		]
	});
}
function plannedLabel(iso) {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return "het afgesproken uur";
	return new Intl.DateTimeFormat("nl-BE", {
		timeZone: "Europe/Brussels",
		hour: "2-digit",
		minute: "2-digit"
	}).format(date);
}
function ExamRoute() {
	const { code } = Route.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamScreen, { code });
}
//#endregion
export { ExamRoute as component };

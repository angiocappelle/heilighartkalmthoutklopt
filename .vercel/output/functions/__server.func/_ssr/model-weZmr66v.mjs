//#region node_modules/.nitro/vite/services/ssr/assets/model-weZmr66v.js
var CALC_COLORS = [
	"#327E9E",
	"#F08B33",
	"#1F7A4D",
	"#6D4EA3",
	"#C2414A",
	"#0F6E8C"
];
var MAX_JSON = 48e3;
function emptyBody() {
	return {
		angle: "deg",
		expression: "",
		history: [],
		functions: CALC_COLORS.map((color) => ({
			expression: "",
			color,
			visible: true
		})),
		window: {
			xmin: -10,
			xmax: 10,
			ymin: -10,
			ymax: 10
		},
		table: {
			start: 0,
			step: 1
		},
		statsText: "",
		fit: "none",
		tab: "rekenen"
	};
}
function mayUseCalculator(flags) {
	if (flags.student || flags.teacher || flags.staff) return true;
	if (flags.guardian) return false;
	return true;
}
function isBlank(body) {
	return body.expression.trim() === "" && body.history.length === 0 && body.functions.every((fn) => fn.expression.trim() === "") && body.statsText.trim() === "";
}
function pickWorkspace(input) {
	const local = input.local && input.local.userId === input.userId ? input.local : null;
	const server = input.server;
	if (!server && !local) return {
		source: "empty",
		workspace: {
			revision: 0,
			updatedAt: 0,
			body: emptyBody()
		}
	};
	if (server && !local) return {
		source: "server",
		workspace: server
	};
	if (!server && local) return {
		source: "local",
		workspace: local
	};
	if (!server || !local) return {
		source: "empty",
		workspace: {
			revision: 0,
			updatedAt: 0,
			body: emptyBody()
		}
	};
	if (isBlank(local.body) && !isBlank(server.body)) return {
		source: "server",
		workspace: server
	};
	if (local.updatedAt > server.updatedAt && local.revision >= server.revision && !isBlank(local.body)) return {
		source: "local",
		workspace: local
	};
	return {
		source: "server",
		workspace: server
	};
}
function finite(value, fallback) {
	return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
function clip(text, max) {
	return typeof text === "string" ? text.slice(0, max) : "";
}
function sanitizeBody(input) {
	if (!input || typeof input !== "object") return { error: "De werkruimte is ongeldig." };
	const raw = input;
	const base = emptyBody();
	const angle = raw.angle === "rad" ? "rad" : "deg";
	const historyRaw = Array.isArray(raw.history) ? raw.history.slice(0, 40) : [];
	const history = [];
	for (const item of historyRaw) {
		if (!item || typeof item !== "object") continue;
		const row = item;
		const answer = row.answer;
		const value = answer && typeof answer.value === "number" && Number.isFinite(answer.value) ? answer.value : null;
		if (value === null) continue;
		const exactRaw = answer?.exact;
		const exact = exactRaw && typeof exactRaw.n === "string" && typeof exactRaw.d === "string" && /^-?\d+$/.test(exactRaw.n) && /^\d+$/.test(exactRaw.d) ? {
			n: exactRaw.n.slice(0, 40),
			d: exactRaw.d.slice(0, 40)
		} : null;
		history.push({
			expression: clip(row.expression, 400),
			display: clip(row.display, 80),
			approximate: row.approximate !== false,
			answer: {
				value,
				exact
			}
		});
	}
	const fnRaw = Array.isArray(raw.functions) ? raw.functions : [];
	const functions = base.functions.map((fn, index) => {
		const row = fnRaw[index];
		return {
			expression: clip(row?.expression, 300),
			color: CALC_COLORS[index],
			visible: row?.visible !== false
		};
	});
	const win = raw.window && typeof raw.window === "object" ? raw.window : {};
	let xmin = finite(win.xmin, -10);
	let xmax = finite(win.xmax, 10);
	let ymin = finite(win.ymin, -10);
	let ymax = finite(win.ymax, 10);
	if (!(xmax > xmin)) {
		xmin = -10;
		xmax = 10;
	}
	if (!(ymax > ymin)) {
		ymin = -10;
		ymax = 10;
	}
	const spanX = xmax - xmin;
	const spanY = ymax - ymin;
	if (spanX < 1e-6 || spanX > 1e6 || spanY < 1e-6 || spanY > 1e6) return { error: "Dat grafiekvenster is te klein of te groot." };
	const table = raw.table && typeof raw.table === "object" ? raw.table : {};
	const step = finite(table.step, 1);
	const tab = raw.tab === "grafiek" || raw.tab === "tabel" || raw.tab === "statistiek" || raw.tab === "rekenen" ? raw.tab : "rekenen";
	const body = {
		angle,
		expression: clip(raw.expression, 400),
		history,
		functions,
		window: {
			xmin,
			xmax,
			ymin,
			ymax
		},
		table: {
			start: finite(table.start, 0),
			step: step === 0 ? 1 : step
		},
		statsText: clip(raw.statsText, 8e3),
		fit: raw.fit === "line" || raw.fit === "quad" ? raw.fit : "none",
		tab
	};
	if (JSON.stringify(body).length > MAX_JSON) return { error: "De werkruimte is te groot." };
	return body;
}
function localKey(userId) {
	return `klopt-calc-v1:${userId}`;
}
function clampView(view) {
	const axis = (min, max) => {
		if (!Number.isFinite(min) || !Number.isFinite(max) || !(max > min)) return [-10, 10];
		const span = max - min;
		if (span < 1e-4) {
			const mid = (min + max) / 2;
			return [mid - 5e-5, mid + 5e-5];
		}
		if (span > 1e6) {
			const mid = (min + max) / 2;
			return [mid - 5e5, mid + 5e5];
		}
		return [min, max];
	};
	const [xmin, xmax] = axis(view.xmin, view.xmax);
	const [ymin, ymax] = axis(view.ymin, view.ymax);
	return {
		xmin,
		xmax,
		ymin,
		ymax
	};
}
//#endregion
export { mayUseCalculator as a, localKey as i, emptyBody as n, pickWorkspace as o, isBlank as r, sanitizeBody as s, clampView as t };

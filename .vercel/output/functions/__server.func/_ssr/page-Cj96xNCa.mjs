import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { Ct as Calculator, d as Sigma, l as Table2, yt as ChartLine } from "../_libs/lucide-react.mjs";
import { t as Button } from "./input-BRNOis38.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-D75-wYbG.mjs";
import { t as authMiddleware } from "./middleware-BD_ENFgL.mjs";
import { t as HeadingMark } from "./outlook-sign-in-CQ8kfMwK.mjs";
import { F as useCurrentUserState, h as getSchoolSwitches, i as PlatformShell, p as getNavBar } from "./shell-CzPkhMOJ.mjs";
import { i as localKey, n as emptyBody, o as pickWorkspace, r as isBlank, s as sanitizeBody, t as clampView } from "./model-weZmr66v.mjs";
import { a as endExam, c as getExamHome, d as previewExamClass, m as startExam, s as getExamGate } from "./router-DY2J-1D2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/page-Cj96xNCa.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MAX_LENGTH = 400;
var FUNCTIONS = /* @__PURE__ */ new Set([
	"sin",
	"cos",
	"tan",
	"asin",
	"acos",
	"atan",
	"arcsin",
	"arccos",
	"arctan",
	"sqrt",
	"wortel",
	"cbrt",
	"abs",
	"ln",
	"log",
	"exp"
]);
var Fail = class extends Error {};
function fail(message) {
	throw new Fail(message);
}
function gcd(a, b) {
	let x = a < 0n ? -a : a;
	let y = b < 0n ? -b : b;
	while (y !== 0n) {
		const t = y;
		y = x % y;
		x = t;
	}
	return x === 0n ? 1n : x;
}
function isExact(v) {
	return "n" in v;
}
function frac(n, d) {
	if (d === 0n) fail("Delen door nul kan niet.");
	if (d < 0n) {
		n = -n;
		d = -d;
	}
	const g = gcd(n, d);
	n /= g;
	d /= g;
	if (n > 10n ** 18n || n < -(10n ** 18n) || d > 10n ** 15n) {
		const value = Number(n) / Number(d);
		if (!Number.isFinite(value)) fail("De uitkomst is te groot.");
		return { a: value };
	}
	return {
		n,
		d
	};
}
function num(v) {
	if (isExact(v)) return Number(v.n) / Number(v.d);
	return v.a;
}
function asExact(v) {
	if (!isExact(v)) return null;
	return {
		n: v.n.toString(),
		d: v.d.toString()
	};
}
function formatNumber(value) {
	if (!Number.isFinite(value)) return "niet bepaald";
	if (Object.is(value, -0) || value === 0) return "0";
	const abs = Math.abs(value);
	const sign = value < 0 ? "-" : "";
	if (abs >= 1e10 || abs < 1e-6) {
		const exp = Math.floor(Math.log10(abs));
		return `${sign}${trimNumber(abs / 10 ** exp, 8).replace(".", ",")}×10^${exp}`;
	}
	return `${sign}${trimNumber(abs, 12).replace(".", ",")}`;
}
function trimNumber(value, digits) {
	const text = value.toPrecision(digits);
	if (text.includes("e") || text.includes("E")) {
		const n = Number(text);
		return String(n);
	}
	if (!text.includes(".")) return text;
	return text.replace(/0+$/, "").replace(/\.$/, "");
}
function formatAnswer(exact, value) {
	if (exact) {
		if (exact.d === "1") return exact.n;
		return `${exact.n}/${exact.d}`;
	}
	return formatNumber(value);
}
function tokenize(input) {
	const src = input.normalize("NFKC");
	const out = [];
	let i = 0;
	while (i < src.length) {
		const ch = src[i];
		if (ch === " " || ch === "\n" || ch === "	") {
			i += 1;
			continue;
		}
		if (ch === "(") {
			out.push({ k: "lp" });
			i += 1;
			continue;
		}
		if (ch === ")") {
			out.push({ k: "rp" });
			i += 1;
			continue;
		}
		if (ch === ";") {
			out.push({ k: "semi" });
			i += 1;
			continue;
		}
		if (ch === "!") {
			out.push({ k: "fact" });
			i += 1;
			continue;
		}
		if (ch === "|") {
			out.push({ k: "bar" });
			i += 1;
			continue;
		}
		if (ch === "√") {
			out.push({ k: "sqrt" });
			i += 1;
			continue;
		}
		if (ch === "+" || ch === "-" || ch === "−") {
			out.push({
				k: "op",
				v: ch === "+" ? "+" : "-"
			});
			i += 1;
			continue;
		}
		if (ch === "*" || ch === "×" || ch === "·") {
			out.push({
				k: "op",
				v: "*"
			});
			i += 1;
			continue;
		}
		if (ch === "/" || ch === "÷" || ch === ":") {
			out.push({
				k: "op",
				v: "/"
			});
			i += 1;
			continue;
		}
		if (ch === "^") {
			out.push({
				k: "op",
				v: "^"
			});
			i += 1;
			continue;
		}
		if (ch === ",") {
			const prev = src[i - 1];
			const next = src[i + 1];
			if (prev && next && /\d/.test(prev) && /\d/.test(next)) fail("Een komma hoort bij het getal. Schrijf 3,14 zonder spatie.");
			fail("Gebruik een komma als decimaalteken (3,14) en een puntkomma tussen argumenten, bijvoorbeeld log(8; 2).");
		}
		if (/\d/.test(ch) || ch === "." || ch === ",") {
			const start = i;
			let sawDigit = false;
			let sawSep = false;
			while (i < src.length && /\d/.test(src[i])) {
				sawDigit = true;
				i += 1;
			}
			if (i < src.length && (src[i] === "." || src[i] === ",")) {
				const mark = src[i];
				const after = src[i + 1];
				if (after && /\d/.test(after)) {
					sawSep = true;
					i += 1;
					while (i < src.length && /\d/.test(src[i])) {
						sawDigit = true;
						i += 1;
					}
				} else if (!sawDigit) fail(mark === "," ? "Een komma hoort tussen cijfers, zoals 3,14." : "Een punt hoort tussen cijfers, zoals 3.14.");
			}
			if (!sawDigit) fail("Deze invoer is onvolledig.");
			let exact = !sawSep;
			if (i < src.length && (src[i] === "e" || src[i] === "E")) {
				const e = i;
				let j = i + 1;
				if (src[j] === "+" || src[j] === "-") j += 1;
				if (j < src.length && /\d/.test(src[j])) {
					while (j < src.length && /\d/.test(src[j])) j += 1;
					i = j;
					exact = false;
				} else i = e;
			}
			const raw = src.slice(start, i).replace(",", ".");
			const value = Number(raw);
			if (!Number.isFinite(value)) fail("Dat getal is te groot of niet geldig.");
			out.push({
				k: "num",
				v: raw,
				exact
			});
			continue;
		}
		if (/[A-Za-zπ]/.test(ch) || ch === "π") {
			if (ch === "π") {
				out.push({
					k: "id",
					v: "pi"
				});
				i += 1;
				continue;
			}
			const start = i;
			i += 1;
			while (i < src.length && /[A-Za-z]/.test(src[i])) i += 1;
			out.push({
				k: "id",
				v: src.slice(start, i).toLowerCase()
			});
			continue;
		}
		fail(`Het teken “${ch}” hoort niet in een berekening.`);
	}
	return out;
}
var Parser = class {
	i = 0;
	toks;
	constructor(toks) {
		this.toks = toks;
	}
	parse() {
		if (this.toks.length === 0) fail("Typ een berekening.");
		const expr = this.parseSum();
		if (this.i < this.toks.length) fail("Er staat nog iets na de berekening.");
		return expr;
	}
	peek() {
		return this.toks[this.i];
	}
	parseSum() {
		let left = this.parseTerm();
		for (;;) {
			const tok = this.peek();
			if (!tok || tok.k !== "op" || tok.v !== "+" && tok.v !== "-") break;
			this.i += 1;
			left = {
				k: "bin",
				op: tok.v,
				a: left,
				b: this.parseTerm()
			};
		}
		return left;
	}
	parseTerm() {
		let left = this.parsePow();
		for (;;) {
			const tok = this.peek();
			if (tok && tok.k === "op" && (tok.v === "*" || tok.v === "/")) {
				this.i += 1;
				left = {
					k: "bin",
					op: tok.v,
					a: left,
					b: this.parsePow()
				};
				continue;
			}
			if (tok && (tok.k === "num" || tok.k === "id" || tok.k === "lp" || tok.k === "bar" || tok.k === "sqrt")) {
				left = {
					k: "bin",
					op: "*",
					a: left,
					b: this.parsePow()
				};
				continue;
			}
			break;
		}
		return left;
	}
	parsePow() {
		const tok = this.peek();
		if (tok && tok.k === "op" && (tok.v === "+" || tok.v === "-")) {
			this.i += 1;
			return {
				k: "unary",
				op: tok.v,
				a: this.parsePow()
			};
		}
		if (tok && tok.k === "sqrt") {
			this.i += 1;
			return {
				k: "call",
				name: "sqrt",
				args: [this.parsePow()]
			};
		}
		const base = this.parsePostfix();
		const next = this.peek();
		if (next && next.k === "op" && next.v === "^") {
			this.i += 1;
			return {
				k: "bin",
				op: "^",
				a: base,
				b: this.parsePow()
			};
		}
		return base;
	}
	parsePostfix() {
		let expr = this.parsePrimary();
		while (this.peek()?.k === "fact") {
			this.i += 1;
			expr = {
				k: "fact",
				a: expr
			};
		}
		return expr;
	}
	parsePrimary() {
		const tok = this.peek();
		if (!tok) fail("Deze invoer is onvolledig.");
		if (tok.k === "num") {
			this.i += 1;
			return {
				k: "num",
				v: tok.v,
				exact: tok.exact
			};
		}
		if (tok.k === "id") {
			this.i += 1;
			if (this.peek()?.k === "lp") {
				if (!FUNCTIONS.has(tok.v)) fail(`Onbekende functie “${tok.v}”. Gebruik sin, cos, tan, ln, log, wortel of abs.`);
				return {
					k: "call",
					name: tok.v,
					args: this.parseArgs()
				};
			}
			return {
				k: "var",
				name: tok.v
			};
		}
		if (tok.k === "lp") {
			this.i += 1;
			const inner = this.parseSum();
			if (this.peek()?.k !== "rp") fail("Er ontbreekt een sluitend haakje.");
			this.i += 1;
			return inner;
		}
		if (tok.k === "bar") {
			this.i += 1;
			const inner = this.parseSum();
			if (this.peek()?.k !== "bar") fail("Er ontbreekt een sluithaak voor de absolute waarde.");
			this.i += 1;
			return {
				k: "abs",
				a: inner
			};
		}
		if (tok.k === "sqrt") {
			this.i += 1;
			return {
				k: "call",
				name: "sqrt",
				args: [this.parsePow()]
			};
		}
		fail("Deze invoer is onvolledig.");
	}
	parseArgs() {
		if (this.peek()?.k !== "lp") fail("Deze functie heeft haakjes nodig, bijvoorbeeld sin(30).");
		this.i += 1;
		if (this.peek()?.k === "rp") fail("Er ontbreekt een getal tussen de haakjes.");
		const args = [this.parseSum()];
		while (this.peek()?.k === "semi") {
			this.i += 1;
			if (this.peek()?.k === "rp" || !this.peek()) fail("Er ontbreekt een getal na de puntkomma.");
			args.push(this.parseSum());
		}
		if (this.peek()?.k !== "rp") fail("Er ontbreekt een sluitend haakje.");
		this.i += 1;
		return args;
	}
};
function evalExpr(expr, rt) {
	rt.steps += 1;
	if (rt.steps > 4e3) fail("Deze berekening is te lang.");
	switch (expr.k) {
		case "num": {
			if (expr.exact && /^-?\d+$/.test(expr.v)) return frac(BigInt(expr.v), 1n);
			const value = Number(expr.v);
			if (!Number.isFinite(value)) fail("Dat getal is te groot.");
			return { a: value };
		}
		case "var": return evalName(expr.name, rt);
		case "unary": {
			const inner = evalExpr(expr.a, rt);
			if (expr.op === "+") return inner;
			if (isExact(inner)) return frac(-inner.n, inner.d);
			return { a: -inner.a };
		}
		case "bin": return evalBin(expr.op, evalExpr(expr.a, rt), evalExpr(expr.b, rt));
		case "call": return evalCall(expr.name, expr.args.map((arg) => evalExpr(arg, rt)), rt);
		case "fact": return factorial(evalExpr(expr.a, rt));
		case "abs": return absolute(evalExpr(expr.a, rt));
		default: fail("Deze invoer is onvolledig.");
	}
}
function evalName(name, rt) {
	if (name === "pi") return { a: Math.PI };
	if (name === "e") return { a: Math.E };
	if (name === "ans") {
		if (!rt.ans) fail("Er is nog geen vorig antwoord.");
		if (rt.ans.exact) return frac(BigInt(rt.ans.exact.n), BigInt(rt.ans.exact.d));
		return { a: rt.ans.value };
	}
	if (name === "x") {
		if (rt.x === void 0 || !Number.isFinite(rt.x)) fail("x heeft hier nog geen waarde. Zet de functie bij Grafiek, of vul een getal in.");
		return { a: rt.x };
	}
	fail(`Onbekende naam “${name}”. Gebruik x, pi, e of ans.`);
}
function evalBin(op, left, right) {
	if (op === "+") return add(left, right);
	if (op === "-") return sub(left, right);
	if (op === "*") return mul(left, right);
	if (op === "/") return div(left, right);
	return power(left, right);
}
function add(a, b) {
	if (isExact(a) && isExact(b)) return frac(a.n * b.d + b.n * a.d, a.d * b.d);
	return approx(num(a) + num(b));
}
function sub(a, b) {
	if (isExact(a) && isExact(b)) return frac(a.n * b.d - b.n * a.d, a.d * b.d);
	return approx(num(a) - num(b));
}
function mul(a, b) {
	if (isExact(a) && isExact(b)) return frac(a.n * b.n, a.d * b.d);
	return approx(num(a) * num(b));
}
function div(a, b) {
	if (isExact(b) && b.n === 0n) fail("Delen door nul kan niet.");
	if (!isExact(b) && b.a === 0) fail("Delen door nul kan niet.");
	if (isExact(a) && isExact(b)) return frac(a.n * b.d, a.d * b.n);
	return approx(num(a) / num(b));
}
function approx(value) {
	if (!Number.isFinite(value)) fail("De uitkomst is te groot of niet bepaald.");
	return { a: value };
}
function power(base, exp) {
	if (isExact(base) && isExact(exp) && exp.d === 1n) {
		if (exp.n === 0n) {
			if (base.n === 0n) fail("0 tot de macht 0 is niet bepaald.");
			return frac(1n, 1n);
		}
		const negative = exp.n < 0n;
		const times = negative ? -exp.n : exp.n;
		if (times <= 24n) {
			let result = frac(1n, 1n);
			let bit = base;
			let e = times;
			while (e > 0n) {
				if (e % 2n === 1n) {
					const next = mul(result, bit);
					if (!isExact(next)) return approx(num(base) ** num(exp));
					result = next;
				}
				e /= 2n;
				if (e > 0n) {
					const squared = mul(bit, bit);
					if (!isExact(squared)) return approx(num(base) ** num(exp));
					bit = squared;
				}
			}
			if (!isExact(result)) return result;
			return negative ? div(frac(1n, 1n), result) : result;
		}
	}
	const a = num(base);
	const b = num(exp);
	if (a === 0 && b < 0) fail("Delen door nul kan niet.");
	if (a < 0 && !Number.isInteger(b)) {
		if (isExact(exp) && exp.d % 2n === 1n && exp.d <= 21n) return approx(nthRoot(a, Number(exp.d)) ** Number(exp.n));
		fail("Deze macht is hier niet bepaald voor een negatief grondtal.");
	}
	if (Math.abs(b) > 1e4) fail("Die macht is te groot.");
	return approx(a ** b);
}
function nthRoot(value, root) {
	return (value < 0 ? -1 : 1) * Math.abs(value) ** (1 / root);
}
function absolute(v) {
	if (isExact(v)) return frac(v.n < 0n ? -v.n : v.n, v.d);
	return { a: Math.abs(v.a) };
}
function isPerfectSquare(n) {
	if (n < 0n) return null;
	if (n < 2n) return n;
	let x = n;
	let y = (x + 1n) / 2n;
	while (y < x) {
		x = y;
		y = (x + n / x) / 2n;
	}
	return x * x === n ? x : null;
}
function squareRoot(v) {
	if (isExact(v)) {
		if (v.n < 0n) fail("Wortel van een negatief getal is hier niet bepaald.");
		const sn = isPerfectSquare(v.n);
		const sd = isPerfectSquare(v.d);
		if (sn !== null && sd !== null) return frac(sn, sd);
	}
	const value = num(v);
	if (value < 0) fail("Wortel van een negatief getal is hier niet bepaald.");
	return approx(Math.sqrt(value));
}
function factorial(v) {
	const value = num(v);
	if (!Number.isInteger(value) || value < 0) fail("Faculteit is alleen bepaald voor 0, 1, 2, …");
	if (value > 170) fail("Die faculteit is te groot.");
	if (isExact(v) && v.d === 1n && v.n <= 20n) {
		let result = 1n;
		for (let i = 2n; i <= v.n; i += 1n) result *= i;
		return frac(result, 1n);
	}
	let result = 1;
	for (let i = 2; i <= value; i += 1) result *= i;
	return approx(result);
}
function need(args, count, name) {
	if (args.length !== count) fail(`${name} verwacht ${count} ${count === 1 ? "getal" : "getallen"}.`);
	return args;
}
function toRad(value, angle) {
	return angle === "deg" ? value * Math.PI / 180 : value;
}
function fromRad(value, angle) {
	return angle === "deg" ? value * 180 / Math.PI : value;
}
function evalCall(name, args, rt) {
	if (name === "log") {
		if (args.length !== 1 && args.length !== 2) fail("log verwacht één getal, of log(getal; grondtal).");
		const value = num(args[0]);
		if (!(value > 0)) fail("Logaritme is alleen bepaald voor een positief getal.");
		if (args.length === 1) return approx(Math.log10(value));
		const base = num(args[1]);
		if (!(base > 0) || base === 1) fail("Het grondtal van een logaritme moet positief zijn en mag niet 1 zijn.");
		return approx(Math.log(value) / Math.log(base));
	}
	const [only] = need(args, 1, name === "wortel" ? "wortel" : name);
	const value = num(only);
	if (name === "sqrt" || name === "wortel") return squareRoot(only);
	if (name === "cbrt") return approx(Math.cbrt(value));
	if (name === "abs") return absolute(only);
	if (name === "exp") return approx(Math.exp(value));
	if (name === "ln") {
		if (!(value > 0)) fail("Logaritme is alleen bepaald voor een positief getal.");
		return approx(Math.log(value));
	}
	if (name === "sin" || name === "cos" || name === "tan") {
		const rad = toRad(value, rt.angle);
		if (name === "tan") {
			if (Math.abs(Math.cos(rad)) < 1e-12) fail("Tangens is hier niet bepaald.");
			return approx(Math.tan(rad));
		}
		return approx(name === "sin" ? Math.sin(rad) : Math.cos(rad));
	}
	if (name === "asin" || name === "arcsin" || name === "acos" || name === "arccos") {
		if (value < -1 || value > 1) fail("Die inverse is alleen bepaald tussen -1 en 1.");
		return approx(fromRad(name.startsWith("asin") || name === "arcsin" ? Math.asin(value) : Math.acos(value), rt.angle));
	}
	if (name === "atan" || name === "arctan") return approx(fromRad(Math.atan(value), rt.angle));
	fail(`Onbekende functie “${name}”.`);
}
function evaluate(input, ctx = {}) {
	try {
		const text = input.trim();
		if (!text) return {
			ok: false,
			error: "Typ een berekening."
		};
		if (text.length > MAX_LENGTH) return {
			ok: false,
			error: "Die invoer is te lang. Houd het onder 400 tekens."
		};
		const value = evalExpr(new Parser(tokenize(text)).parse(), {
			angle: ctx.angle ?? "deg",
			x: ctx.x,
			ans: ctx.ans,
			steps: 0
		});
		const numeric = num(value);
		if (!Number.isFinite(numeric)) return {
			ok: false,
			error: "De uitkomst is niet bepaald."
		};
		const exact = asExact(value);
		return {
			ok: true,
			value: numeric,
			exact,
			display: formatAnswer(exact, numeric),
			approximate: exact === null
		};
	} catch (error) {
		if (error instanceof Fail) return {
			ok: false,
			error: error.message
		};
		return {
			ok: false,
			error: "Deze berekening lukt niet."
		};
	}
}
function lintExpression(input) {
	try {
		const text = input.trim();
		if (!text) return null;
		if (text.length > MAX_LENGTH) return "Die invoer is te lang. Houd het onder 400 tekens.";
		new Parser(tokenize(text)).parse();
		return null;
	} catch (error) {
		if (error instanceof Fail) return error.message;
		return "Deze invoer is ongeldig.";
	}
}
var NOTE = "Numeriek zoeken vindt niet gegarandeerd alle oplossingen.";
function sampleExpression(expr, xmin, xmax, count, angle) {
	const text = expr.trim();
	const n = Math.max(2, Math.min(Math.floor(count), 800));
	if (!text || !(xmax > xmin) || !Number.isFinite(xmin) || !Number.isFinite(xmax)) return [];
	const points = [];
	for (let i = 0; i < n; i += 1) {
		const x = xmin + (xmax - xmin) * i / (n - 1);
		const result = evaluate(text, {
			angle,
			x
		});
		points.push({
			x,
			y: result.ok && Number.isFinite(result.value) ? result.value : null
		});
	}
	return points;
}
function plotSegments(points, ymin, ymax) {
	const span = Math.max(1e-9, Math.abs(ymax - ymin));
	const limit = Math.max(Math.abs(ymin), Math.abs(ymax), span) * 40 + 1e3;
	const segments = [];
	let current = [];
	const flush = () => {
		if (current.length > 0) segments.push(current);
		current = [];
	};
	for (const point of points) {
		if (point.y === null || !Number.isFinite(point.y) || Math.abs(point.y) > limit) {
			flush();
			continue;
		}
		const prev = current[current.length - 1];
		if (prev) {
			const jump = Math.abs(point.y - prev.y);
			if (prev.y * point.y < 0 && jump > span * 6 || jump > span * 30) flush();
		}
		current.push({
			x: point.x,
			y: point.y
		});
	}
	flush();
	return segments;
}
function valueAt(expr, x, angle) {
	const result = evaluate(expr, {
		angle,
		x
	});
	if (!result.ok || !Number.isFinite(result.value)) return null;
	return result.value;
}
function refineRoot(expr, lo, hi, angle) {
	let left = lo;
	let right = hi;
	let fLeft = valueAt(expr, left, angle);
	if (fLeft === null) return null;
	for (let i = 0; i < 60; i += 1) {
		const mid = (left + right) / 2;
		const fMid = valueAt(expr, mid, angle);
		if (fMid === null) return null;
		if (Math.abs(fMid) < 1e-10 || Math.abs(right - left) < 1e-10) return mid;
		if (fLeft * fMid <= 0) right = mid;
		else {
			left = mid;
			fLeft = fMid;
		}
	}
	return (left + right) / 2;
}
function unique(xs) {
	const out = [];
	for (const x of xs.sort((a, b) => a - b)) if (!out.some((kept) => Math.abs(kept - x) < 1e-4)) out.push(x);
	return out;
}
function findZeros(expr, xmin, xmax, angle) {
	const samples = sampleExpression(expr, xmin, xmax, 240, angle);
	const found = [];
	for (let i = 0; i < samples.length - 1; i += 1) {
		const a = samples[i];
		const b = samples[i + 1];
		if (a.y === null || b.y === null) continue;
		if (Math.abs(a.y) < 1e-8) found.push(a.x);
		if (a.y * b.y < 0) {
			const root = refineRoot(expr, a.x, b.x, angle);
			if (root !== null) found.push(root);
		}
	}
	const points = unique(found).filter((x) => x >= xmin - 1e-6 && x <= xmax + 1e-6).map((x) => ({
		x,
		y: valueAt(expr, x, angle) ?? 0
	})).filter((point) => Math.abs(point.y) < 1e-4);
	return {
		points,
		note: points.length === 0 ? `Geen nulpunt gevonden in dit interval. ${NOTE}` : NOTE
	};
}
function findIntersections(left, right, xmin, xmax, angle) {
	const points = findZeros(`(${left})-(${right})`, xmin, xmax, angle).points.map((point) => {
		const y = valueAt(left, point.x, angle);
		return y === null ? null : {
			x: point.x,
			y
		};
	}).filter((point) => point !== null);
	return {
		points,
		note: points.length === 0 ? `Geen snijpunt gevonden in dit interval. ${NOTE}` : NOTE
	};
}
function derivativeAt(expr, x, angle) {
	const h = 1e-5 * Math.max(1, Math.abs(x));
	const a = valueAt(expr, x - h, angle);
	const b = valueAt(expr, x + h, angle);
	if (a === null || b === null) return {
		ok: false,
		error: "De afgeleide is hier niet bepaald."
	};
	const value = (b - a) / (2 * h);
	if (!Number.isFinite(value)) return {
		ok: false,
		error: "De afgeleide is hier niet bepaald."
	};
	return {
		ok: true,
		value
	};
}
function findExtrema(expr, xmin, xmax, angle) {
	const steps = 160;
	const xs = [];
	for (let i = 0; i <= steps; i += 1) xs.push(xmin + (xmax - xmin) * i / steps);
	const slopes = xs.map((x) => derivativeAt(expr, x, angle));
	const found = [];
	for (let i = 1; i < slopes.length - 1; i += 1) {
		const before = slopes[i - 1];
		const after = slopes[i + 1];
		if (!before.ok || !after.ok) continue;
		if (before.value === 0 || after.value === 0) continue;
		if (before.value * after.value >= 0) continue;
		const kind = before.value < 0 && after.value > 0 ? "minimum" : "maximum";
		let lo = xs[i - 1];
		let hi = xs[i + 1];
		for (let k = 0; k < 40; k += 1) {
			const m1 = lo + (hi - lo) / 3;
			const m2 = hi - (hi - lo) / 3;
			const y1 = valueAt(expr, m1, angle);
			const y2 = valueAt(expr, m2, angle);
			if (y1 === null || y2 === null) break;
			if (kind === "minimum" ? y1 < y2 : y1 > y2) hi = m2;
			else lo = m1;
		}
		const x = (lo + hi) / 2;
		const y = valueAt(expr, x, angle);
		if (y === null) continue;
		if (!found.some((point) => Math.abs(point.x - x) < (xmax - xmin) / 80)) found.push({
			x,
			y,
			kind
		});
	}
	return {
		points: found,
		note: found.length === 0 ? `Geen lokaal minimum of maximum gevonden in dit interval. ${NOTE}` : NOTE
	};
}
function integrate(expr, a, b, angle) {
	if (!Number.isFinite(a) || !Number.isFinite(b)) return {
		ok: false,
		error: "Vul twee grenzen in."
	};
	if (a === b) return {
		ok: true,
		value: 0,
		unreliable: false
	};
	const left = Math.min(a, b);
	const right = Math.max(a, b);
	const n = 400;
	const h = (right - left) / n;
	const ys = [];
	for (let i = 0; i <= n; i += 1) {
		const y = valueAt(expr, left + i * h, angle);
		if (y === null || Math.abs(y) > 1e8) return {
			ok: true,
			value: NaN,
			unreliable: true
		};
		ys.push(y);
	}
	for (let i = 1; i < ys.length; i += 1) if (Math.abs(ys[i] - ys[i - 1]) > 1e6) return {
		ok: true,
		value: NaN,
		unreliable: true
	};
	let sum = ys[0] + ys[n];
	for (let i = 1; i < n; i += 1) sum += (i % 2 === 0 ? 2 : 4) * ys[i];
	const value = h / 3 * sum * Math.sign(b - a);
	if (!Number.isFinite(value)) return {
		ok: false,
		error: "De integraal is hier niet bepaald."
	};
	return {
		ok: true,
		value,
		unreliable: false
	};
}
function summarize(values) {
	const list = values.filter((value) => Number.isFinite(value));
	if (list.length === 0) return { error: "Vul minstens één getal in." };
	const n = list.length;
	const mean = list.reduce((acc, value) => acc + value, 0) / n;
	const sorted = [...list].sort((a, b) => a - b);
	const mid = Math.floor(n / 2);
	const median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
	const square = list.reduce((acc, value) => acc + (value - mean) ** 2, 0);
	return {
		n,
		mean,
		median,
		min: sorted[0],
		max: sorted[n - 1],
		population: Math.sqrt(square / n),
		sample: n > 1 ? Math.sqrt(square / (n - 1)) : null
	};
}
function linearRegression(points) {
	if (points.length < 2) return { error: "Voor een rechte zijn minstens twee punten nodig." };
	let sx = 0;
	let sy = 0;
	let sxx = 0;
	let sxy = 0;
	for (const point of points) {
		sx += point.x;
		sy += point.y;
		sxx += point.x * point.x;
		sxy += point.x * point.y;
	}
	const den = points.length * sxx - sx * sx;
	if (Math.abs(den) < 1e-12) return { error: "De x-waarden zijn gelijk. Een rechte is dan niet bepaald." };
	const a = (points.length * sxy - sx * sy) / den;
	return {
		a,
		b: (sy - a * sx) / points.length
	};
}
function quadraticRegression(points) {
	if (points.length < 3) return { error: "Voor een parabool zijn minstens drie punten nodig." };
	let n = 0;
	let sx = 0;
	let sx2 = 0;
	let sx3 = 0;
	let sx4 = 0;
	let sy = 0;
	let sxy = 0;
	let sx2y = 0;
	for (const point of points) {
		const x2 = point.x * point.x;
		n += 1;
		sx += point.x;
		sx2 += x2;
		sx3 += x2 * point.x;
		sx4 += x2 * x2;
		sy += point.y;
		sxy += point.x * point.y;
		sx2y += x2 * point.y;
	}
	const solved = solve3([
		[
			n,
			sx,
			sx2,
			sy
		],
		[
			sx,
			sx2,
			sx3,
			sxy
		],
		[
			sx2,
			sx3,
			sx4,
			sx2y
		]
	]);
	if (!solved) return { error: "Met deze punten is geen parabool bepaald." };
	return {
		c: solved[0],
		b: solved[1],
		a: solved[2]
	};
}
function solve3(matrix) {
	const m = matrix.map((row) => [...row]);
	for (let col = 0; col < 3; col += 1) {
		let pivot = col;
		for (let row = col + 1; row < 3; row += 1) if (Math.abs(m[row][col]) > Math.abs(m[pivot][col])) pivot = row;
		if (Math.abs(m[pivot][col]) < 1e-12) return null;
		if (pivot !== col) {
			const swap = m[col];
			m[col] = m[pivot];
			m[pivot] = swap;
		}
		const div = m[col][col];
		for (let k = col; k < 4; k += 1) m[col][k] /= div;
		for (let row = 0; row < 3; row += 1) {
			if (row === col) continue;
			const factor = m[row][col];
			for (let k = col; k < 4; k += 1) m[row][k] -= factor * m[col][k];
		}
	}
	return [
		m[0][3],
		m[1][3],
		m[2][3]
	];
}
function parseData(text) {
	const rows = [];
	const lines = text.split(/\n+/).map((line) => line.trim()).filter(Boolean);
	for (const line of lines) {
		const parts = line.split(/[;\s]+/).filter(Boolean);
		if (parts.length > 2) return {
			rows,
			error: `Te veel getallen op de regel “${line}”. Gebruik x en y, gescheiden door een spatie of puntkomma.`
		};
		const numbers = parts.map(parseLoose);
		if (numbers.some((value) => value === null)) return {
			rows,
			error: `“${line}” is geen getal. Een komma is een decimaalteken, zoals 1,5.`
		};
		if (rows.length >= 200) return {
			rows,
			error: "Maximaal 200 regels."
		};
		rows.push({
			x: numbers[0],
			y: numbers.length === 2 ? numbers[1] : null
		});
	}
	return { rows };
}
function parseLoose(text) {
	const value = Number(text.replace(",", "."));
	return Number.isFinite(value) ? value : null;
}
var loadCalcWorkspace = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("d11b3a7817d6150eb905b8527b5964ef1b52d489a69123b6a6246a610cfb8c77"));
var saveCalcWorkspace = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => {
	const body = sanitizeBody(input?.body);
	if ("error" in body) throw new Error(body.error);
	return {
		revision: Number.isInteger(input?.revision) && input.revision >= 0 && input.revision < 1e9 ? input.revision : 0,
		body
	};
}).handler(createSsrRpc("3b8385fe8f81e598e9523081b0a139c7375e4d91e63f2419c6ff947c524ee8ab"));
var worker = null;
var failed = false;
var seq = 0;
var waiters = /* @__PURE__ */ new Map();
function fallback(exprs, xmin, xmax, count, angle) {
	return exprs.map((expr) => expr.trim() ? sampleExpression(expr, xmin, xmax, Math.min(count, 360), angle) : []);
}
function sampleCurves(exprs, xmin, xmax, angle) {
	return askWorker(exprs, xmin, xmax, angle).catch(() => fallback(exprs, xmin, xmax, 360, angle));
}
function askWorker(exprs, xmin, xmax, angle) {
	if (failed || typeof Worker === "undefined") return Promise.resolve(fallback(exprs, xmin, xmax, 360, angle));
	if (!worker) try {
		worker = new Worker(new URL("./calc.worker.ts", import.meta.url), { type: "module" });
		worker.onmessage = (event) => {
			const waiter = waiters.get(event.data.id);
			if (!waiter) return;
			waiters.delete(event.data.id);
			window.clearTimeout(waiter.timer);
			if (event.data.error || !event.data.points) waiter.reject(new Error(event.data.error || "grafiek"));
			else waiter.resolve(event.data.points);
		};
		worker.onerror = () => {
			failed = true;
			worker?.terminate();
			worker = null;
			for (const waiter of waiters.values()) {
				window.clearTimeout(waiter.timer);
				waiter.reject(/* @__PURE__ */ new Error("worker"));
			}
			waiters.clear();
		};
	} catch {
		failed = true;
		return Promise.resolve(fallback(exprs, xmin, xmax, 360, angle));
	}
	const id = ++seq;
	return new Promise((resolve, reject) => {
		const timer = window.setTimeout(() => {
			waiters.delete(id);
			reject(/* @__PURE__ */ new Error("timeout"));
		}, 1200);
		waiters.set(id, {
			resolve,
			reject,
			timer
		});
		worker?.postMessage({
			id,
			exprs,
			xmin,
			xmax,
			count: 420,
			angle
		});
	});
}
function plain(value) {
	if (!Number.isFinite(value)) return "";
	const rounded = Math.round(value * 1e6) / 1e6;
	return String(rounded).replace(".", ",");
}
function readNumber(text) {
	const value = Number(text.trim().replace(",", "."));
	return Number.isFinite(value) ? value : null;
}
function niceStep(raw) {
	if (!(raw > 0)) return 1;
	const pow = 10 ** Math.floor(Math.log10(raw));
	const n = raw / pow;
	return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}
function ticks(min, max) {
	const step = niceStep((max - min) / 6);
	const start = Math.ceil((min - step * 1e-8) / step) * step;
	const out = [];
	for (let value = start; value <= max + step * 1e-6; value += step) {
		const clean = Math.abs(value) < step * 1e-6 ? 0 : value;
		out.push(clean);
		if (out.length > 24) break;
	}
	return out;
}
function zoom(view, factor) {
	const cx = (view.xmin + view.xmax) / 2;
	const cy = (view.ymin + view.ymax) / 2;
	const hx = (view.xmax - view.xmin) / 2 * factor;
	const hy = (view.ymax - view.ymin) / 2 * factor;
	return {
		xmin: cx - hx,
		xmax: cx + hx,
		ymin: cy - hy,
		ymax: cy + hy
	};
}
function GraphPanel({ functions, angle, view, traceX, onFunctions, onView, onTrace }) {
	const canvasRef = (0, import_react.useRef)(null);
	const [curves, setCurves] = (0, import_react.useState)([]);
	const [note, setNote] = (0, import_react.useState)("Numeriek zoeken vindt niet gegarandeerd alle oplossingen.");
	const [markers, setMarkers] = (0, import_react.useState)([]);
	const [shade, setShade] = (0, import_react.useState)(false);
	const [bounds, setBounds] = (0, import_react.useState)({
		a: "0",
		b: "1"
	});
	const [at, setAt] = (0, import_react.useState)("0");
	const [leftIndex, setLeftIndex] = (0, import_react.useState)(0);
	const [rightIndex, setRightIndex] = (0, import_react.useState)(1);
	const drag = (0, import_react.useRef)(null);
	const active = functions.map((fn, index) => ({
		...fn,
		index
	})).filter((fn) => fn.expression.trim());
	const leftFn = functions[leftIndex]?.expression.trim() ? {
		...functions[leftIndex],
		index: leftIndex
	} : active[0];
	const rightFn = functions[rightIndex]?.expression.trim() ? {
		...functions[rightIndex],
		index: rightIndex
	} : active.find((fn) => fn.index !== leftFn?.index) ?? active[0];
	(0, import_react.useEffect)(() => {
		let cancel = false;
		const exprs = functions.map((fn) => fn.visible ? fn.expression : "");
		const handle = window.setTimeout(() => {
			sampleCurves(exprs, view.xmin, view.xmax, angle).then((points) => {
				if (!cancel) setCurves(points);
			}).catch(() => {
				if (!cancel) setCurves([]);
			});
		}, 80);
		return () => {
			cancel = true;
			window.clearTimeout(handle);
		};
	}, [
		functions,
		view.xmin,
		view.xmax,
		angle
	]);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const rect = canvas.getBoundingClientRect();
		const width = Math.max(1, rect.width);
		const height = Math.max(1, rect.height);
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.floor(width * dpr);
		canvas.height = Math.floor(height * dpr);
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, width, height);
		const xPx = (x) => (x - view.xmin) / (view.xmax - view.xmin) * width;
		const yPx = (y) => height - (y - view.ymin) / (view.ymax - view.ymin) * height;
		ctx.strokeStyle = "#e4eef2";
		ctx.lineWidth = 1;
		ctx.font = "12px 'Plus Jakarta Sans', sans-serif";
		ctx.fillStyle = "#5d717c";
		for (const tick of ticks(view.xmin, view.xmax)) {
			const x = xPx(tick);
			ctx.beginPath();
			ctx.moveTo(x, 0);
			ctx.lineTo(x, height);
			ctx.stroke();
			ctx.fillText(plain(tick), x + 4, height - 6);
		}
		for (const tick of ticks(view.ymin, view.ymax)) {
			const y = yPx(tick);
			ctx.beginPath();
			ctx.moveTo(0, y);
			ctx.lineTo(width, y);
			ctx.stroke();
			ctx.fillText(plain(tick), 6, y - 4);
		}
		ctx.strokeStyle = "#1c2b33";
		ctx.lineWidth = 1.4;
		const yAxis = xPx(0);
		const xAxis = yPx(0);
		if (yAxis >= 0 && yAxis <= width) {
			ctx.beginPath();
			ctx.moveTo(yAxis, 0);
			ctx.lineTo(yAxis, height);
			ctx.stroke();
		}
		if (xAxis >= 0 && xAxis <= height) {
			ctx.beginPath();
			ctx.moveTo(0, xAxis);
			ctx.lineTo(width, xAxis);
			ctx.stroke();
		}
		if (shade && leftFn) {
			const a = readNumber(bounds.a);
			const b = readNumber(bounds.b);
			const curve = curves[leftFn.index] ?? [];
			if (a !== null && b !== null) {
				const lo = Math.min(a, b);
				const hi = Math.max(a, b);
				const slice = curve.filter((point) => point.x >= lo && point.x <= hi);
				for (const segment of plotSegments(slice, view.ymin, view.ymax)) {
					if (segment.length < 2) continue;
					ctx.beginPath();
					ctx.moveTo(xPx(segment[0].x), yPx(0));
					for (const point of segment) ctx.lineTo(xPx(point.x), yPx(point.y));
					ctx.lineTo(xPx(segment[segment.length - 1].x), yPx(0));
					ctx.closePath();
					ctx.fillStyle = "rgb(50 126 158 / 0.18)";
					ctx.fill();
				}
			}
		}
		functions.forEach((fn, index) => {
			if (!fn.visible) return;
			const segments = plotSegments(curves[index] ?? [], view.ymin, view.ymax);
			ctx.strokeStyle = fn.color;
			ctx.lineWidth = 2.4;
			ctx.lineJoin = "round";
			for (const segment of segments) {
				if (segment.length < 2) continue;
				ctx.beginPath();
				segment.forEach((point, i) => {
					const x = xPx(point.x);
					const y = yPx(point.y);
					if (i === 0) ctx.moveTo(x, y);
					else ctx.lineTo(x, y);
				});
				ctx.stroke();
			}
		});
		for (const marker of markers) {
			ctx.fillStyle = marker.color;
			ctx.beginPath();
			ctx.arc(xPx(marker.x), yPx(marker.y), 5, 0, Math.PI * 2);
			ctx.fill();
		}
		if (traceX !== null) {
			ctx.strokeStyle = "#9a4510";
			ctx.setLineDash([4, 4]);
			ctx.beginPath();
			ctx.moveTo(xPx(traceX), 0);
			ctx.lineTo(xPx(traceX), height);
			ctx.stroke();
			ctx.setLineDash([]);
		}
	}, [
		bounds.a,
		bounds.b,
		curves,
		functions,
		leftFn,
		markers,
		shade,
		traceX,
		view
	]);
	function pointerView(clientX, clientY) {
		const canvas = canvasRef.current;
		if (!canvas) return null;
		const rect = canvas.getBoundingClientRect();
		return {
			x: view.xmin + (clientX - rect.left) / rect.width * (view.xmax - view.xmin),
			y: view.ymax - (clientY - rect.top) / rect.height * (view.ymax - view.ymin)
		};
	}
	function updateFunction(index, patch) {
		onFunctions(functions.map((fn, i) => i === index ? {
			...fn,
			...patch
		} : fn));
	}
	function runZeros() {
		if (!leftFn) {
			setNote("Vul eerst een functie in.");
			return;
		}
		const found = findZeros(leftFn.expression, view.xmin, view.xmax, angle);
		setMarkers(found.points.map((point) => ({
			...point,
			color: leftFn.color,
			label: "nulpunt"
		})));
		setNote(found.points.length ? found.points.map((point) => `(${plain(point.x)}, ${plain(point.y)})`).join(" · ") + " — " + found.note : found.note);
	}
	function runCuts() {
		if (!leftFn || !rightFn || leftFn.index === rightFn.index) {
			setNote("Kies twee verschillende functies.");
			return;
		}
		const found = findIntersections(leftFn.expression, rightFn.expression, view.xmin, view.xmax, angle);
		setMarkers(found.points.map((point) => ({
			...point,
			color: "#1c2b33",
			label: "snijpunt"
		})));
		setNote(found.points.length ? found.points.map((point) => `(${plain(point.x)}, ${plain(point.y)})`).join(" · ") + " — " + found.note : found.note);
	}
	function runExtrema() {
		if (!leftFn) return;
		const found = findExtrema(leftFn.expression, view.xmin, view.xmax, angle);
		setMarkers(found.points.map((point) => ({
			x: point.x,
			y: point.y,
			color: point.kind === "minimum" ? "#1F7A4D" : "#C2414A",
			label: point.kind
		})));
		setNote(found.points.length ? found.points.map((point) => `${point.kind} (${plain(point.x)}, ${plain(point.y)})`).join(" · ") + " — " + found.note : found.note);
	}
	function runDerivative() {
		if (!leftFn) return;
		const x = readNumber(at);
		if (x === null) {
			setNote("Vul een geldige x in.");
			return;
		}
		const slope = derivativeAt(leftFn.expression, x, angle);
		if (!slope.ok) {
			setNote(slope.error);
			return;
		}
		const point = evaluate(leftFn.expression, {
			angle,
			x
		});
		setMarkers([{
			x,
			y: point.ok ? point.value : 0,
			color: leftFn.color,
			label: "afgeleide"
		}]);
		setNote(`Afgeleide in x = ${plain(x)} is ongeveer ${formatNumber(slope.value)}. Dit is een numerieke benadering.`);
		onTrace(x);
	}
	function runIntegral() {
		if (!leftFn) return;
		const a = readNumber(bounds.a);
		const b = readNumber(bounds.b);
		if (a === null || b === null) {
			setNote("Vul twee grenzen in.");
			return;
		}
		const area = integrate(leftFn.expression, a, b, angle);
		if (!area.ok) {
			setNote(area.error);
			return;
		}
		if (area.unreliable) {
			setShade(false);
			setNote("Dit interval bevat een onderbreking. De integraal is dan niet betrouwbaar, dus er staat geen getal.");
			return;
		}
		setNote(`Integraal van ${plain(a)} tot ${plain(b)} is ongeveer ${formatNumber(area.value)}. Dit is een numerieke benadering.`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-hidden rounded-3xl border border-line bg-surface shadow-soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					className: "h-72 w-full touch-none bg-white sm:h-80 lg:h-[28rem]",
					"aria-label": "Grafiek. Sleep om te verschuiven. Tik om een x-waarde te lezen.",
					onPointerDown: (event) => {
						event.currentTarget.setPointerCapture(event.pointerId);
						drag.current = {
							x: event.clientX,
							y: event.clientY,
							view,
							moved: false
						};
					},
					onPointerMove: (event) => {
						const start = drag.current;
						if (!start) return;
						const dx = event.clientX - start.x;
						const dy = event.clientY - start.y;
						if (Math.abs(dx) + Math.abs(dy) > 3) start.moved = true;
						const rect = event.currentTarget.getBoundingClientRect();
						const spanX = start.view.xmax - start.view.xmin;
						const spanY = start.view.ymax - start.view.ymin;
						onView({
							xmin: start.view.xmin - dx / rect.width * spanX,
							xmax: start.view.xmax - dx / rect.width * spanX,
							ymin: start.view.ymin + dy / rect.height * spanY,
							ymax: start.view.ymax + dy / rect.height * spanY
						});
					},
					onPointerUp: (event) => {
						const start = drag.current;
						drag.current = null;
						if (start && !start.moved) {
							const point = pointerView(event.clientX, event.clientY);
							if (point) onTrace(point.x);
						}
					},
					onPointerCancel: () => {
						drag.current = null;
					}
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: tool,
						onClick: () => onView(zoom(view, .8)),
						children: "Inzoomen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: tool,
						onClick: () => onView(zoom(view, 1.25)),
						children: "Uitzoomen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: tool,
						onClick: () => onView({
							xmin: -10,
							xmax: 10,
							ymin: -10,
							ymax: 10
						}),
						children: "Standaardvenster"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "x min",
						value: view.xmin,
						onCommit: (xmin) => onView({
							...view,
							xmin
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "x max",
						value: view.xmax,
						onCommit: (xmax) => onView({
							...view,
							xmax
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "y min",
						value: view.ymin,
						onCommit: (ymin) => onView({
							...view,
							ymin
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "y max",
						value: view.ymax,
						onCommit: (ymax) => onView({
							...view,
							ymax
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-2",
				children: functions.map((fn, index) => {
					const problem = lintExpression(fn.expression);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": fn.visible,
							"aria-label": fn.visible ? `Functie ${index + 1} verbergen` : `Functie ${index + 1} tonen`,
							onClick: () => updateFunction(index, { visible: !fn.visible }),
							className: "mt-2 size-11 shrink-0 rounded-xl border border-line",
							style: {
								background: fn.visible ? fn.color : "transparent",
								boxShadow: `inset 0 0 0 3px ${fn.color}`
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-semibold text-muted",
									children: ["y", index + 1]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: fn.expression,
									onChange: (event) => updateFunction(index, { expression: event.target.value }),
									placeholder: "bijvoorbeeld x^2-4",
									className: field,
									"aria-label": `Functie y${index + 1}`
								}),
								problem ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 block text-sm text-danger",
									children: problem
								}) : null
							]
						})]
					}, fn.color);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl border border-line bg-surface p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold",
						children: "Onderzoek in het huidige venster"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
							label: "Functie",
							value: leftFn?.index ?? 0,
							options: active,
							onChange: setLeftIndex
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
							label: "Tweede functie",
							value: rightFn?.index ?? 0,
							options: active,
							onChange: setRightIndex
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: tool,
								onClick: runZeros,
								children: "Nulpunten"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: tool,
								onClick: runCuts,
								children: "Snijpunten"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: tool,
								onClick: runExtrema,
								children: "Min en max"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid gap-2 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs font-semibold text-muted",
							children: ["Afgeleide bij x", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-1 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: at,
									onChange: (event) => setAt(event.target.value),
									className: field,
									inputMode: "decimal"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: tool,
									onClick: runDerivative,
									children: "Bereken"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs font-semibold text-muted",
							children: ["Integraal van / tot", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-1 flex gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: bounds.a,
										onChange: (event) => setBounds({
											...bounds,
											a: event.target.value
										}),
										className: field,
										inputMode: "decimal",
										"aria-label": "Ondergrens"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: bounds.b,
										onChange: (event) => setBounds({
											...bounds,
											b: event.target.value
										}),
										className: field,
										inputMode: "decimal",
										"aria-label": "Bovengrens"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: tool,
										onClick: runIntegral,
										children: "Bereken"
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-3 flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: shade,
							onChange: (event) => setShade(event.target.checked),
							className: "size-5"
						}), "Toon het oppervlak tussen de grafiek en de x-as"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-ink",
						children: note
					})
				]
			})
		]
	});
}
function Field({ label, value, onCommit }) {
	const [text, setText] = (0, import_react.useState)(plain(value));
	(0, import_react.useEffect)(() => setText(plain(value)), [value]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "text-xs font-semibold text-muted",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			value: text,
			inputMode: "decimal",
			onChange: (event) => setText(event.target.value),
			onBlur: () => {
				const next = readNumber(text);
				if (next === null) setText(plain(value));
				else onCommit(next);
			},
			className: `${field} mt-1`
		})]
	});
}
function Select({ label, value, options, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "text-xs font-semibold text-muted",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			value,
			onChange: (event) => onChange(Number(event.target.value)),
			className: `${field} mt-1`,
			children: [options.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: 0,
				children: "Geen functie"
			}) : null, options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
				value: option.index,
				children: [
					"y",
					option.index + 1,
					": ",
					option.expression
				]
			}, option.index))]
		})]
	});
}
var field = "h-11 w-full min-w-0 rounded-xl border border-line bg-white px-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ihh-blue";
var tool = "h-11 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ihh-blue";
var CHECKS = [
	"Leerlingen melden zich eerst aan, vóór de iPad wordt afgeschermd. Houd het aanmelddomein open, ook Microsoft 365 als jullie dat gebruiken.",
	"In Jamf Teacher staat de juiste klas.",
	"Alleen de nodige app(s) en deze website zijn toegestaan, met een configuratie die je al getest hebt. Heel Klopt toelaten sluit mails en punten niet: dat doet Klopt zelf tijdens de toets.",
	"Op de toestellen is gecontroleerd dat de restricties echt aan staan.",
	"Na afloop beëindig ik de toets in Klopt én de restricties in Jamf Teacher. Dat zijn twee aparte stappen."
];
function errorText(error) {
	if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
	return "Er ging iets mis. Probeer opnieuw.";
}
function TeacherExamPanel() {
	const [home, setHome] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [title, setTitle] = (0, import_react.useState)("");
	const [classId, setClassId] = (0, import_react.useState)("");
	const [minutes, setMinutes] = (0, import_react.useState)(50);
	const [preset, setPreset] = (0, import_react.useState)("grafisch");
	const [checks, setChecks] = (0, import_react.useState)(CHECKS.map(() => false));
	const [preview, setPreview] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [confirmEnd, setConfirmEnd] = (0, import_react.useState)(null);
	function reload() {
		getExamHome().then((next) => {
			setHome(next);
			setFailed(false);
		}).catch(() => setFailed(true));
	}
	(0, import_react.useEffect)(() => {
		reload();
	}, []);
	(0, import_react.useEffect)(() => {
		if (!home?.active) return;
		const id = window.setInterval(reload, 5e3);
		return () => window.clearInterval(id);
	}, [home?.active?.id]);
	(0, import_react.useEffect)(() => {
		if (!classId) {
			setPreview(null);
			return;
		}
		let cancel = false;
		previewExamClass({ data: classId }).then((next) => {
			if (!cancel) setPreview(next);
		}).catch((caught) => {
			if (!cancel) {
				setPreview(null);
				setError(errorText(caught));
			}
		});
		return () => {
			cancel = true;
		};
	}, [classId]);
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "rounded-2xl border border-line bg-surface px-3 py-3 text-sm text-muted",
		children: "Toets starten is even niet beschikbaar. Vernieuw de pagina."
	});
	if (!home?.canTeach) return null;
	const past = home.active ? Date.parse(home.active.serverNow) > Date.parse(home.active.plannedEnd) : false;
	const ready = checks.every(Boolean) && title.trim().length >= 2 && Boolean(classId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-3xl border border-line bg-surface p-4 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: "Toets"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 max-w-2xl text-sm text-muted",
					children: "Leerlingen zien tijdens de toets alleen het rekentoestel in Klopt. Jamf Teacher schermt de iPad apart af. Klopt vergrendelt het toestel niet."
				})] }), !home.active && !open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					onClick: () => setOpen(true),
					children: "Toets starten"
				}) : null]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-danger",
				role: "alert",
				children: error
			}) : null,
			home.active ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							home.active.className,
							" · ",
							home.active.preset === "grafisch" ? "Grafisch" : "Wetenschappelijk",
							" · gepland tot ",
							plannedLabel(home.active.plannedEnd)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-2xl font-semibold tracking-wide",
						children: home.active.code
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: ["Leerlinglink: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-semibold",
							children: ["/toets/", home.active.code]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "De code vindt alleen de juiste toets. Ze vervangt geen aanmelding en geen controle van de klas. Aangesloten betekent dat Klopt die leerling recent zag, niet dat Jamf het toestel heeft vergrendeld."
					}),
					past ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm font-semibold",
						children: "De geplande tijd is voorbij. Leerlingen blijven geblokkeerd tot je de toets beëindigt."
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 divide-y divide-line rounded-2xl border border-line",
						children: home.active.people.map((person, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-3 px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: person.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold",
								children: person.label
							})]
						}, `${person.name}-${index}`))
					}),
					confirmEnd === home.active.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 rounded-2xl bg-ihh-blue-soft p-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Leerlingen kunnen daarna weer mails, punten en de rest van Klopt openen. De restricties in Jamf Teacher moet je apart opheffen." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								loading: busy,
								onClick: () => stop(home.active.id),
								children: "Toets nu beëindigen"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								onClick: () => setConfirmEnd(null),
								children: "Terug"
							})]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						className: "mt-3",
						variant: "outline",
						onClick: () => setConfirmEnd(home.active.id),
						children: "Toets beëindigen"
					})
				]
			}) : null,
			open && !home.active ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 grid gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					setBusy(true);
					setError(null);
					startExam({ data: {
						title,
						classId,
						durationMin: minutes,
						preset,
						ack: ready
					} }).then(() => {
						setOpen(false);
						reload();
					}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-semibold",
						children: ["Titel", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: title,
							onChange: (event) => setTitle(event.target.value),
							maxLength: 80,
							className: "mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-base font-normal",
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm font-semibold",
						children: ["Klas", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: classId,
							onChange: (event) => setClassId(event.target.value),
							className: "mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-base font-normal",
							required: true,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Kies een klas"
							}), home.classes.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: item.id,
								children: item.name
							}, item.id))]
						})]
					}),
					home.classes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Je staat bij geen open klas. Een beheerder koppelt je klas, of start zelf als beheerder."
					}) : null,
					preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-line p-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: preview.className
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 max-h-48 space-y-1 overflow-auto",
							children: preview.people.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								person.name,
								!person.account ? " — geen leerlingaccount, wordt niet geblokkeerd" : "",
								person.busy ? ` — zit al in «${person.busy}»` : ""
							] }, person.name))
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "text-sm font-semibold",
							children: "Geplande duur"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex flex-wrap gap-2",
							children: [
								30,
								50,
								100,
								120
							].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: `h-11 rounded-xl px-3 text-sm font-semibold ${minutes === value ? "bg-ihh-blue text-on-primary" : "bg-ihh-blue-soft"}`,
								onClick: () => setMinutes(value),
								children: [value, " min"]
							}, value))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: "Dit is een planning. De toets stopt niet vanzelf als de tijd om is, de klok wijzigt of de verbinding wegvalt."
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "text-sm font-semibold",
						children: "Rekentoestel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 grid gap-2 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresetButton, {
							active: preset === "wetenschappelijk",
							onClick: () => setPreset("wetenschappelijk"),
							title: "Wetenschappelijk",
							detail: "Rekenen, hoeken en geschiedenis van deze toets. Geen grafiek, tabel of statistiek."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresetButton, {
							active: preset === "grafisch",
							onClick: () => setPreset("grafisch"),
							title: "Grafisch",
							detail: "Ook grafiek, tabel, statistiek, afgeleide en integraal."
						})]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "grid gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "text-sm font-semibold",
							children: "Jamf School, vóór je start"
						}), CHECKS.map((line, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-start gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "mt-1 size-4",
								checked: checks[index],
								onChange: (event) => setChecks((current) => current.map((item, place) => place === index ? event.target.checked : item))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: line })]
						}, line))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Een onbeheerde browser kan Klopt niet volledig tegenhouden: andere sites, apps en eerder opgeslagen bestanden blijven bereikbaar tot Jamf ze afschermt. Al gelezen gegevens kan Klopt niet terughalen."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							loading: busy,
							disabled: !ready,
							children: "Start de toets"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => setOpen(false),
							children: "Annuleren"
						})]
					})
				]
			}) : null,
			home.recovery.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Andere lopende toetsen"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Herstel als een leerkracht wegvalt. Dit wordt genoteerd. Jamf hef je daarna apart op."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 grid gap-2",
						children: home.recovery.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								item.className,
								" · ",
								item.title,
								" · ",
								item.owner,
								" · ",
								item.code
							] }), confirmEnd === item.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								loading: busy,
								onClick: () => stop(item.id),
								children: "Bevestig beëindigen"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								onClick: () => setConfirmEnd(item.id),
								children: "Beëindigen"
							})]
						}, item.id))
					})
				]
			}) : null
		]
	});
	function stop(sessionId) {
		setBusy(true);
		setError(null);
		endExam({ data: {
			sessionId,
			admin: false
		} }).then(() => {
			setConfirmEnd(null);
			reload();
		}).catch((caught) => setError(errorText(caught))).finally(() => setBusy(false));
	}
}
function plannedLabel(iso) {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	return new Intl.DateTimeFormat("nl-BE", {
		timeZone: "Europe/Brussels",
		hour: "2-digit",
		minute: "2-digit",
		day: "numeric",
		month: "short"
	}).format(date);
}
function PresetButton({ active, title, detail, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		"aria-pressed": active,
		className: `rounded-2xl border px-3 py-3 text-left ${active ? "border-ihh-blue bg-ihh-blue-soft" : "border-line"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block text-sm font-semibold",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-1 block text-sm font-normal text-muted",
			children: detail
		})]
	});
}
function decimalOf(result) {
	return formatNumber(result.value);
}
function CalculatorPage() {
	const { user, isPending } = useCurrentUserState();
	const [calcOn, setCalcOn] = (0, import_react.useState)(null);
	const [allowed, setAllowed] = (0, import_react.useState)("unknown");
	const [body, setBody] = (0, import_react.useState)(emptyBody);
	const [revision, setRevision] = (0, import_react.useState)(0);
	const [status, setStatus] = (0, import_react.useState)("Opgeslagen");
	const [ready, setReady] = (0, import_react.useState)(false);
	const [result, setResult] = (0, import_react.useState)(null);
	const [ans, setAns] = (0, import_react.useState)(null);
	const [decimal, setDecimal] = (0, import_react.useState)(false);
	const [traceX, setTraceX] = (0, import_react.useState)(null);
	const [wide, setWide] = (0, import_react.useState)(false);
	const inputRef = (0, import_react.useRef)(null);
	const revisionRef = (0, import_react.useRef)(0);
	const userRef = (0, import_react.useRef)(user?.id ?? "");
	const pushRef = (0, import_react.useRef)(false);
	const seenRef = (0, import_react.useRef)(false);
	revisionRef.current = revision;
	userRef.current = user?.id ?? "";
	(0, import_react.useEffect)(() => {
		const query = window.matchMedia("(min-width: 1024px)");
		const sync = () => setWide(query.matches);
		sync();
		query.addEventListener("change", sync);
		return () => query.removeEventListener("change", sync);
	}, []);
	(0, import_react.useEffect)(() => {
		getSchoolSwitches().then((next) => setCalcOn(next.calculator)).catch(() => setCalcOn(false));
	}, []);
	(0, import_react.useEffect)(() => {
		if (isPending) return;
		if (!user) {
			setAllowed("no");
			return;
		}
		let cancel = false;
		getNavBar().then((bar) => {
			if (!cancel) setAllowed(bar.contact && !bar.staff ? "no" : "yes");
		}).catch(() => {
			if (!cancel) setAllowed("yes");
		});
		return () => {
			cancel = true;
		};
	}, [isPending, user]);
	(0, import_react.useEffect)(() => {
		if (allowed !== "yes" || !user) return;
		let cancel = false;
		const local = readLocal(user.id);
		getExamGate().then((gate) => {
			if (cancel) return;
			if (gate.locked && gate.code) {
				window.location.replace(`/toets/${gate.code}`);
				return;
			}
			return loadCalcWorkspace();
		}).then((server) => {
			if (cancel || !server) return;
			const picked = pickWorkspace({
				userId: user.id,
				server: server.body ? {
					revision: server.revision,
					updatedAt: server.updatedAt,
					body: server.body
				} : null,
				local
			});
			setBody(picked.workspace.body);
			setRevision(picked.workspace.revision);
			setAns(picked.workspace.body.history[0]?.answer ?? null);
			pushRef.current = picked.source === "local";
			seenRef.current = false;
			setReady(true);
			setStatus("Opgeslagen");
		}).catch(() => {
			if (cancel) return;
			if (local && !isBlank(local.body)) {
				setBody(local.body);
				setRevision(local.revision);
				setAns(local.body.history[0]?.answer ?? null);
			}
			setReady(true);
			setStatus("Tijdelijk niet verbonden");
		});
		return () => {
			cancel = true;
		};
	}, [allowed, user]);
	(0, import_react.useEffect)(() => {
		if (!ready || !userRef.current) return;
		const snapshot = body;
		const id = userRef.current;
		writeLocal(id, {
			revision: revisionRef.current,
			updatedAt: Date.now(),
			body: snapshot
		});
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
		const handle = window.setTimeout(() => {
			persist(snapshot);
		}, 2e3);
		return () => window.clearTimeout(handle);
	}, [body, ready]);
	async function persist(snapshot) {
		setStatus("Opslaan…");
		try {
			const saved = await saveCalcWorkspace({ data: {
				revision: revisionRef.current,
				body: snapshot
			} });
			if (saved.conflict && saved.body) {
				revisionRef.current = saved.revision;
				setRevision(saved.revision);
				setBody(saved.body);
				setAns(saved.body.history[0]?.answer ?? null);
				setStatus("Nieuwere versie geladen");
				return;
			}
			if (saved.ok && !saved.throttled) {
				revisionRef.current = saved.revision;
				setRevision(saved.revision);
				writeLocal(userRef.current, {
					revision: saved.revision,
					updatedAt: saved.updatedAt,
					body: snapshot
				});
			}
			setStatus("Opgeslagen");
		} catch {
			setStatus("Tijdelijk niet verbonden");
		}
	}
	function patch(next) {
		setBody((current) => ({
			...current,
			...next
		}));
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
	const showCalc = wide || body.tab === "rekenen";
	const showTable = body.tab === "tabel";
	const showStats = body.tab === "statistiek";
	const graphVisible = wide ? body.tab !== "tabel" && body.tab !== "statistiek" : body.tab === "grafiek";
	if (calcOn === false) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto max-w-lg px-4 py-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
			icon: Calculator,
			children: "Rekentoestel"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Dit staat uit voor de hele school. Een beheerder zet het aan onder Administratie, bij Beveiliging."
		})]
	}) });
	if (isPending || user && allowed === "unknown") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "px-4 py-8 text-sm text-muted",
		children: "Rekentoestel laden…"
	}) });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto max-w-lg px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
				icon: Calculator,
				children: "Rekentoestel"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Meld je aan met je schoolaccount. Het rekentoestel is voor leerlingen en leerkrachten."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: "mt-4 inline-flex h-11 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-white",
				children: "Aanmelden"
			})
		]
	}) });
	if (allowed === "no") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto max-w-lg px-4 py-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
			icon: Calculator,
			children: "Rekentoestel"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Dit onderdeel is voor leerlingen en leerkrachten. Ouderaccounts gebruiken het puntenboek en de berichten."
		})]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlatformShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex w-full max-w-6xl flex-col gap-3 px-3 py-3 sm:px-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherExamPanel, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadingMark, {
						icon: Calculator,
						className: "text-xl",
						children: "Rekentoestel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: status
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex rounded-2xl bg-white p-1 shadow-soft",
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: wide ? "hidden" : "grid grid-cols-4 gap-1 rounded-2xl bg-white p-1 shadow-soft",
				role: "tablist",
				children: [
					"rekenen",
					"grafiek",
					"tabel",
					"statistiek"
				].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "tab",
					"aria-selected": body.tab === tab,
					className: `inline-flex items-center justify-center gap-1 ${body.tab === tab ? tabOn : tabOff}`,
					onClick: () => patch({ tab }),
					children: [tab === "rekenen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calculator, {
						className: "size-4",
						"aria-hidden": true
					}) : tab === "grafiek" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartLine, {
						className: "size-4",
						"aria-hidden": true
					}) : tab === "tabel" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {
						className: "size-4",
						"aria-hidden": true
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sigma, {
						className: "size-4",
						"aria-hidden": true
					}), tabLabel[tab]]
				}, tab))
			}),
			wide ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 gap-1 rounded-2xl bg-white p-1 shadow-soft",
				role: "tablist",
				"aria-label": "Rechterpaneel",
				children: [
					"grafiek",
					"tabel",
					"statistiek"
				].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "tab",
					"aria-selected": body.tab === tab || tab === "grafiek" && body.tab === "rekenen",
					className: `inline-flex items-center justify-center gap-1 ${body.tab === tab || tab === "grafiek" && body.tab === "rekenen" ? tabOn : tabOff}`,
					onClick: () => patch({ tab }),
					children: [tab === "grafiek" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartLine, {
						className: "size-4",
						"aria-hidden": true
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {
						className: "size-4",
						"aria-hidden": true
					}), tabLabel[tab]]
				}, tab))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: wide ? "grid items-start gap-4 lg:grid-cols-[minmax(20rem,26rem)_minmax(0,1fr)]" : "flex flex-col gap-3",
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
										children: result ? result.ok ? decimal || !result.exact ? decimalOf(result) : result.display : result.error : " "
									}),
									result?.ok && result.exact ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-sm font-semibold text-ihh-blue",
										onClick: () => setDecimal((value) => !value),
										children: decimal ? "Toon breuk" : "Toon decimaal"
									}) : null,
									result?.ok && result.approximate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted",
										children: "Benadering. Een breuk uit gehele getallen blijft exact, een kommagetal niet."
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
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-muted",
								children: "−2^2 is −4. Met haakjes: (−2)^2. Komma is decimaal (3,14). Argumenten scheid je met een puntkomma: log(8; 2). 2x en 2(x+1) mogen zonder maalteken."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-sm font-semibold",
									children: "Vorige berekeningen"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-sm font-semibold text-ihh-blue",
									onClick: () => patch({ history: [] }),
									children: "Geschiedenis wissen"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-1 max-h-48 overflow-auto rounded-2xl border border-line bg-surface",
								children: [body.history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
									className: "px-3 py-3 text-sm text-muted",
									children: "Nog niets bewaard."
								}) : null, body.history.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "flex w-full items-baseline justify-between gap-3 px-3 py-2 text-left hover:bg-ihh-blue-soft",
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "rounded-2xl border border-line bg-surface px-3 py-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
						className: "cursor-pointer font-semibold",
						children: "Opslag, privacy en wat de server doet"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-muted",
						children: "Elke berekening gebeurt in je browser. De server bewaart alleen jouw gewone werkruimte: functies, venster, tabel en een beperkte geschiedenis. Tijdens een toets is dat een aparte, lege werkruimte. Na twee seconden stilte wordt er opgeslagen."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-muted",
						children: "Een toets sluit mails, punten en de rest van Klopt voor de deelnemers. Ze vergrendelt de iPad niet. Daarvoor blijft Jamf Teacher nodig. Technisch tellen we per uur alleen het aantal keer laden of opslaan. Geen formules. Die cijfers blijven 14 dagen."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "rounded-2xl border border-line bg-surface px-3 py-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "cursor-pointer font-semibold",
					children: "Nog niet in deze versie"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-muted",
					children: "Matrices, stelsels, kansrekenen, kansverdelingen, parametrische grafieken en polaire grafieken zijn nog niet gebouwd. Er zijn daar geen knoppen voor. Afgeleiden, integralen, nulpunten en regressie zijn numerieke benaderingen, geen exacte algebra."
				})]
			})
		]
	}) });
}
function TablePanel({ body, traceX, onTable, onTrace }) {
	const rows = Array.from({ length: 12 }, (_, index) => body.table.start + index * body.table.step);
	const columns = body.functions.map((fn, index) => ({
		...fn,
		index
	})).filter((fn) => fn.visible && fn.expression.trim());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "min-w-0 rounded-3xl border border-line bg-surface p-3 shadow-soft",
		"aria-label": "Tabel",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
					label: "Begin",
					value: body.table.start,
					onCommit: (start) => onTable({
						...body.table,
						start
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberField, {
					label: "Stap",
					value: body.table.step,
					onCommit: (step) => onTable({
						...body.table,
						step: step === 0 ? body.table.step : step
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[20rem] border-collapse text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "text-left text-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-2 py-2 font-semibold",
							children: "x"
						}), columns.map((fn) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
							className: "px-2 py-2 font-semibold",
							style: { color: fn.color },
							children: ["y", fn.index + 1]
						}, fn.color))]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: traceX !== null && Math.abs(traceX - x) < 1e-9 ? "bg-ihh-blue-soft" : "",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-2 py-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "h-11 font-semibold",
								onClick: () => onTrace(x),
								children: formatNumber(x)
							})
						}), columns.map((fn) => {
							const cell = evaluate(fn.expression, {
								angle: body.angle,
								x
							});
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-2 py-1",
								children: cell.ok ? cell.display : "niet bepaald"
							}, fn.color);
						})]
					}, x)) })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-muted",
				children: "Tik een x-waarde om die op de grafiek te volgen."
			})
		]
	});
}
function StatsPanel({ text, fit, onText, onFit }) {
	const parsed = parseData(text);
	const pairs = parsed.rows.filter((row) => row.y !== null);
	const single = parsed.rows.length > 0 && pairs.length !== parsed.rows.length;
	const values = single ? parsed.rows.map((row) => row.x) : pairs.map((row) => row.y);
	const summary = values.length ? summarize(values) : null;
	const line = !single && pairs.length >= 2 ? linearRegression(pairs) : null;
	const quad = !single && pairs.length >= 3 ? quadraticRegression(pairs) : null;
	const canvasRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas || single || pairs.length === 0) return;
		const rect = canvas.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.floor(rect.width * dpr);
		canvas.height = Math.floor(rect.height * dpr);
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, rect.width, rect.height);
		const xs = pairs.map((point) => point.x);
		const ys = pairs.map((point) => point.y);
		const xmin = Math.min(...xs);
		const xmax = Math.max(...xs);
		const ymin = Math.min(...ys);
		const ymax = Math.max(...ys);
		const padX = xmin === xmax ? 1 : (xmax - xmin) * .1;
		const padY = ymin === ymax ? 1 : (ymax - ymin) * .1;
		const x0 = xmin - padX;
		const x1 = xmax + padX;
		const y0 = ymin - padY;
		const y1 = ymax + padY;
		const px = (x) => (x - x0) / (x1 - x0) * rect.width;
		const py = (y) => rect.height - (y - y0) / (y1 - y0) * rect.height;
		ctx.strokeStyle = "#d5e2e8";
		ctx.strokeRect(.5, .5, rect.width - 1, rect.height - 1);
		if (fit === "line" && line && !("error" in line)) {
			ctx.strokeStyle = "#327E9E";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(px(x0), py(line.a * x0 + line.b));
			ctx.lineTo(px(x1), py(line.a * x1 + line.b));
			ctx.stroke();
		}
		if (fit === "quad" && quad && !("error" in quad)) {
			ctx.strokeStyle = "#F08B33";
			ctx.lineWidth = 2;
			ctx.beginPath();
			for (let i = 0; i <= 40; i += 1) {
				const x = x0 + (x1 - x0) * i / 40;
				const y = quad.a * x * x + quad.b * x + quad.c;
				if (i === 0) ctx.moveTo(px(x), py(y));
				else ctx.lineTo(px(x), py(y));
			}
			ctx.stroke();
		}
		ctx.fillStyle = "#1c2b33";
		for (const point of pairs) {
			ctx.beginPath();
			ctx.arc(px(point.x), py(point.y), 4, 0, Math.PI * 2);
			ctx.fill();
		}
	}, [
		fit,
		line,
		pairs,
		quad,
		single
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "min-w-0 rounded-3xl border border-line bg-surface p-3 shadow-soft",
		"aria-label": "Statistiek",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm font-semibold",
				children: ["Gegevens", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: text,
					onChange: (event) => onText(event.target.value),
					rows: 6,
					placeholder: "1 3\n2 5\n3 7",
					className: "mt-1 w-full rounded-2xl border border-line p-3 text-base font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ihh-blue"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: "Eén getal per regel, of x en y gescheiden door een spatie of puntkomma. Een komma is een decimaalteken."
			}),
			parsed.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-danger",
				role: "alert",
				children: parsed.error
			}) : null,
			summary && !("error" in summary) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Aantal",
						value: String(summary.n)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Gemiddelde",
						value: formatNumber(summary.mean)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Mediaan",
						value: formatNumber(summary.median)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Minimum",
						value: formatNumber(summary.min)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Maximum",
						value: formatNumber(summary.max)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Standaardafwijking populatie (σ)",
						value: formatNumber(summary.population)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Standaardafwijking steekproef (s)",
						value: summary.sample === null ? "minstens 2 getallen" : formatNumber(summary.sample)
					})
				]
			}) : null,
			!single && pairs.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					className: "mt-3 h-52 w-full rounded-2xl border border-line",
					"aria-label": "Spreidingsdiagram"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: fit === "line" ? tabOn : tabOff,
						onClick: () => onFit(fit === "line" ? "none" : "line"),
						children: "Lineaire regressie"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: fit === "quad" ? tabOn : tabOff,
						onClick: () => onFit(fit === "quad" ? "none" : "quad"),
						children: "Kwadratische regressie"
					})]
				}),
				fit === "line" && line && !("error" in line) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm",
					children: [
						"y = ",
						formatNumber(line.a),
						"x + ",
						formatNumber(line.b)
					]
				}) : null,
				fit === "line" && line && "error" in line ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-danger",
					children: line.error
				}) : null,
				fit === "quad" && quad && !("error" in quad) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm",
					children: [
						"y = ",
						formatNumber(quad.a),
						"x² + ",
						formatNumber(quad.b),
						"x + ",
						formatNumber(quad.c)
					]
				}) : null,
				fit === "quad" && quad && "error" in quad ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-danger",
					children: quad.error
				}) : null
			] }) : null
		]
	});
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl bg-chip px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "font-semibold",
			children: value
		})]
	});
}
function NumberField({ label, value, onCommit }) {
	const [text, setText] = (0, import_react.useState)(String(value).replace(".", ","));
	(0, import_react.useEffect)(() => setText(formatNumber(value)), [value]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "text-xs font-semibold text-muted",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			value: text,
			inputMode: "decimal",
			onChange: (event) => setText(event.target.value),
			onBlur: () => {
				const next = Number(text.replace(",", "."));
				if (Number.isFinite(next)) onCommit(next);
			},
			className: "mt-1 h-11 w-full rounded-xl border border-line px-3 text-base text-ink"
		})]
	});
}
function ModeButton({ active, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-pressed": active,
		onClick,
		className: `h-11 rounded-xl px-3 text-sm font-semibold ${active ? "bg-ihh-blue text-white" : "text-ink"}`,
		children
	});
}
function Key({ label, aria, tone, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": aria,
		onClick,
		className: `h-12 rounded-xl border border-line text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ihh-blue ${tone === "eq" ? "bg-ihh-orange text-ink" : tone === "op" ? "bg-ihh-blue-soft" : "bg-white"}`,
		children: label
	});
}
var fnKeys = [
	{
		label: "sin",
		insert: "sin(",
		aria: "sinus"
	},
	{
		label: "cos",
		insert: "cos(",
		aria: "cosinus"
	},
	{
		label: "tan",
		insert: "tan(",
		aria: "tangens"
	},
	{
		label: "ln",
		insert: "ln(",
		aria: "natuurlijke logaritme"
	},
	{
		label: "log",
		insert: "log(",
		aria: "logaritme, grondtal 10"
	},
	{
		label: "sin⁻¹",
		insert: "asin(",
		aria: "boogsinus"
	},
	{
		label: "cos⁻¹",
		insert: "acos(",
		aria: "boogcosinus"
	},
	{
		label: "tan⁻¹",
		insert: "atan(",
		aria: "boogtangens"
	},
	{
		label: "√",
		insert: "wortel(",
		aria: "vierkantswortel"
	},
	{
		label: "xʸ",
		insert: "^",
		aria: "macht"
	},
	{
		label: "(",
		insert: "(",
		aria: "haakje openen"
	},
	{
		label: ")",
		insert: ")",
		aria: "haakje sluiten"
	},
	{
		label: "|x|",
		insert: "abs(",
		aria: "absolute waarde"
	},
	{
		label: "π",
		insert: "pi",
		aria: "pi"
	},
	{
		label: "e",
		insert: "e",
		aria: "getal e"
	}
];
var numKeys = [
	{
		label: "7",
		insert: "7",
		aria: "7"
	},
	{
		label: "8",
		insert: "8",
		aria: "8"
	},
	{
		label: "9",
		insert: "9",
		aria: "9"
	},
	{
		label: "÷",
		insert: "/",
		aria: "delen",
		tone: "op"
	},
	{
		label: "4",
		insert: "4",
		aria: "4"
	},
	{
		label: "5",
		insert: "5",
		aria: "5"
	},
	{
		label: "6",
		insert: "6",
		aria: "6"
	},
	{
		label: "×",
		insert: "*",
		aria: "maal",
		tone: "op"
	},
	{
		label: "1",
		insert: "1",
		aria: "1"
	},
	{
		label: "2",
		insert: "2",
		aria: "2"
	},
	{
		label: "3",
		insert: "3",
		aria: "3"
	},
	{
		label: "−",
		insert: "-",
		aria: "min",
		tone: "op"
	},
	{
		label: "0",
		insert: "0",
		aria: "0"
	},
	{
		label: ",",
		insert: ",",
		aria: "decimale komma"
	},
	{
		label: "x",
		insert: "x",
		aria: "variabele x"
	},
	{
		label: "+",
		insert: "+",
		aria: "plus",
		tone: "op"
	},
	{
		label: "⌫",
		insert: "back",
		aria: "teken wissen"
	},
	{
		label: "C",
		insert: "clear",
		aria: "invoer wissen"
	},
	{
		label: "ans",
		insert: "ans",
		aria: "vorig antwoord"
	},
	{
		label: "=",
		insert: "=",
		aria: "bereken",
		tone: "eq"
	}
];
var tabLabel = {
	rekenen: "Rekenen",
	grafiek: "Grafiek",
	tabel: "Tabel",
	statistiek: "Statistiek"
};
var tabOn = "h-11 rounded-xl bg-ihh-blue text-sm font-semibold text-on-primary";
var tabOff = "h-11 rounded-xl text-sm font-semibold text-ink";
function readLocal(userId) {
	try {
		const raw = localStorage.getItem(localKey(userId));
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!parsed || parsed.userId !== userId) return null;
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
function writeLocal(userId, workspace) {
	if (!userId) return;
	try {
		localStorage.setItem(localKey(userId), JSON.stringify({
			...workspace,
			userId
		}));
	} catch {}
}
//#endregion
export { StatsPanel as a, fnKeys as c, tabLabel as d, tabOff as f, ModeButton as i, formatNumber as l, GraphPanel as n, TablePanel as o, tabOn as p, Key as r, evaluate as s, CalculatorPage as t, numKeys as u };

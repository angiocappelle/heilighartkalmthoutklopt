/**
 * Wetenschappelijke rekenkern voor Klopt.
 *
 * Keuze: eigen parser, geen externe bibliotheek. In dit project zaten geen
 * mathjs, decimal.js of vergelijkbare pakketten. mathjs (Apache-2.0) is
 * onderhouden, maar biedt een veel ruimere evaluatie-oppervlakte dan een
 * rekentoestel nodig heeft. Een smalle parser houdt de toegestane bewerkingen
 * expliciet en gebruikt geen eval of new Function.
 *
 * Voorrang: machten binden sterker dan een unaire min. Daardoor is -2^2 = -4
 * en (-2)^2 = 4. Machten zijn rechts-associatief: 2^3^2 = 2^(3^2) = 512.
 * Een komma tussen cijfers is een decimaalteken (3,14). Argumenten scheid je
 * met een puntkomma: log(8; 2). 2x en 2(x+1) zijn vermenigvuldigingen.
 * Een kommagetal is een benadering. Een breuk uit gehele getallen blijft exact
 * zolang de tussenstappen in breuken blijven.
 */

export type AngleMode = "deg" | "rad";

export type Exact = { n: string; d: string };

export type Answer = { value: number; exact: Exact | null };

export type EvalOk = {
  ok: true;
  value: number;
  exact: Exact | null;
  display: string;
  approximate: boolean;
};

export type EvalFail = { ok: false; error: string };

export type EvalResult = EvalOk | EvalFail;

export type EvalContext = {
  angle?: AngleMode;
  x?: number;
  ans?: Answer | null;
};

const MAX_LENGTH = 400;
const FUNCTIONS = new Set([
  "sin", "cos", "tan", "asin", "acos", "atan",
  "arcsin", "arccos", "arctan",
  "sqrt", "wortel", "cbrt", "abs", "ln", "log", "exp",
]);

class Fail extends Error {}

type Tok =
  | { k: "num"; v: string; exact: boolean }
  | { k: "id"; v: string }
  | { k: "op"; v: "+" | "-" | "*" | "/" | "^" }
  | { k: "lp" }
  | { k: "rp" }
  | { k: "semi" }
  | { k: "fact" }
  | { k: "bar" }
  | { k: "sqrt" };

type Expr =
  | { k: "num"; v: string; exact: boolean }
  | { k: "var"; name: string }
  | { k: "unary"; op: "+" | "-"; a: Expr }
  | { k: "bin"; op: "+" | "-" | "*" | "/" | "^"; a: Expr; b: Expr }
  | { k: "call"; name: string; args: Expr[] }
  | { k: "fact"; a: Expr }
  | { k: "abs"; a: Expr };

type Val = { n: bigint; d: bigint } | { a: number };

function fail(message: string): never {
  throw new Fail(message);
}

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0n ? 1n : x;
}

function isExact(v: Val): v is { n: bigint; d: bigint } {
  return "n" in v;
}

function frac(n: bigint, d: bigint): Val {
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
  return { n, d };
}

function num(v: Val): number {
  if (isExact(v)) return Number(v.n) / Number(v.d);
  return v.a;
}

function asExact(v: Val): Exact | null {
  if (!isExact(v)) return null;
  return { n: v.n.toString(), d: v.d.toString() };
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "niet bepaald";
  if (Object.is(value, -0) || value === 0) return "0";
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1e10 || abs < 1e-6) {
    const exp = Math.floor(Math.log10(abs));
    const mant = abs / 10 ** exp;
    const body = trimNumber(mant, 8);
    return `${sign}${body.replace(".", ",")}×10^${exp}`;
  }
  return `${sign}${trimNumber(abs, 12).replace(".", ",")}`;
}

function trimNumber(value: number, digits: number): string {
  const text = value.toPrecision(digits);
  if (text.includes("e") || text.includes("E")) {
    const n = Number(text);
    return String(n);
  }
  if (!text.includes(".")) return text;
  return text.replace(/0+$/, "").replace(/\.$/, "");
}

export function formatAnswer(exact: Exact | null, value: number): string {
  if (exact) {
    if (exact.d === "1") return exact.n;
    return `${exact.n}/${exact.d}`;
  }
  return formatNumber(value);
}

function tokenize(input: string): Tok[] {
  const src = input.normalize("NFKC");
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === " " || ch === "\n" || ch === "\t") {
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
      out.push({ k: "op", v: ch === "+" ? "+" : "-" });
      i += 1;
      continue;
    }
    if (ch === "*" || ch === "×" || ch === "·") {
      out.push({ k: "op", v: "*" });
      i += 1;
      continue;
    }
    if (ch === "/" || ch === "÷" || ch === ":") {
      out.push({ k: "op", v: "/" });
      i += 1;
      continue;
    }
    if (ch === "^") {
      out.push({ k: "op", v: "^" });
      i += 1;
      continue;
    }
    if (ch === ",") {
      const prev = src[i - 1];
      const next = src[i + 1];
      if (prev && next && /\d/.test(prev) && /\d/.test(next)) {
        fail("Een komma hoort bij het getal. Schrijf 3,14 zonder spatie.");
      }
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
        } else if (!sawDigit) {
          fail(mark === "," ? "Een komma hoort tussen cijfers, zoals 3,14." : "Een punt hoort tussen cijfers, zoals 3.14.");
        }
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
        } else {
          i = e;
        }
      }
      const raw = src.slice(start, i).replace(",", ".");
      const value = Number(raw);
      if (!Number.isFinite(value)) fail("Dat getal is te groot of niet geldig.");
      out.push({ k: "num", v: raw, exact });
      continue;
    }
    if (/[A-Za-zπ]/.test(ch) || ch === "π") {
      if (ch === "π") {
        out.push({ k: "id", v: "pi" });
        i += 1;
        continue;
      }
      const start = i;
      i += 1;
      while (i < src.length && /[A-Za-z]/.test(src[i])) i += 1;
      out.push({ k: "id", v: src.slice(start, i).toLowerCase() });
      continue;
    }
    fail(`Het teken “${ch}” hoort niet in een berekening.`);
  }
  return out;
}

class Parser {
  private i = 0;
  private toks: Tok[];
  constructor(toks: Tok[]) {
    this.toks = toks;
  }

  parse(): Expr {
    if (this.toks.length === 0) fail("Typ een berekening.");
    const expr = this.parseSum();
    if (this.i < this.toks.length) fail("Er staat nog iets na de berekening.");
    return expr;
  }

  private peek(): Tok | undefined {
    return this.toks[this.i];
  }

  private parseSum(): Expr {
    let left = this.parseTerm();
    for (;;) {
      const tok = this.peek();
      if (!tok || tok.k !== "op" || (tok.v !== "+" && tok.v !== "-")) break;
      this.i += 1;
      left = { k: "bin", op: tok.v, a: left, b: this.parseTerm() };
    }
    return left;
  }

  private parseTerm(): Expr {
    let left = this.parsePow();
    for (;;) {
      const tok = this.peek();
      if (tok && tok.k === "op" && (tok.v === "*" || tok.v === "/")) {
        this.i += 1;
        left = { k: "bin", op: tok.v, a: left, b: this.parsePow() };
        continue;
      }
      if (tok && (tok.k === "num" || tok.k === "id" || tok.k === "lp" || tok.k === "bar" || tok.k === "sqrt")) {
        left = { k: "bin", op: "*", a: left, b: this.parsePow() };
        continue;
      }
      break;
    }
    return left;
  }

  private parsePow(): Expr {
    const tok = this.peek();
    if (tok && tok.k === "op" && (tok.v === "+" || tok.v === "-")) {
      this.i += 1;
      return { k: "unary", op: tok.v, a: this.parsePow() };
    }
    if (tok && tok.k === "sqrt") {
      this.i += 1;
      return { k: "call", name: "sqrt", args: [this.parsePow()] };
    }
    const base = this.parsePostfix();
    const next = this.peek();
    if (next && next.k === "op" && next.v === "^") {
      this.i += 1;
      return { k: "bin", op: "^", a: base, b: this.parsePow() };
    }
    return base;
  }

  private parsePostfix(): Expr {
    let expr = this.parsePrimary();
    while (this.peek()?.k === "fact") {
      this.i += 1;
      expr = { k: "fact", a: expr };
    }
    return expr;
  }

  private parsePrimary(): Expr {
    const tok = this.peek();
    if (!tok) fail("Deze invoer is onvolledig.");
    if (tok.k === "num") {
      this.i += 1;
      return { k: "num", v: tok.v, exact: tok.exact };
    }
    if (tok.k === "id") {
      this.i += 1;
      const next = this.peek();
      if (next?.k === "lp") {
        if (!FUNCTIONS.has(tok.v)) fail(`Onbekende functie “${tok.v}”. Gebruik sin, cos, tan, ln, log, wortel of abs.`);
        return { k: "call", name: tok.v, args: this.parseArgs() };
      }
      return { k: "var", name: tok.v };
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
      return { k: "abs", a: inner };
    }
    if (tok.k === "sqrt") {
      this.i += 1;
      return { k: "call", name: "sqrt", args: [this.parsePow()] };
    }
    fail("Deze invoer is onvolledig.");
  }

  private parseArgs(): Expr[] {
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
}

type Runtime = { angle: AngleMode; x?: number; ans?: Answer | null; steps: number };

function evalExpr(expr: Expr, rt: Runtime): Val {
  rt.steps += 1;
  if (rt.steps > 4000) fail("Deze berekening is te lang.");
  switch (expr.k) {
    case "num": {
      if (expr.exact && /^-?\d+$/.test(expr.v)) return frac(BigInt(expr.v), 1n);
      const value = Number(expr.v);
      if (!Number.isFinite(value)) fail("Dat getal is te groot.");
      return { a: value };
    }
    case "var":
      return evalName(expr.name, rt);
    case "unary": {
      const inner = evalExpr(expr.a, rt);
      if (expr.op === "+") return inner;
      if (isExact(inner)) return frac(-inner.n, inner.d);
      return { a: -inner.a };
    }
    case "bin":
      return evalBin(expr.op, evalExpr(expr.a, rt), evalExpr(expr.b, rt));
    case "call":
      return evalCall(expr.name, expr.args.map((arg) => evalExpr(arg, rt)), rt);
    case "fact":
      return factorial(evalExpr(expr.a, rt));
    case "abs":
      return absolute(evalExpr(expr.a, rt));
    default:
      fail("Deze invoer is onvolledig.");
  }
}

function evalName(name: string, rt: Runtime): Val {
  if (name === "pi") return { a: Math.PI };
  if (name === "e") return { a: Math.E };
  if (name === "ans") {
    if (!rt.ans) fail("Er is nog geen vorig antwoord.");
    if (rt.ans.exact) return frac(BigInt(rt.ans.exact.n), BigInt(rt.ans.exact.d));
    return { a: rt.ans.value };
  }
  if (name === "x") {
    if (rt.x === undefined || !Number.isFinite(rt.x)) fail("x heeft hier nog geen waarde. Zet de functie bij Grafiek, of vul een getal in.");
    return { a: rt.x };
  }
  fail(`Onbekende naam “${name}”. Gebruik x, pi, e of ans.`);
}

function evalBin(op: "+" | "-" | "*" | "/" | "^", left: Val, right: Val): Val {
  if (op === "+") return add(left, right);
  if (op === "-") return sub(left, right);
  if (op === "*") return mul(left, right);
  if (op === "/") return div(left, right);
  return power(left, right);
}

function add(a: Val, b: Val): Val {
  if (isExact(a) && isExact(b)) return frac(a.n * b.d + b.n * a.d, a.d * b.d);
  return approx(num(a) + num(b));
}

function sub(a: Val, b: Val): Val {
  if (isExact(a) && isExact(b)) return frac(a.n * b.d - b.n * a.d, a.d * b.d);
  return approx(num(a) - num(b));
}

function mul(a: Val, b: Val): Val {
  if (isExact(a) && isExact(b)) return frac(a.n * b.n, a.d * b.d);
  return approx(num(a) * num(b));
}

function div(a: Val, b: Val): Val {
  if (isExact(b) && b.n === 0n) fail("Delen door nul kan niet.");
  if (!isExact(b) && b.a === 0) fail("Delen door nul kan niet.");
  if (isExact(a) && isExact(b)) return frac(a.n * b.d, a.d * b.n);
  return approx(num(a) / num(b));
}

function approx(value: number): Val {
  if (!Number.isFinite(value)) fail("De uitkomst is te groot of niet bepaald.");
  return { a: value };
}

function power(base: Val, exp: Val): Val {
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
    if (isExact(exp) && exp.d % 2n === 1n && exp.d <= 21n) {
      const root = nthRoot(a, Number(exp.d));
      const raised = root ** Number(exp.n);
      return approx(raised);
    }
    fail("Deze macht is hier niet bepaald voor een negatief grondtal.");
  }
  if (Math.abs(b) > 10000) fail("Die macht is te groot.");
  return approx(a ** b);
}

function nthRoot(value: number, root: number): number {
  const sign = value < 0 ? -1 : 1;
  return sign * Math.abs(value) ** (1 / root);
}

function absolute(v: Val): Val {
  if (isExact(v)) return frac(v.n < 0n ? -v.n : v.n, v.d);
  return { a: Math.abs(v.a) };
}

function isPerfectSquare(n: bigint): bigint | null {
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

function squareRoot(v: Val): Val {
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

function factorial(v: Val): Val {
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

function need(args: Val[], count: number, name: string): Val[] {
  if (args.length !== count) fail(`${name} verwacht ${count} ${count === 1 ? "getal" : "getallen"}.`);
  return args;
}

function toRad(value: number, angle: AngleMode): number {
  return angle === "deg" ? (value * Math.PI) / 180 : value;
}

function fromRad(value: number, angle: AngleMode): number {
  return angle === "deg" ? (value * 180) / Math.PI : value;
}

function evalCall(name: string, args: Val[], rt: Runtime): Val {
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
      const c = Math.cos(rad);
      if (Math.abs(c) < 1e-12) fail("Tangens is hier niet bepaald.");
      return approx(Math.tan(rad));
    }
    return approx(name === "sin" ? Math.sin(rad) : Math.cos(rad));
  }
  if (name === "asin" || name === "arcsin" || name === "acos" || name === "arccos") {
    if (value < -1 || value > 1) fail("Die inverse is alleen bepaald tussen -1 en 1.");
    const rad = name.startsWith("asin") || name === "arcsin" ? Math.asin(value) : Math.acos(value);
    return approx(fromRad(rad, rt.angle));
  }
  if (name === "atan" || name === "arctan") return approx(fromRad(Math.atan(value), rt.angle));
  fail(`Onbekende functie “${name}”.`);
}

export function evaluate(input: string, ctx: EvalContext = {}): EvalResult {
  try {
    const text = input.trim();
    if (!text) return { ok: false, error: "Typ een berekening." };
    if (text.length > MAX_LENGTH) return { ok: false, error: "Die invoer is te lang. Houd het onder 400 tekens." };
    const expr = new Parser(tokenize(text)).parse();
    const value = evalExpr(expr, { angle: ctx.angle ?? "deg", x: ctx.x, ans: ctx.ans, steps: 0 });
    const numeric = num(value);
    if (!Number.isFinite(numeric)) return { ok: false, error: "De uitkomst is niet bepaald." };
    const exact = asExact(value);
    return {
      ok: true,
      value: numeric,
      exact,
      display: formatAnswer(exact, numeric),
      approximate: exact === null,
    };
  } catch (error) {
    if (error instanceof Fail) return { ok: false, error: error.message };
    return { ok: false, error: "Deze berekening lukt niet." };
  }
}

export function lintExpression(input: string): string | null {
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

import { Calculator, ChartLine, Sigma, Table2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { HeadingMark } from "@/components/ui/heading";
import { useEffect, useRef, useState } from "react";
import { linearRegression, parseData, quadraticRegression, summarize } from "@/features/calculator/analyze";
import { loadCalcWorkspace, saveCalcWorkspace } from "@/features/calculator/api";
import { getSchoolSwitches } from "@/features/school/switches";
import { evaluate, formatNumber, type Answer, type EvalResult } from "@/features/calculator/engine";
import { GraphPanel } from "@/features/calculator/graph";
import { clampView, emptyBody, isBlank, localKey, pickWorkspace, sanitizeBody, type CalcBody, type CalcTab, type StoredWorkspace } from "@/features/calculator/model";
import { TeacherExamPanel } from "@/features/exam/teacher-panel";
import { getExamGate } from "@/features/exam/api";
import { getNavBar } from "@/features/platform/nav-api";
import { PlatformShell } from "@/features/platform/shell";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

type SaveState = "Opgeslagen" | "Opslaan…" | "Tijdelijk niet verbonden" | "Nieuwere versie geladen";

function decimalOf(result: Extract<EvalResult, { ok: true }>): string {
  return formatNumber(result.value);
}

export function CalculatorPage() {
  const { user, isPending } = useCurrentUserState();
  const [calcOn, setCalcOn] = useState<boolean | null>(null);
  const [allowed, setAllowed] = useState<"unknown" | "yes" | "no">("unknown");
  const [body, setBody] = useState<CalcBody>(emptyBody);
  const [revision, setRevision] = useState(0);
  const [status, setStatus] = useState<SaveState>("Opgeslagen");
  const [ready, setReady] = useState(false);
  const [result, setResult] = useState<EvalResult | null>(null);
  const [ans, setAns] = useState<Answer | null>(null);
  const [decimal, setDecimal] = useState(false);
  const [traceX, setTraceX] = useState<number | null>(null);
  const [wide, setWide] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const revisionRef = useRef(0);
  const userRef = useRef(user?.id ?? "");
  const pushRef = useRef(false);
  const seenRef = useRef(false);
  revisionRef.current = revision;
  userRef.current = user?.id ?? "";

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    getSchoolSwitches().then((next) => setCalcOn(next.calculator)).catch(() => setCalcOn(false));
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      setAllowed("no");
      return;
    }
    let cancel = false;
    getNavBar()
      .then((bar) => {
        if (!cancel) setAllowed(bar.contact && !bar.staff ? "no" : "yes");
      })
      .catch(() => {
        if (!cancel) setAllowed("yes");
      });
    return () => {
      cancel = true;
    };
  }, [isPending, user]);

  useEffect(() => {
    if (allowed !== "yes" || !user) return;
    let cancel = false;
    const local = readLocal(user.id);
    getExamGate()
      .then((gate) => {
        if (cancel) return;
        if (gate.locked && gate.code) {
          window.location.replace(`/toets/${gate.code}`);
          return;
        }
        return loadCalcWorkspace();
      })
      .then((server) => {
        if (cancel || !server) return;
        const picked = pickWorkspace({
          userId: user.id,
          server: server.body ? { revision: server.revision, updatedAt: server.updatedAt, body: server.body } : null,
          local,
        });
        setBody(picked.workspace.body);
        setRevision(picked.workspace.revision);
        setAns(picked.workspace.body.history[0]?.answer ?? null);
        pushRef.current = picked.source === "local";
        seenRef.current = false;
        setReady(true);
        setStatus("Opgeslagen");
      })
      .catch(() => {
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

  useEffect(() => {
    if (!ready || !userRef.current) return;
    const snapshot = body;
    const id = userRef.current;
    writeLocal(id, { revision: revisionRef.current, updatedAt: Date.now(), body: snapshot });
    if (pushRef.current) {
      pushRef.current = false;
      seenRef.current = true;
      void persist(snapshot);
      return;
    }
    if (!seenRef.current) {
      seenRef.current = true;
      return;
    }
    const handle = window.setTimeout(() => {
      void persist(snapshot);
    }, 2000);
    return () => window.clearTimeout(handle);
  }, [body, ready]);

  async function persist(snapshot: CalcBody) {
    setStatus("Opslaan…");
    try {
      const saved = await saveCalcWorkspace({ data: { revision: revisionRef.current, body: snapshot } });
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
        writeLocal(userRef.current, { revision: saved.revision, updatedAt: saved.updatedAt, body: snapshot });
      }
      setStatus("Opgeslagen");
    } catch {
      setStatus("Tijdelijk niet verbonden");
    }
  }

  function patch(next: Partial<CalcBody>) {
    setBody((current) => ({ ...current, ...next }));
  }

  function insert(chunk: string) {
    const field = inputRef.current;
    const start = field?.selectionStart ?? body.expression.length;
    const end = field?.selectionEnd ?? start;
    const expression = body.expression.slice(0, start) + chunk + body.expression.slice(end);
    patch({ expression });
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
      const expression = body.expression.slice(0, start) + body.expression.slice(end);
      patch({ expression });
      window.requestAnimationFrame(() => field?.setSelectionRange(start, start));
      return;
    }
    if (start === 0) return;
    const expression = body.expression.slice(0, start - 1) + body.expression.slice(end);
    patch({ expression });
    window.requestAnimationFrame(() => field?.setSelectionRange(start - 1, start - 1));
  }

  function calculate() {
    const next = evaluate(body.expression, { angle: body.angle, ans });
    setResult(next);
    setDecimal(false);
    if (!next.ok) return;
    const answer = { value: next.value, exact: next.exact };
    setAns(answer);
    patch({
      history: [{ expression: body.expression, display: next.display, approximate: next.approximate, answer }, ...body.history].slice(0, 40),
    });
  }

  const showCalc = wide || body.tab === "rekenen";
  const showTable = body.tab === "tabel";
  const showStats = body.tab === "statistiek";
  const graphVisible = wide ? body.tab !== "tabel" && body.tab !== "statistiek" : body.tab === "grafiek";

  if (calcOn === false) {
    return (
      <PlatformShell>
        <section className="mx-auto max-w-lg px-4 py-10">
          <HeadingMark icon={Calculator}>Rekentoestel</HeadingMark>
          <p className="mt-2 text-sm text-muted">Dit staat uit voor de hele school. Een beheerder zet het aan onder Administratie, bij Beveiliging.</p>
        </section>
      </PlatformShell>
    );
  }

  if (isPending || (user && allowed === "unknown")) {
    return (
      <PlatformShell>
        <p className="px-4 py-8 text-sm text-muted">Rekentoestel laden…</p>
      </PlatformShell>
    );
  }
  if (!user) {
    return (
      <PlatformShell>
        <section className="mx-auto max-w-lg px-4 py-10">
          <HeadingMark icon={Calculator}>Rekentoestel</HeadingMark>
          <p className="mt-2 text-sm text-muted">Meld je aan met je schoolaccount. Het rekentoestel is voor leerlingen en leerkrachten.</p>
          <Link to="/login" className="mt-4 inline-flex h-11 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-white">Aanmelden</Link>
        </section>
      </PlatformShell>
    );
  }
  if (allowed === "no") {
    return (
      <PlatformShell>
        <section className="mx-auto max-w-lg px-4 py-10">
          <HeadingMark icon={Calculator}>Rekentoestel</HeadingMark>
          <p className="mt-2 text-sm text-muted">Dit onderdeel is voor leerlingen en leerkrachten. Ouderaccounts gebruiken het puntenboek en de berichten.</p>
        </section>
      </PlatformShell>
    );
  }

  return (
    <PlatformShell>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-3 py-3 sm:px-4">
        <TeacherExamPanel />
        <header className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1">
            <HeadingMark icon={Calculator} className="text-xl">Rekentoestel</HeadingMark>
            <p className="text-sm text-muted">{status}</p>
          </div>
          <div className="flex rounded-2xl bg-white p-1 shadow-soft" role="group" aria-label="Hoekmaat">
            <ModeButton active={body.angle === "deg"} onClick={() => patch({ angle: "deg" })}>Graden</ModeButton>
            <ModeButton active={body.angle === "rad"} onClick={() => patch({ angle: "rad" })}>Radialen</ModeButton>
          </div>
        </header>
        <div className={wide ? "hidden" : "grid grid-cols-4 gap-1 rounded-2xl bg-white p-1 shadow-soft"} role="tablist">
          {(["rekenen", "grafiek", "tabel", "statistiek"] as const).map((tab) => (
            <button key={tab} type="button" role="tab" aria-selected={body.tab === tab} className={`inline-flex items-center justify-center gap-1 ${body.tab === tab ? tabOn : tabOff}`} onClick={() => patch({ tab })}>
              {tab === "rekenen" ? <Calculator className="size-4" aria-hidden /> : tab === "grafiek" ? <ChartLine className="size-4" aria-hidden /> : tab === "tabel" ? <Table2 className="size-4" aria-hidden /> : <Sigma className="size-4" aria-hidden />}
              {tabLabel[tab]}
            </button>
          ))}
        </div>
        {wide ? (
          <div className="grid grid-cols-3 gap-1 rounded-2xl bg-white p-1 shadow-soft" role="tablist" aria-label="Rechterpaneel">
            {(["grafiek", "tabel", "statistiek"] as const).map((tab) => (
              <button key={tab} type="button" role="tab" aria-selected={body.tab === tab || (tab === "grafiek" && body.tab === "rekenen")} className={`inline-flex items-center justify-center gap-1 ${(body.tab === tab || (tab === "grafiek" && body.tab === "rekenen")) ? tabOn : tabOff}`} onClick={() => patch({ tab })}>
                {tab === "grafiek" ? <ChartLine className="size-4" aria-hidden /> : <Table2 className="size-4" aria-hidden />}
                {tabLabel[tab]}
              </button>
            ))}
          </div>
        ) : null}
        <div className={wide ? "grid items-start gap-4 lg:grid-cols-[minmax(20rem,26rem)_minmax(0,1fr)]" : "flex flex-col gap-3"}>
          {showCalc ? (
            <section className="min-w-0" aria-label="Rekenen">
              <label className="block rounded-3xl border border-line bg-surface p-3 shadow-soft">
                <span className="text-xs font-semibold text-muted">Berekening</span>
                <input
                  ref={inputRef}
                  value={body.expression}
                  onChange={(event) => patch({ expression: event.target.value })}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      calculate();
                    }
                  }}
                  placeholder="2+3*4 of sin(30)"
                  className="mt-1 h-12 w-full bg-transparent text-2xl font-semibold tracking-tight outline-none"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-label="Expressie"
                />
                <p className={`mt-1 min-h-8 text-lg ${result && !result.ok ? "text-danger" : "text-ink"}`} role={result && !result.ok ? "alert" : "status"}>
                  {result ? (result.ok ? (decimal || !result.exact ? decimalOf(result) : result.display) : result.error) : " "}
                </p>
                {result?.ok && result.exact ? (
                  <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => setDecimal((value) => !value)}>
                    {decimal ? "Toon breuk" : "Toon decimaal"}
                  </button>
                ) : null}
                {result?.ok && result.approximate ? <p className="text-xs text-muted">Benadering. Een breuk uit gehele getallen blijft exact, een kommagetal niet.</p> : null}
              </label>
              <div className="mt-3 grid grid-cols-5 gap-1.5">
                {fnKeys.map((key) => (
                  <Key key={key.insert} label={key.label} aria={key.aria} onClick={() => insert(key.insert)} />
                ))}
              </div>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                {numKeys.map((key) => (
                  <Key key={key.label} label={key.label} aria={key.aria} tone={key.tone} onClick={() => {
                    if (key.tone === "eq") calculate();
                    else if (key.insert === "back") backspace();
                    else if (key.insert === "clear") patch({ expression: "" });
                    else insert(key.insert);
                  }} />
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">−2^2 is −4. Met haakjes: (−2)^2. Komma is decimaal (3,14). Argumenten scheid je met een puntkomma: log(8; 2). 2x en 2(x+1) mogen zonder maalteken.</p>
              <div className="mt-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Vorige berekeningen</h2>
                <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => patch({ history: [] })}>Geschiedenis wissen</button>
              </div>
              <ul className="mt-1 max-h-48 overflow-auto rounded-2xl border border-line bg-surface">
                {body.history.length === 0 ? <li className="px-3 py-3 text-sm text-muted">Nog niets bewaard.</li> : null}
                {body.history.map((item, index) => (
                  <li key={`${item.expression}-${index}`}>
                    <button type="button" className="flex w-full items-baseline justify-between gap-3 px-3 py-2 text-left hover:bg-ihh-blue-soft" onClick={() => { patch({ expression: item.expression }); setAns(item.answer); }}>
                      <span className="min-w-0 truncate text-sm text-muted">{item.expression}</span>
                      <span className="shrink-0 font-semibold">{item.display}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {graphVisible ? (
            <GraphPanel
              functions={body.functions}
              angle={body.angle}
              view={body.window}
              traceX={traceX}
              onFunctions={(functions) => patch({ functions })}
              onView={(next) => patch({ window: clampView(next) })}
              onTrace={setTraceX}
            />
          ) : null}
          {showTable ? (
            <TablePanel body={body} traceX={traceX} onTable={(table) => patch({ table })} onTrace={setTraceX} />
          ) : null}
          {showStats ? (
            <StatsPanel text={body.statsText} fit={body.fit} onText={(statsText) => patch({ statsText })} onFit={(fit) => patch({ fit })} />
          ) : null}
        </div>
        <details className="rounded-2xl border border-line bg-surface px-3 py-2 text-sm">
          <summary className="cursor-pointer font-semibold">Opslag, privacy en wat de server doet</summary>
          <p className="mt-2 text-muted">Elke berekening gebeurt in je browser. De server bewaart alleen jouw gewone werkruimte: functies, venster, tabel en een beperkte geschiedenis. Tijdens een toets is dat een aparte, lege werkruimte. Na twee seconden stilte wordt er opgeslagen.</p>
          <p className="mt-2 text-muted">Een toets sluit mails, punten en de rest van Klopt voor de deelnemers. Ze vergrendelt de iPad niet. Daarvoor blijft Jamf Teacher nodig. Technisch tellen we per uur alleen het aantal keer laden of opslaan. Geen formules. Die cijfers blijven 14 dagen.</p>
        </details>
        <details className="rounded-2xl border border-line bg-surface px-3 py-2 text-sm">
          <summary className="cursor-pointer font-semibold">Nog niet in deze versie</summary>
          <p className="mt-2 text-muted">Matrices, stelsels, kansrekenen, kansverdelingen, parametrische grafieken en polaire grafieken zijn nog niet gebouwd. Er zijn daar geen knoppen voor. Afgeleiden, integralen, nulpunten en regressie zijn numerieke benaderingen, geen exacte algebra.</p>
        </details>
      </div>
    </PlatformShell>
  );
}

export function TablePanel({ body, traceX, onTable, onTrace }: { body: CalcBody; traceX: number | null; onTable: (table: CalcBody["table"]) => void; onTrace: (x: number) => void }) {
  const rows = Array.from({ length: 12 }, (_, index) => body.table.start + index * body.table.step);
  const columns = body.functions.map((fn, index) => ({ ...fn, index })).filter((fn) => fn.visible && fn.expression.trim());
  return (
    <section className="min-w-0 rounded-3xl border border-line bg-surface p-3 shadow-soft" aria-label="Tabel">
      <div className="grid grid-cols-2 gap-2">
        <NumberField label="Begin" value={body.table.start} onCommit={(start) => onTable({ ...body.table, start })} />
        <NumberField label="Stap" value={body.table.step} onCommit={(step) => onTable({ ...body.table, step: step === 0 ? body.table.step : step })} />
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[20rem] border-collapse text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th className="px-2 py-2 font-semibold">x</th>
              {columns.map((fn) => <th key={fn.color} className="px-2 py-2 font-semibold" style={{ color: fn.color }}>y{fn.index + 1}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x} className={traceX !== null && Math.abs(traceX - x) < 1e-9 ? "bg-ihh-blue-soft" : ""}>
                <td className="px-2 py-1">
                  <button type="button" className="h-11 font-semibold" onClick={() => onTrace(x)}>{formatNumber(x)}</button>
                </td>
                {columns.map((fn) => {
                  const cell = evaluate(fn.expression, { angle: body.angle, x });
                  return <td key={fn.color} className="px-2 py-1">{cell.ok ? cell.display : "niet bepaald"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">Tik een x-waarde om die op de grafiek te volgen.</p>
    </section>
  );
}

export function StatsPanel({ text, fit, onText, onFit }: { text: string; fit: CalcBody["fit"]; onText: (text: string) => void; onFit: (fit: CalcBody["fit"]) => void }) {
  const parsed = parseData(text);
  const pairs = parsed.rows.filter((row): row is { x: number; y: number } => row.y !== null);
  const single = parsed.rows.length > 0 && pairs.length !== parsed.rows.length;
  const values = single ? parsed.rows.map((row) => row.x) : pairs.map((row) => row.y);
  const summary = values.length ? summarize(values) : null;
  const line = !single && pairs.length >= 2 ? linearRegression(pairs) : null;
  const quad = !single && pairs.length >= 3 ? quadraticRegression(pairs) : null;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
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
    const padX = xmin === xmax ? 1 : (xmax - xmin) * 0.1;
    const padY = ymin === ymax ? 1 : (ymax - ymin) * 0.1;
    const x0 = xmin - padX;
    const x1 = xmax + padX;
    const y0 = ymin - padY;
    const y1 = ymax + padY;
    const px = (x: number) => ((x - x0) / (x1 - x0)) * rect.width;
    const py = (y: number) => rect.height - ((y - y0) / (y1 - y0)) * rect.height;
    ctx.strokeStyle = "#d5e2e8";
    ctx.strokeRect(0.5, 0.5, rect.width - 1, rect.height - 1);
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
        const x = x0 + ((x1 - x0) * i) / 40;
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
  }, [fit, line, pairs, quad, single]);
  return (
    <section className="min-w-0 rounded-3xl border border-line bg-surface p-3 shadow-soft" aria-label="Statistiek">
      <label className="block text-sm font-semibold">
        Gegevens
        <textarea
          value={text}
          onChange={(event) => onText(event.target.value)}
          rows={6}
          placeholder={"1 3\n2 5\n3 7"}
          className="mt-1 w-full rounded-2xl border border-line p-3 text-base font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ihh-blue"
        />
      </label>
      <p className="mt-1 text-xs text-muted">Eén getal per regel, of x en y gescheiden door een spatie of puntkomma. Een komma is een decimaalteken.</p>
      {parsed.error ? <p className="mt-2 text-sm text-danger" role="alert">{parsed.error}</p> : null}
      {summary && !("error" in summary) ? (
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
          <Stat label="Aantal" value={String(summary.n)} />
          <Stat label="Gemiddelde" value={formatNumber(summary.mean)} />
          <Stat label="Mediaan" value={formatNumber(summary.median)} />
          <Stat label="Minimum" value={formatNumber(summary.min)} />
          <Stat label="Maximum" value={formatNumber(summary.max)} />
          <Stat label="Standaardafwijking populatie (σ)" value={formatNumber(summary.population)} />
          <Stat label="Standaardafwijking steekproef (s)" value={summary.sample === null ? "minstens 2 getallen" : formatNumber(summary.sample)} />
        </dl>
      ) : null}
      {!single && pairs.length > 0 ? (
        <>
          <canvas ref={canvasRef} className="mt-3 h-52 w-full rounded-2xl border border-line" aria-label="Spreidingsdiagram" />
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={fit === "line" ? tabOn : tabOff} onClick={() => onFit(fit === "line" ? "none" : "line")}>Lineaire regressie</button>
            <button type="button" className={fit === "quad" ? tabOn : tabOff} onClick={() => onFit(fit === "quad" ? "none" : "quad")}>Kwadratische regressie</button>
          </div>
          {fit === "line" && line && !("error" in line) ? <p className="mt-2 text-sm">y = {formatNumber(line.a)}x + {formatNumber(line.b)}</p> : null}
          {fit === "line" && line && "error" in line ? <p className="mt-2 text-sm text-danger">{line.error}</p> : null}
          {fit === "quad" && quad && !("error" in quad) ? <p className="mt-2 text-sm">y = {formatNumber(quad.a)}x² + {formatNumber(quad.b)}x + {formatNumber(quad.c)}</p> : null}
          {fit === "quad" && quad && "error" in quad ? <p className="mt-2 text-sm text-danger">{quad.error}</p> : null}
        </>
      ) : null}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-chip px-3 py-2">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}

function NumberField({ label, value, onCommit }: { label: string; value: number; onCommit: (value: number) => void }) {
  const [text, setText] = useState(String(value).replace(".", ","));
  useEffect(() => setText(formatNumber(value)), [value]);
  return (
    <label className="text-xs font-semibold text-muted">
      {label}
      <input
        value={text}
        inputMode="decimal"
        onChange={(event) => setText(event.target.value)}
        onBlur={() => {
          const next = Number(text.replace(",", "."));
          if (Number.isFinite(next)) onCommit(next);
        }}
        className="mt-1 h-11 w-full rounded-xl border border-line px-3 text-base text-ink"
      />
    </label>
  );
}

export function ModeButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={`h-11 rounded-xl px-3 text-sm font-semibold ${active ? "bg-ihh-blue text-white" : "text-ink"}`}>
      {children}
    </button>
  );
}

export function Key({ label, aria, tone, onClick }: { label: string; aria: string; tone?: "eq" | "op"; onClick: () => void }) {
  const toneClass = tone === "eq" ? "bg-ihh-orange text-ink" : tone === "op" ? "bg-ihh-blue-soft" : "bg-white";
  return (
    <button type="button" aria-label={aria} onClick={onClick} className={`h-12 rounded-xl border border-line text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ihh-blue ${toneClass}`}>
      {label}
    </button>
  );
}

export const fnKeys = [
  { label: "sin", insert: "sin(", aria: "sinus" },
  { label: "cos", insert: "cos(", aria: "cosinus" },
  { label: "tan", insert: "tan(", aria: "tangens" },
  { label: "ln", insert: "ln(", aria: "natuurlijke logaritme" },
  { label: "log", insert: "log(", aria: "logaritme, grondtal 10" },
  { label: "sin⁻¹", insert: "asin(", aria: "boogsinus" },
  { label: "cos⁻¹", insert: "acos(", aria: "boogcosinus" },
  { label: "tan⁻¹", insert: "atan(", aria: "boogtangens" },
  { label: "√", insert: "wortel(", aria: "vierkantswortel" },
  { label: "xʸ", insert: "^", aria: "macht" },
  { label: "(", insert: "(", aria: "haakje openen" },
  { label: ")", insert: ")", aria: "haakje sluiten" },
  { label: "|x|", insert: "abs(", aria: "absolute waarde" },
  { label: "π", insert: "pi", aria: "pi" },
  { label: "e", insert: "e", aria: "getal e" },
];

export const numKeys: { label: string; insert: string; aria: string; tone?: "eq" | "op" }[] = [
  { label: "7", insert: "7", aria: "7" },
  { label: "8", insert: "8", aria: "8" },
  { label: "9", insert: "9", aria: "9" },
  { label: "÷", insert: "/", aria: "delen", tone: "op" },
  { label: "4", insert: "4", aria: "4" },
  { label: "5", insert: "5", aria: "5" },
  { label: "6", insert: "6", aria: "6" },
  { label: "×", insert: "*", aria: "maal", tone: "op" },
  { label: "1", insert: "1", aria: "1" },
  { label: "2", insert: "2", aria: "2" },
  { label: "3", insert: "3", aria: "3" },
  { label: "−", insert: "-", aria: "min", tone: "op" },
  { label: "0", insert: "0", aria: "0" },
  { label: ",", insert: ",", aria: "decimale komma" },
  { label: "x", insert: "x", aria: "variabele x" },
  { label: "+", insert: "+", aria: "plus", tone: "op" },
  { label: "⌫", insert: "back", aria: "teken wissen" },
  { label: "C", insert: "clear", aria: "invoer wissen" },
  { label: "ans", insert: "ans", aria: "vorig antwoord" },
  { label: "=", insert: "=", aria: "bereken", tone: "eq" },
];

export const tabLabel: Record<CalcTab, string> = { rekenen: "Rekenen", grafiek: "Grafiek", tabel: "Tabel", statistiek: "Statistiek" };
export const tabOn = "h-11 rounded-xl bg-ihh-blue text-sm font-semibold text-on-primary";
export const tabOff = "h-11 rounded-xl text-sm font-semibold text-ink";

function readLocal(userId: string): (StoredWorkspace & { userId: string }) | null {
  try {
    const raw = localStorage.getItem(localKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredWorkspace & { userId: string };
    if (!parsed || parsed.userId !== userId) return null;
    const body = sanitizeBody(parsed.body);
    if ("error" in body) return null;
    return { userId, revision: Number(parsed.revision) || 0, updatedAt: Number(parsed.updatedAt) || 0, body };
  } catch {
    return null;
  }
}

function writeLocal(userId: string, workspace: StoredWorkspace) {
  if (!userId) return;
  try {
    localStorage.setItem(localKey(userId), JSON.stringify({ ...workspace, userId }));
  } catch {
    /* een vol geheugen mag de berekening niet stoppen */
  }
}

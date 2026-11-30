import { Link2, LogIn, ShieldAlert } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { HeadingMark } from "@/components/ui/heading";
import { useEffect, useRef, useState } from "react";
import { evaluate, formatNumber, type Answer, type EvalResult } from "@/features/calculator/engine";
import { GraphPanel } from "@/features/calculator/graph";
import { clampView, emptyBody, isBlank, pickWorkspace, sanitizeBody, type CalcBody, type CalcTab, type StoredWorkspace } from "@/features/calculator/model";
import { Key, ModeButton, StatsPanel, TablePanel, fnKeys, numKeys, tabLabel, tabOff, tabOn } from "@/features/calculator/page";
import { finishExam, getExamHome, joinExam, loadExamWork, pulseExam, saveExamWork } from "@/features/exam/api";
import { applyPreset, examStorageKey, presetAllows, type ExamPreset } from "@/features/exam/policy";
import { signOut } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

type Phase = "load" | "need-login" | "denied" | "teacher" | "ready";

function readLocal(userId: string, sessionId: string): (StoredWorkspace & { userId: string }) | null {
  try {
    const raw = localStorage.getItem(examStorageKey(userId, sessionId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredWorkspace & { userId?: string; sessionId?: string };
    if (parsed.userId !== userId || parsed.sessionId !== sessionId) return null;
    const body = sanitizeBody(parsed.body);
    if ("error" in body) return null;
    return { userId, revision: Number(parsed.revision) || 0, updatedAt: Number(parsed.updatedAt) || 0, body };
  } catch {
    return null;
  }
}

function writeLocal(userId: string, sessionId: string, workspace: StoredWorkspace, preset: ExamPreset) {
  try {
    const body = applyPreset(workspace.body, preset);
    localStorage.setItem(examStorageKey(userId, sessionId), JSON.stringify({ ...workspace, body, userId, sessionId }));
  } catch {
    /* lokaal geheugen mag de berekening niet stoppen */
  }
}

export function ExamScreen({ code }: { code: string }) {
  const { user, isPending } = useCurrentUserState();
  const [phase, setPhase] = useState<Phase>("load");
  const [notice, setNotice] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [title, setTitle] = useState("");
  const [preset, setPreset] = useState<ExamPreset>("wetenschappelijk");
  const [plannedEnd, setPlannedEnd] = useState("");
  const [done, setDone] = useState(false);
  const [confirmDone, setConfirmDone] = useState(false);
  const [online, setOnline] = useState(true);
  const [body, setBody] = useState<CalcBody>(emptyBody);
  const [revision, setRevision] = useState(0);
  const [status, setStatus] = useState("Toetswerk bewaren…");
  const [ready, setReady] = useState(false);
  const [result, setResult] = useState<EvalResult | null>(null);
  const [ans, setAns] = useState<Answer | null>(null);
  const [decimal, setDecimal] = useState(false);
  const [traceX, setTraceX] = useState<number | null>(null);
  const [wide, setWide] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const revisionRef = useRef(0);
  const userRef = useRef("");
  const sessionRef = useRef("");
  const presetRef = useRef<ExamPreset>("wetenschappelijk");
  const pushRef = useRef(false);
  const seenRef = useRef(false);
  revisionRef.current = revision;
  userRef.current = user?.id ?? "";
  sessionRef.current = sessionId;
  presetRef.current = preset;
  const limits = presetAllows(preset);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      setPhase("need-login");
      return;
    }
    let cancel = false;
    joinExam({ data: code })
      .then((gate) => {
        if (cancel || !gate.locked) return;
        setSessionId(gate.sessionId);
        setTitle(gate.title);
        setPreset(gate.preset);
        setPlannedEnd(gate.plannedEnd);
        setDone(gate.done);
        setPhase("ready");
        sessionStorage.setItem("klopt-exam-hold", gate.code);
      })
      .catch(async (caught) => {
        if (cancel) return;
        const message = caught instanceof Error ? caught.message : "";
        if (message.includes("code hoort niet")) {
          try {
            const home = await getExamHome();
            if (!cancel && home.canTeach) {
              setPhase("teacher");
              return;
            }
          } catch {
            /* geen leerkracht, of de toets blokkeert dit verzoek */
          }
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
  }, [code, isPending, user]);

  useEffect(() => {
    if (phase !== "ready" || !user || !sessionId) return;
    let cancel = false;
    const local = readLocal(user.id, sessionId);
    loadExamWork({ data: sessionId })
      .then((server) => {
        if (cancel) return;
        if (server.ended) {
          leave();
          return;
        }
        const picked = pickWorkspace({
          userId: user.id,
          server: server.body ? { revision: server.revision, updatedAt: server.updatedAt, body: server.body } : null,
          local,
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
      })
      .catch(() => {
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
  }, [phase, sessionId, user]);

  useEffect(() => {
    if (!ready || !sessionRef.current) return;
    const snapshot = applyPreset(body, presetRef.current);
    writeLocal(userRef.current, sessionRef.current, { revision: revisionRef.current, updatedAt: Date.now(), body: snapshot }, presetRef.current);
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
    const handle = window.setTimeout(() => void persist(snapshot), 2000);
    return () => window.clearTimeout(handle);
  }, [body, ready]);

  useEffect(() => {
    if (phase !== "ready" || !sessionId) return;
    const tick = () => {
      pulseExam({ data: sessionId })
        .then((pulse) => {
          if (!pulse.active) {
            leave();
            return;
          }
          setOnline(true);
          if ("done" in pulse && pulse.done) setDone(true);
        })
        .catch(() => setOnline(false));
    };
    const id = window.setInterval(tick, 8000);
    return () => window.clearInterval(id);
  }, [phase, sessionId]);

  function leave() {
    if (userRef.current && sessionRef.current) localStorage.removeItem(examStorageKey(userRef.current, sessionRef.current));
    sessionStorage.removeItem("klopt-exam-hold");
    window.location.replace("/");
  }

  async function persist(snapshot: CalcBody) {
    setStatus("Opslaan…");
    try {
      const saved = await saveExamWork({ data: { sessionId: sessionRef.current, revision: revisionRef.current, body: snapshot } });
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
        writeLocal(userRef.current, sessionRef.current, { revision: saved.revision, updatedAt: saved.updatedAt, body: snapshot }, presetRef.current);
      }
      setOnline(true);
      setStatus("Opgeslagen in deze toets");
    } catch {
      setOnline(false);
      setStatus("Geen verbinding. Je kan verder rekenen. Andere onderdelen blijven dicht.");
    }
  }

  function patch(next: Partial<CalcBody>) {
    setBody((current) => applyPreset({ ...current, ...next }, presetRef.current));
  }

  function insert(chunk: string) {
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
    const next = evaluate(body.expression, { angle: body.angle, ans });
    setResult(next);
    setDecimal(false);
    if (!next.ok) return;
    const answer = { value: next.value, exact: next.exact };
    setAns(answer);
    patch({ history: [{ expression: body.expression, display: next.display, approximate: next.approximate, answer }, ...body.history].slice(0, 40) });
  }

  if (phase === "load" || isPending) {
    return <main className="grid min-h-screen place-items-center bg-page px-4"><p className="text-sm text-muted">Toets openen…</p></main>;
  }
  if (phase === "need-login") {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-3 px-4">
        <HeadingMark icon={LogIn}>Eerst aanmelden</HeadingMark>
        <p className="text-sm text-muted">Meld je aan met je schoolaccount vóór de iPad wordt afgeschermd. De code {code.toUpperCase()} vervangt die aanmelding niet.</p>
        <Link to="/login" className="inline-flex h-12 items-center justify-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary">Aanmelden</Link>
      </main>
    );
  }
  if (phase === "teacher") {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-3 px-4">
        <HeadingMark icon={Link2}>Dit is de leerlinglink</HeadingMark>
        <p className="text-sm text-muted">Jij volgt de toets bij Rekentoestel. Leerlingen openen /toets/{code.toUpperCase()} nadat ze aangemeld zijn.</p>
        <Link to="/rekentoestel" className="inline-flex h-12 items-center justify-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary">Naar het rekentoestel</Link>
      </main>
    );
  }
  if (phase === "denied") {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-3 px-4">
        <HeadingMark icon={ShieldAlert}>Geen toegang tot deze toets</HeadingMark>
        <p className="text-sm text-muted">{notice}</p>
        <Link to="/" className="text-sm font-semibold text-ihh-blue">Terug naar de start</Link>
      </main>
    );
  }

  const showCalc = wide || body.tab === "rekenen" || !limits.graph;
  const showTable = limits.table && body.tab === "tabel";
  const showStats = limits.stats && body.tab === "statistiek";
  const graphVisible = limits.graph && (wide ? body.tab !== "tabel" && body.tab !== "statistiek" : body.tab === "grafiek");
  const tabs = (["rekenen", "grafiek", "tabel", "statistiek"] as const).filter((tab) => tab === "rekenen" || (tab === "grafiek" && limits.graph) || (tab === "tabel" && limits.table) || (tab === "statistiek" && limits.stats));

  return (
    <main className="min-h-screen bg-page">
      <header className="sticky top-0 z-20 border-b border-line bg-ihh-blue px-3 py-3 text-on-primary">
        <p className="text-xs font-semibold uppercase tracking-wide">Toets</p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-semibold">{title}</h1>
          <p className="text-sm">{online ? "Verbonden met Klopt" : "Geen verbinding"}</p>
        </div>
        <p className="text-sm">Gepland tot {plannedLabel(plannedEnd)}. De toets stopt niet vanzelf en niet als de verbinding wegvalt.</p>
      </header>
      {!online ? (
        <p className="bg-ihh-orange px-3 py-2 text-sm text-ink" role="status">Geen verbinding met Klopt. Je kan verder rekenen op dit toestel. Mails, punten en ander werk blijven dicht. De toets wordt niet opgeheven.</p>
      ) : null}
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-3 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted">{status}{done ? " · Je leerkracht ziet dat je klaar bent." : ""}</p>
          <div className="flex rounded-2xl bg-surface p-1 shadow-soft" role="group" aria-label="Hoekmaat">
            <ModeButton active={body.angle === "deg"} onClick={() => patch({ angle: "deg" })}>Graden</ModeButton>
            <ModeButton active={body.angle === "rad"} onClick={() => patch({ angle: "rad" })}>Radialen</ModeButton>
          </div>
        </div>
        {tabs.length > 1 ? (
          <div className={`grid gap-1 rounded-2xl bg-surface p-1 shadow-soft ${tabs.length === 2 ? "grid-cols-2" : tabs.length === 3 ? "grid-cols-3" : "grid-cols-4"}`} role="tablist">
            {tabs.map((tab) => (
              <button key={tab} type="button" role="tab" aria-selected={body.tab === tab} className={body.tab === tab ? tabOn : tabOff} onClick={() => patch({ tab: tab as CalcTab })}>{tabLabel[tab]}</button>
            ))}
          </div>
        ) : null}
        <div className={wide && limits.graph ? "grid items-start gap-4 lg:grid-cols-[minmax(20rem,26rem)_minmax(0,1fr)]" : "flex flex-col gap-3"}>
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
                  {result ? (result.ok ? (decimal || !result.exact ? formatNumber(result.value) : result.display) : result.error) : " "}
                </p>
                {result?.ok && result.exact ? (
                  <button type="button" className="text-sm font-semibold text-ihh-blue" onClick={() => setDecimal((value) => !value)}>{decimal ? "Toon breuk" : "Toon decimaal"}</button>
                ) : null}
              </label>
              <div className="mt-3 grid grid-cols-5 gap-1.5">
                {fnKeys.map((key) => <Key key={key.insert} label={key.label} aria={key.aria} onClick={() => insert(key.insert)} />)}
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
              <ul className="mt-3 max-h-40 overflow-auto rounded-2xl border border-line bg-surface">
                {body.history.length === 0 ? <li className="px-3 py-3 text-sm text-muted">Nog niets in deze toets. Je gewone geschiedenis zit hier niet bij.</li> : null}
                {body.history.map((item, index) => (
                  <li key={`${item.expression}-${index}`}>
                    <button type="button" className="flex h-11 w-full items-center justify-between gap-3 px-3 text-left" onClick={() => { patch({ expression: item.expression }); setAns(item.answer); }}>
                      <span className="min-w-0 truncate text-sm text-muted">{item.expression}</span>
                      <span className="shrink-0 font-semibold">{item.display}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {graphVisible ? (
            <GraphPanel functions={body.functions} angle={body.angle} view={body.window} traceX={traceX} onFunctions={(functions) => patch({ functions })} onView={(next) => patch({ window: clampView(next) })} onTrace={setTraceX} />
          ) : null}
          {showTable ? <TablePanel body={body} traceX={traceX} onTable={(table) => patch({ table })} onTrace={setTraceX} /> : null}
          {showStats ? <StatsPanel text={body.statsText} fit={body.fit} onText={(statsText) => patch({ statsText })} onFit={(fit) => patch({ fit })} /> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="h-12 rounded-xl bg-ihh-orange px-4 text-sm font-semibold text-ink"
            onClick={() => {
              if (!confirmDone) {
                setConfirmDone(true);
                return;
              }
              finishExam({ data: sessionId }).then(() => setDone(true)).catch(() => setOnline(false));
            }}
          >
            {done ? "Je bent klaar" : confirmDone ? "Bevestig: ik ben klaar" : "Ik ben klaar"}
          </button>
          <button type="button" className="h-12 rounded-xl border border-line bg-surface px-4 text-sm font-semibold" onClick={() => void signOut("/login")}>Afmelden</button>
        </div>
        <p className="text-sm text-muted">Klaar melden opent de rest van Klopt niet. Je gewone rekenwerk, mails en punten blijven weg tot je leerkracht de toets beëindigt. Jamf op de iPad is een aparte afscherming: die heft Klopt niet op, en omgekeerd.</p>
        <p className="text-sm text-muted">In een gewone browser zonder Jamf kan je nog andere websites openen, en gegevens die je al eerder bekeek of buiten Klopt bewaarde, kan de school niet terughalen.</p>
      </div>
    </main>
  );
}

function plannedLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "het afgesproken uur";
  return new Intl.DateTimeFormat("nl-BE", { timeZone: "Europe/Brussels", hour: "2-digit", minute: "2-digit" }).format(date);
}

import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { getExamGate } from "@/features/exam/api";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

const HINT = "klopt-exam-hold";

function sameExam(path: string, code: string): boolean {
  return path.replace(/\/$/, "").toUpperCase() === `/toets/${code}`.toUpperCase();
}

/**
 * Open tabbladen laten mails en punten los zodra de server zegt dat de toets loopt.
 * De vlag in sessionStorage verbergt alleen; ze geeft nooit toegang.
 */
export function ExamHold({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const { user, isPending } = useCurrentUserState();
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    if (isPending || !user) return;
    let stop = false;
    const tick = async () => {
      try {
        const gate = await getExamGate();
        if (stop) return;
        if (gate.locked && gate.code) {
          sessionStorage.setItem(HINT, gate.code);
          if (!sameExam(window.location.pathname, gate.code)) {
            setBlocked(true);
            window.location.replace(`/toets/${gate.code}`);
            return;
          }
          setBlocked(false);
          return;
        }
        sessionStorage.removeItem(HINT);
        setBlocked(false);
      } catch {
        const hint = sessionStorage.getItem(HINT);
        if (hint && !sameExam(window.location.pathname, hint)) setBlocked(true);
      }
    };
    void tick();
    const id = window.setInterval(tick, 8000);
    const onShow = () => void tick();
    window.addEventListener("pageshow", onShow);
    document.addEventListener("visibilitychange", onShow);
    return () => {
      stop = true;
      window.clearInterval(id);
      window.removeEventListener("pageshow", onShow);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [path, isPending, user?.id]);

  if (blocked) {
    return (
      <main className="grid min-h-screen place-items-center bg-page px-4">
        <div className="max-w-md text-center">
          <h1 className="text-xl font-semibold">Toets bezig</h1>
          <p className="mt-2 text-sm text-muted">Mails, punten en de rest van Klopt blijven dicht. Een verbroken verbinding of een andere klok maakt ze niet open. Alleen je leerkracht of een beheerder beëindigt de toets.</p>
        </div>
      </main>
    );
  }
  return children;
}

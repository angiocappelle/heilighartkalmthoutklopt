import { useEffect, useState } from "react";
import { getViewState, setView } from "@/features/preview/api";
import { Button } from "@/components/ui/button";

export function ViewAs() {
  const [students, setStudents] = useState<{ id: string; name: string; detail: string }[]>([]);
  const [teachers, setTeachers] = useState<{ id: string; name: string; detail: string }[]>([]);
  const [studentId, setStudentId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getViewState().then((state) => {
      setStudents(state.students);
      setTeachers(state.teachers);
      setStudentId(state.students[0]?.id ?? "");
      setTeacherId(state.teachers[0]?.id ?? "");
    }).catch(() => setError("De lijst kon niet geladen worden."));
  }, []);

  function open(kind: "student" | "teacher") {
    const id = kind === "student" ? studentId : teacherId;
    if (!id) return;
    setBusy(true);
    setView({ data: { kind, id } })
      .then(() => window.location.assign("/"))
      .catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : "De voorbeeldstand lukte niet.");
        setBusy(false);
      });
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="font-semibold">Bekijk de site als</h2>
      <p className="mt-1 text-sm text-muted">Planner, punten, aanwezigheid, zorg en dit profiel volgen de gekozen persoon. Berichten blijven van jouw account. Je stopt de blik via de oranje balk.</p>
      {students.length === 0 && teachers.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Er staan nog geen leerlingen of leerkrachten. Zet eerst de voorbeeldschool in de administratie.</p>
      ) : (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-medium">Leerling
            <select value={studentId} onChange={(event) => setStudentId(event.target.value)} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal">
              {students.map((person) => <option key={person.id} value={person.id}>{person.name} · {person.detail}</option>)}
            </select>
            <Button type="button" variant="outline" loading={busy} disabled={!studentId} onClick={() => open("student")}>Als leerling</Button>
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium">Leerkracht
            <select value={teacherId} onChange={(event) => setTeacherId(event.target.value)} className="h-11 rounded-xl border border-line bg-surface px-3 font-normal">
              {teachers.map((person) => <option key={person.id} value={person.id}>{person.name} · {person.detail}</option>)}
            </select>
            <Button type="button" variant="outline" loading={busy} disabled={!teacherId} onClick={() => open("teacher")}>Als leerkracht</Button>
          </label>
        </div>
      )}
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
    </section>
  );
}

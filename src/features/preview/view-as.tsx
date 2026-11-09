import { useEffect, useState } from "react";
import { getViewState, setView } from "@/features/preview/api";
import { Button } from "@/components/ui/button";

export function ViewAs() {
  const [students, setStudents] = useState<{ id: string; name: string; detail: string }[]>([]);
  const [teachers, setTeachers] = useState<{ id: string; name: string; detail: string }[]>([]);
  const [parents, setParents] = useState<{ id: string; name: string; detail: string }[]>([]);
  const [studentId, setStudentId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [parentId, setParentId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getViewState().then((state) => {
      setStudents(state.students);
      setTeachers(state.teachers);
      setParents(state.parents);
      setStudentId(state.students[0]?.id ?? "");
      setTeacherId(state.teachers[0]?.id ?? "");
      setParentId(state.parents[0]?.id ?? "");
    }).catch(() => setError("De lijst kon niet geladen worden."));
  }, []);

  function open(kind: "student" | "teacher" | "parent") {
    const id = kind === "student" ? studentId : kind === "teacher" ? teacherId : parentId;
    if (!id) return;
    setBusy(true);
    setView({ data: { kind, id } })
      .then(() => window.location.assign("/"))
      .catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : "De voorbeeldstand lukte niet.");
        setBusy(false);
      });
  }

  function labelOf(person: { name: string; detail: string }): string {
    if (!person.detail) return person.name;
    if (person.detail.startsWith(person.name) || person.name.includes(person.detail)) return person.detail;
    return `${person.name} · ${person.detail}`;
  }

  return (
    <section className="min-w-0 max-w-full overflow-x-clip rounded-2xl border border-line bg-surface p-4 shadow-card">
      <h2 className="text-lg font-semibold">Bekijk de site als</h2>
      <p className="mt-1 text-sm text-muted">Zolang je meekijkt, blijft een oranje balk staan met de rol en een knop om te stoppen. Agenda, punten en rapport volgen die persoon. Het postvak blijft van jou.</p>
      {students.length === 0 && teachers.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Er staan nog geen leerlingen of leerkrachten. Zet eerst de voorbeeldschool in de administratie.</p>
      ) : (
        <div className="mt-3 grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-line p-3">
            <label className="text-sm font-medium" htmlFor="view-student">Leerling</label>
            <select id="view-student" value={studentId} onChange={(event) => setStudentId(event.target.value)} className="h-11 w-full min-w-0 max-w-full rounded-xl border border-line bg-surface px-3 text-base font-normal sm:text-sm">
              {students.map((person) => <option key={person.id} value={person.id}>{labelOf(person)}</option>)}
            </select>
            <Button type="button" variant="outline" className="w-full" loading={busy} disabled={!studentId} onClick={() => open("student")}>Als leerling</Button>
          </div>
          <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-line p-3">
            <label className="text-sm font-medium" htmlFor="view-teacher">Leerkracht</label>
            <select id="view-teacher" value={teacherId} onChange={(event) => setTeacherId(event.target.value)} className="h-11 w-full min-w-0 max-w-full rounded-xl border border-line bg-surface px-3 text-base font-normal sm:text-sm">
              {teachers.map((person) => <option key={person.id} value={person.id}>{labelOf(person)}</option>)}
            </select>
            <Button type="button" variant="outline" className="w-full" loading={busy} disabled={!teacherId} onClick={() => open("teacher")}>Als leerkracht</Button>
          </div>
          <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-line p-3">
            <label className="text-sm font-medium" htmlFor="view-parent">Ouder</label>
            <select id="view-parent" value={parentId} onChange={(event) => setParentId(event.target.value)} className="h-11 w-full min-w-0 max-w-full rounded-xl border border-line bg-surface px-3 text-base font-normal sm:text-sm">
              {parents.length === 0 ? <option value="">Nog geen ouder</option> : parents.map((person) => <option key={person.id} value={person.id}>{labelOf(person)}</option>)}
            </select>
            <Button type="button" variant="outline" className="w-full" loading={busy} disabled={!parentId} onClick={() => open("parent")}>Als ouder</Button>
          </div>
        </div>
      )}
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
    </section>
  );
}

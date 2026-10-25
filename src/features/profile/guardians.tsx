import { useEffect, useState } from "react";
import { getSchoolDesk, getStudentGuardians, saveGuardians } from "@/features/profile/api";
import type { GuardianSlot } from "@/features/profile/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

const empty: GuardianSlot[] = [
  { slot: 1, name: "", email: "" },
  { slot: 2, name: "", email: "" },
];

export function GuardianEditor({ studentId, onSaved }: { studentId: string; onSaved?: () => void }) {
  const [slots, setSlots] = useState<GuardianSlot[]>(empty);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!studentId) return;
    getStudentGuardians({ data: studentId }).then(setSlots).catch((caught) => setError(errorText(caught)));
  }, [studentId]);
  if (!studentId) return <p className="mt-3 text-sm text-muted">Kies eerst een leerling.</p>;
  return (
    <form className="mt-3 flex flex-col gap-3" onSubmit={(event) => {
      event.preventDefault();
      setBusy(true);
      setError(null);
      saveGuardians({ data: { studentId, guardians: slots } })
        .then(() => onSaved?.())
        .catch((caught) => setError(errorText(caught)))
        .finally(() => setBusy(false));
    }}>
      <p className="text-sm text-muted">Enkel het secretariaat vult dit in. Een leerling kan hier geen eigen adres zetten.</p>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {slots.map((slot, index) => (
        <fieldset key={slot.slot} className="flex flex-col gap-3 rounded-2xl border border-line p-3">
          <legend className="px-1 text-sm font-semibold">Ouder {slot.slot}</legend>
          <Input label="Naam" value={slot.name} onChange={(event) => setSlots((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item))} required />
          <Input label="E-mail" type="email" value={slot.email} onChange={(event) => setSlots((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, email: event.target.value } : item))} required />
        </fieldset>
      ))}
      <Button type="submit" loading={busy}>Ouderadressen bewaren</Button>
    </form>
  );
}

export function GuardianPicker() {
  const [students, setStudents] = useState<{ id: string; name: string; className: string | null }[]>([]);
  const [studentId, setStudentId] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => {
    getSchoolDesk().then((desk) => {
      setStudents(desk.students);
      setStudentId(desk.students[0]?.id ?? "");
    }).catch(() => setStudents([]));
  }, []);
  return (
    <div className="mt-4">
      <label className="flex max-w-md flex-col gap-1 text-sm font-medium">Leerling
        <select value={studentId} onChange={(event) => { setStudentId(event.target.value); setNote(""); }} className="h-11 rounded-xl border border-line bg-surface px-2 font-normal">
          {students.map((student) => <option key={student.id} value={student.id}>{student.name}{student.className ? ` · ${student.className}` : ""}</option>)}
        </select>
      </label>
      {note ? <p className="mt-2 text-sm text-ok">{note}</p> : null}
      <GuardianEditor studentId={studentId} onSaved={() => setNote("Bewaard.")} />
    </div>
  );
}

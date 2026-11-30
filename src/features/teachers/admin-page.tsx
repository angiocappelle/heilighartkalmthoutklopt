import * as Dialog from "@radix-ui/react-dialog";
import { Pencil, Trash2, UserPlus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { deleteTeacher, deleteTeachers, getStaff, removeAssignment, saveAssignment, saveTeacher } from "@/features/teachers/api";
import type { StaffBoard, Teacher, TeacherSubject } from "@/features/teachers/types";
import { SchoolFiles } from "@/features/intake/panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function LeerkrachtenAdmin() {
  const [board, setBoard] = useState<StaffBoard | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [teacherOpen, setTeacherOpen] = useState<Teacher | "new" | null>(null);
  const [assignmentOpen, setAssignmentOpen] = useState<TeacherSubject | "new" | null>(null);
  const [removeTeacherId, setRemoveTeacherId] = useState<string | null>(null);
  const [removeAssignmentId, setRemoveAssignmentId] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);

  async function reload() {
    const next = await getStaff();
    setBoard(next);
    setSelected((current) => (current && next.teachers.some((teacher) => teacher.id === current) ? current : (next.teachers[0]?.id ?? null)));
  }

  useEffect(() => {
    let active = true;
    getStaff()
      .then((next) => {
        if (!active) return;
        setBoard(next);
        setSelected(next.teachers[0]?.id ?? null);
      })
      .catch((caught) => {
        if (active) setError(errorText(caught));
      });
    return () => {
      active = false;
    };
  }, []);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      await reload();
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  }

  const visible = useMemo(() => {
    if (!board) return [];
    const needle = query.trim().toLowerCase();
    if (!needle) return board.teachers;
    return board.teachers.filter((teacher) =>
      `${teacher.firstName} ${teacher.lastName} ${teacher.email} ${teacher.subjects.map((subject) => subject.name).join(" ")}`
        .toLowerCase()
        .includes(needle),
    );
  }, [board, query]);

  const teacher = board?.teachers.find((item) => item.id === selected) ?? null;
  const className = (id: string) => board?.classes.find((item) => item.id === id)?.name ?? "Klas";
  const visibleIds = visible.map((item) => item.id);
  const allVisible = visibleIds.length > 0 && visibleIds.every((id) => picked.has(id));

  function toggleAll() {
    setPicked((current) => {
      const next = new Set(current);
      if (visibleIds.every((id) => next.has(id))) {
        for (const id of visibleIds) next.delete(id);
      } else {
        for (const id of visibleIds) next.add(id);
      }
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <SchoolFiles onDone={() => void reload()} />
      <p className="max-w-2xl text-sm text-muted">
        Alle leerkrachten staan hier, en of de code voor tweestapsverificatie aan staat. Per persoon maak of koppel je vakken, en hang je die vakken aan klassen.
      </p>
      {error ? (
        <p className="rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      {!board ? <div className="h-64 animate-pulse rounded-2xl bg-chip" /> : null}
      {board ? (
        <div className="grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-soft lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Leerkrachten</h2>
              <Button size="sm" leftIcon={<UserPlus className="size-4" aria-hidden />} onClick={() => setTeacherOpen("new")}>
                Nieuw
              </Button>
            </div>
            <div className="mt-3">
              <Input label="Zoek" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Naam, klas of vak" />
              {query.trim() ? <p className="mt-1 text-xs text-muted">{visible.length} resultaten</p> : null}
            {visible.length > 0 ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={allVisible} onChange={toggleAll} aria-label="Alles in deze lijst selecteren" />
                  Alles in deze lijst
                </label>
                {picked.size > 0 ? (
                  <Button size="sm" variant="outline" onClick={() => setBulkOpen(true)}>
                    Verwijder {picked.size}
                  </Button>
                ) : null}
              </div>
            ) : null}
            </div>
            {visible.length === 0 ? <p className="mt-3 text-sm text-muted">Nog geen leerkrachten.</p> : null}
            <ul className="mt-3 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-y-contain">
              {visible.map((item) => {
                const active = item.id === selected;
                return (
                  <li key={item.id} className="flex items-start gap-1">
                    <input
                      type="checkbox"
                      className="mt-3"
                      checked={picked.has(item.id)}
                      aria-label={`${item.lastName} ${item.firstName} selecteren`}
                      onChange={() => setPicked((current) => {
                        const next = new Set(current);
                        if (next.has(item.id)) next.delete(item.id);
                        else next.add(item.id);
                        return next;
                      })}
                    />
                    <button
                      type="button"
                      onClick={() => setSelected(item.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left ${
                        active ? "bg-ihh-blue text-on-primary" : "hover:bg-ihh-blue-soft"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">
                          {item.lastName} {item.firstName}
                        </span>
                        <span className={`block truncate text-xs ${active ? "text-on-primary" : "text-muted"}`}>
                          {item.mfa ? "Code aan" : "Code uit"}
                          {item.subjects.length === 0 ? " · nog geen vak" : ` · ${item.subjects.map((subject) => subject.name).join(", ")}`}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          <section className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-soft">
            {!teacher ? (
              <p className="text-sm text-muted">Maak een leerkracht. Daarna koppel je vakken aan klassen.</p>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">
                      {teacher.lastName} {teacher.firstName}
                    </h2>
                    <p className="text-sm text-muted">{teacher.email || "Geen e-mail"}</p>
                    <p className="text-sm text-muted">{teacher.mfa ? "Tweestapsverificatie staat aan." : "Tweestapsverificatie staat nog uit."}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" leftIcon={<Pencil className="size-4" aria-hidden />} onClick={() => setTeacherOpen(teacher)}>
                      Wijzigen
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setRemoveTeacherId(teacher.id)}>
                      Verwijderen
                    </Button>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">Vakken en klassen</h3>
                  <Button size="sm" onClick={() => setAssignmentOpen("new")}>
                    Vak koppelen
                  </Button>
                </div>
                {teacher.subjects.length === 0 ? (
                  <p className="mt-3 text-sm text-muted">Nog geen vak. Koppel er een, bijvoorbeeld wiskunde aan 4HWA.</p>
                ) : (
                  <ul className="mt-3 flex flex-col gap-2">
                    {teacher.subjects.map((subject) => (
                      <li key={subject.id} className="rounded-xl border border-line px-3 py-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold">{subject.name}</p>
                            <p className="mt-1 text-sm text-muted">
                              {subject.classIds.length === 0
                                ? "Nog niet aan een klas gekoppeld."
                                : subject.classIds.map((id) => className(id)).join(", ")}
                            </p>
                          </div>
                          <span className="flex shrink-0 gap-1">
                            <button
                              type="button"
                              className="flex size-10 items-center justify-center rounded-xl hover:bg-ihh-blue-soft"
                              aria-label="Vak wijzigen"
                              onClick={() => setAssignmentOpen(subject)}
                            >
                              <Pencil className="size-4" aria-hidden />
                            </button>
                            <button
                              type="button"
                              className="flex size-10 items-center justify-center rounded-xl text-danger hover:bg-danger-soft"
                              aria-label="Vak loskoppelen"
                              onClick={() => setRemoveAssignmentId(subject.id)}
                            >
                              <Trash2 className="size-4" aria-hidden />
                            </button>
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </section>
        </div>
      ) : null}

      <TeacherDialog
        open={teacherOpen}
        busy={busy}
        onClose={() => setTeacherOpen(null)}
        onSave={(input) =>
          void run(async () => {
            const saved = await saveTeacher({ data: input });
            setTeacherOpen(null);
            setSelected(saved.id);
          })
        }
      />

      <AssignmentDialog
        open={teacher ? assignmentOpen : null}
        classes={board?.classes ?? []}
        subjects={board?.subjects ?? []}
        busy={busy}
        onClose={() => setAssignmentOpen(null)}
        onSave={(input) =>
          void run(async () => {
            if (!teacher) return;
            await saveAssignment({
              data: {
                teacherId: teacher.id,
                assignmentId: assignmentOpen && assignmentOpen !== "new" ? assignmentOpen.id : undefined,
                subjectName: input.subjectName,
                classIds: input.classIds,
              },
            });
            setAssignmentOpen(null);
          })
        }
      />

      <Confirm
        open={removeTeacherId !== null}
        title="Leerkracht verwijderen?"
        body="Het account, de berichten, de bijlagen en de persoonlijke to do's verdwijnen. Een rooster, een klas, een rapport of oudercontact blijft staan. Hangt de leerkracht daar nog aan, dan stopt het wissen."
        busy={busy}
        onCancel={() => setRemoveTeacherId(null)}
        onConfirm={() =>
          void run(async () => {
            if (removeTeacherId) await deleteTeacher({ data: removeTeacherId });
            setPicked((current) => {
              const next = new Set(current);
              if (removeTeacherId) next.delete(removeTeacherId);
              return next;
            });
            setRemoveTeacherId(null);
          })
        }
      />
      <Confirm
        open={bulkOpen}
        title={picked.size === 1 ? "1 leerkracht verwijderen?" : `${picked.size} leerkrachten verwijderen?`}
        body="Dit gebeurt in één keer. Accounts, berichten, bijlagen en persoonlijke to do's verdwijnen. Roosters, klassen, rapporten en oudercontact blijven. Hangt iemand daar nog aan, dan wordt niemand gewist."
        busy={busy}
        onCancel={() => setBulkOpen(false)}
        onConfirm={() =>
          void run(async () => {
            await deleteTeachers({ data: [...picked] });
            setPicked(new Set());
            setBulkOpen(false);
          })
        }
      />
      <Confirm
        open={removeAssignmentId !== null}
        title="Vak loskoppelen?"
        body="Het vak verdwijnt bij deze leerkracht. De klassen zelf blijven."
        busy={busy}
        onCancel={() => setRemoveAssignmentId(null)}
        onConfirm={() =>
          void run(async () => {
            if (removeAssignmentId) await removeAssignment({ data: removeAssignmentId });
            setRemoveAssignmentId(null);
          })
        }
      />
    </div>
  );
}

function TeacherDialog({
  open,
  busy,
  onClose,
  onSave,
}: {
  open: Teacher | "new" | null;
  busy: boolean;
  onClose: () => void;
  onSave: (input: { id?: string; firstName: string; lastName: string; email: string; code: string }) => void;
}) {
  const editing = open && open !== "new" ? open : null;
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");

  useEffect(() => {
    if (!open) return;
    setFirstName(editing?.firstName ?? "");
    setLastName(editing?.lastName ?? "");
    setEmail(editing?.email ?? "");
    setCode(editing?.code ?? "");
  }, [open, editing]);

  return (
    <Dialog.Root open={open !== null} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/30" />
        <Dialog.Content className="fixed top-20 left-1/2 z-50 w-[min(26rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-surface p-5 shadow-card">
          <Dialog.Title className="text-base font-semibold">{editing ? "Leerkracht wijzigen" : "Leerkracht toevoegen"}</Dialog.Title>
          <form
            className="mt-4 flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              onSave({ id: editing?.id, firstName, lastName, email, code });
            }}
          >
            <Input label="Voornaam" value={firstName} onChange={(event) => setFirstName(event.target.value)} required />
            <Input label="Achternaam" value={lastName} onChange={(event) => setLastName(event.target.value)} required />
            <Input label="E-mail" type="email" value={email} onChange={(event) => setEmail(event.target.value)} hint="Hiermee maakt de leerkracht zelf een account. Hetzelfde adres, daarna hoort het account bij deze persoon." />
            <Input label="Untis-code" value={code} onChange={(event) => setCode(event.target.value)} hint="Zo staat de leerkracht in het rooster, bijvoorbeeld ACC." />
            <Button type="submit" loading={busy}>
              Bewaren
            </Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function AssignmentDialog({
  open,
  classes,
  subjects,
  busy,
  onClose,
  onSave,
}: {
  open: TeacherSubject | "new" | null;
  classes: StaffBoard["classes"];
  subjects: StaffBoard["subjects"];
  busy: boolean;
  onClose: () => void;
  onSave: (input: { subjectName: string; classIds: string[] }) => void;
}) {
  const editing = open && open !== "new" ? open : null;
  const [subjectName, setSubjectName] = useState("");
  const [classIds, setClassIds] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setSubjectName(editing?.name ?? "");
    setClassIds(editing?.classIds ?? []);
  }, [open, editing]);

  function toggle(id: string) {
    setClassIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  return (
    <Dialog.Root open={open !== null} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/30" />
        <Dialog.Content className="fixed top-16 left-1/2 z-50 max-h-[80vh] w-[min(28rem,calc(100%-1.5rem))] -translate-x-1/2 overflow-auto rounded-3xl border border-line bg-surface p-5 shadow-card">
          <Dialog.Title className="text-base font-semibold">{editing ? "Vak wijzigen" : "Vak koppelen"}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted">
            Kies een bestaand vak of typ een nieuwe naam. Vink daarna de klassen aan.
          </Dialog.Description>
          <form
            className="mt-4 flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              onSave({ subjectName, classIds });
            }}
          >
            <Input label="Vak" value={subjectName} onChange={(event) => setSubjectName(event.target.value)} list="vakken" required />
            <datalist id="vakken">
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.name} />
              ))}
            </datalist>
            <fieldset>
              <legend className="text-sm font-medium">Klassen</legend>
              {classes.length === 0 ? (
                <p className="mt-2 text-sm text-muted">Nog geen klassen. Maak die eerst bij leerlingen.</p>
              ) : (
                <ul className="mt-2 grid grid-cols-2 gap-2">
                  {classes.map((schoolClass) => (
                    <li key={schoolClass.id}>
                      <label className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm">
                        <input
                          type="checkbox"
                          checked={classIds.includes(schoolClass.id)}
                          onChange={() => toggle(schoolClass.id)}
                          className="size-4 accent-[#327E9E]"
                        />
                        {schoolClass.name}
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>
            <Button type="submit" loading={busy}>
              Koppelen
            </Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Confirm({
  open,
  title,
  body,
  busy,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onCancel()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/30" />
        <Dialog.Content className="fixed top-28 left-1/2 z-50 w-[min(24rem,calc(100%-1.5rem))] -translate-x-1/2 rounded-3xl border border-line bg-surface p-5 shadow-card">
          <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
          <p className="mt-2 text-sm text-muted">{body}</p>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" onClick={onCancel}>
              Annuleren
            </Button>
            <Button variant="secondary" loading={busy} onClick={onConfirm}>
              Verwijderen
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

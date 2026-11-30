import { FilePen, Flag, Forward, Inbox, Mail, Paperclip, Plus, Reply, Search, Send, Trash2 } from "lucide-react";
import { HeadingMark } from "@/components/ui/heading";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PlatformShell } from "@/features/platform/shell";
import { OutlookSignIn } from "@/features/platform/outlook-sign-in";
import { ComposeLetter, type LetterFields } from "@/features/messages/compose";
import { safeHtml } from "@/features/messages/safe-html";
import { acknowledgeMessage, getDirectory, getFolderCounts, getMailGroups, getMailRules, getMailbox, getMessage, getMessageFile, moveMessage, saveDraft, sendMessage, setFlag } from "@/features/messages/api";
import type { DirectoryPerson, MailFlag, MailFolder, MailGroup, MailListItem, MailMessage } from "@/features/messages/types";
import { getViewState } from "@/features/preview/api";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { SignInGate } from "@/lib/auth/gates";

type View = MailFolder | Exclude<MailFlag, "">;

const folders: { id: MailFolder; label: string; icon: typeof Inbox }[] = [
  { id: "inbox", label: "Postvak in", icon: Inbox },
  { id: "drafts", label: "In ontwerp", icon: FilePen },
  { id: "sent", label: "Verzonden", icon: Send },
  { id: "trash", label: "Prullenmand", icon: Trash2 },
];

const flagMeta: { id: Exclude<MailFlag, "">; label: string; dot: string }[] = [
  { id: "green", label: "Groen", dot: "bg-emerald-500" },
  { id: "yellow", label: "Geel", dot: "bg-amber-400" },
  { id: "red", label: "Rood", dot: "bg-red-500" },
  { id: "blue", label: "Blauw", dot: "bg-sky-500" },
];

function errorText(error: unknown): string {
  if (error instanceof Error && error.message && !error.message.includes("\n")) return error.message;
  return "Er ging iets mis. Probeer opnieuw.";
}

export function BerichtenPage() {
  const { isPending } = useCurrentUserState();
  return (
    <PlatformShell>
      {isPending ? <div className="h-64 animate-pulse bg-chip" /> : (
        <SignInGate fallback={<SignedOut />}>
          <Mailbox />
        </SignInGate>
      )}
    </PlatformShell>
  );
}

function SignedOut() {
  return (
    <section className="mx-auto flex max-w-md flex-col gap-4 px-4 py-16">
      <HeadingMark icon={Mail}>Berichten</HeadingMark>
      <p className="text-sm text-muted">Meld je aan om berichten te lezen en te versturen.</p>
      <OutlookSignIn callbackURL="/berichten" />
    </section>
  );
}

function Mailbox() {
  const [view, setView] = useState<View>("inbox");
  const [items, setItems] = useState<MailListItem[]>([]);
  const [counts, setCounts] = useState({ inbox: 0, drafts: 0, sent: 0, trash: 0, unread: 0 });
  const [directory, setDirectory] = useState<DirectoryPerson[]>([]);
  const [groups, setGroups] = useState<MailGroup[]>([]);
  const [parentOnly, setParentOnly] = useState(false);
  const [shield, setShield] = useState<string | null>(null);
  const [selected, setSelected] = useState<MailMessage | null>(null);
  const [compose, setCompose] = useState<LetterFields | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const folder = folders.some((item) => item.id === view) ? (view as MailFolder) : undefined;
    const flag = folder ? undefined : (view as MailFlag);
    const [list, nextCounts, people, rules, nextGroups, lens] = await Promise.all([
      getMailbox({ data: { folder, flag } }),
      getFolderCounts(),
      getDirectory(),
      getMailRules(),
      getMailGroups(),
      getViewState().catch(() => null),
    ]);
    setItems(list);
    setCounts(nextCounts);
    setDirectory(people);
    setParentOnly(rules.parentOnly);
    setGroups(nextGroups);
    setShield(lens?.viewing ? lens.viewing.name : null);
    window.dispatchEvent(new Event("klopt-mail"));
  }, [view]);

  useEffect(() => {
    let active = true;
    load().catch((caught) => {
      if (active) setError(errorText(caught));
    });
    return () => {
      active = false;
    };
  }, [load]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) => `${item.senderName} ${item.subject} ${item.preview} ${item.toLine}`.toLowerCase().includes(needle));
  }, [items, query]);

  const title = folders.find((item) => item.id === view)?.label ?? flagMeta.find((item) => item.id === view)?.label ?? "Postvak";

  async function openItem(item: MailListItem) {
    setCompose(null);
    setError(null);
    try {
      const message = await getMessage({ data: { id: item.id, folder: item.folder } });
      setSelected(message);
      if (item.unread) {
        setItems((current) => current.map((row) => (row.id === item.id ? { ...row, unread: false } : row)));
        window.dispatchEvent(new Event("klopt-mail"));
      }
      if (item.folder === "drafts") setCompose(letterFrom(message, "draft"));
    } catch (caught) {
      setError(errorText(caught));
    }
  }

  function blankLetter(): LetterFields {
    return { to: [], cc: [], bcc: [], subject: "", body: "", files: [] };
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      setCompose(null);
      setSelected(null);
      await load();
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100dvh-7.5rem)] lg:min-h-[calc(100dvh-3.5rem)] lg:grid-cols-[240px_minmax(280px,380px)_minmax(0,1fr)]">
      <aside className={`border-b border-line bg-page p-3 lg:block lg:border-r lg:border-b-0 ${selected || compose ? "hidden" : "block"}`}>
        {parentOnly ? (
          <p className="rounded-xl bg-surface px-3 py-2 text-sm text-muted">Je antwoordt op een leerkracht. De post van je kind zie je niet, en je begint zelf geen gesprek.</p>
        ) : (
          <button
            type="button"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-ihh-blue text-sm font-semibold text-white hover:bg-ihh-blue-hover"
            onClick={() => {
              setSelected(null);
              setCompose(blankLetter());
              void getDirectory().then(setDirectory).catch(() => undefined);
            }}
          >
            <Plus className="size-4" aria-hidden />
            Nieuw bericht
          </button>
        )}
        <p className="mt-4 hidden px-2 text-xs font-semibold tracking-wide text-muted uppercase lg:block">Postvak</p>
        <ul className="mt-2 flex gap-1 overflow-x-auto lg:flex-col">
          {folders.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    setView(item.id);
                    setSelected(null);
                    setCompose(null);
                  }}
                  className={`flex h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-sm lg:w-full ${active ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : "bg-surface lg:bg-transparent lg:hover:bg-surface"}`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className="flex-1 text-left">{item.label}</span>
                  <span className="text-xs text-muted">{counts[item.id]}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 hidden px-2 text-xs font-semibold tracking-wide text-muted uppercase lg:block">Vlaggen</p>
        <ul className="mt-2 flex gap-1 overflow-x-auto lg:flex-col">
          {flagMeta.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => {
                  setView(item.id);
                  setSelected(null);
                  setCompose(null);
                }}
                className={`flex h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-sm lg:w-full ${view === item.id ? "bg-ihh-blue-soft font-semibold text-ihh-blue" : "bg-surface lg:bg-transparent lg:hover:bg-surface"}`}
              >
                <span className={`size-3 rounded-full ${item.dot}`} />
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className={`flex min-h-0 flex-col border-line lg:border-r ${selected || compose ? "hidden lg:flex" : "flex"}`}>
        {shield ? (
          <p className="border-b border-line bg-ihh-orange-soft px-3 py-2 text-sm text-ink">
            Je bekijkt de site als {shield}. Dit postvak is het jouwe. Berichten van {shield} blijven dicht.
          </p>
        ) : null}
        <div className="flex items-center gap-2 border-b border-line p-3">
          <h1 className="text-sm font-semibold">{title}</h1>
          {query.trim() ? <span className="text-xs text-muted">{visible.length} resultaten</span> : null}
          <label className="relative ml-auto block min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Afzender, onderwerp of klas"
              className="h-9 w-full rounded-xl border border-line bg-surface pr-3 pl-8 text-sm focus:border-ihh-blue focus:ring-2 focus:ring-ihh-blue focus:outline-none"
            />
          </label>
        </div>
        {error ? <p className="px-3 py-2 text-sm text-ihh-orange">{error}</p> : null}
        <ul className="min-h-0 flex-1 overflow-auto">
          {visible.length === 0 ? (
            <li className="grid place-items-center px-6 py-16 text-center text-sm text-muted">
              <Mail className="mb-3 size-10 text-ihh-blue" aria-hidden />
              {query.trim() ? "Geen berichten voor die zoekterm." : "Deze map is leeg."}
            </li>
          ) : (
            visible.map((item) => (
              <li key={`${item.folder}-${item.id}`}>
                <button
                  type="button"
                  onClick={() => void openItem(item)}
                  className={`flex w-full flex-col gap-1 border-b border-line px-3 py-3 text-left hover:bg-ihh-blue-soft ${selected?.id === item.id && selected.folder === item.folder ? "bg-ihh-blue-soft" : ""}`}
                >
                  <span className="flex items-center gap-2">
                    <FlagDot flag={item.flag} />
                    <span className={`min-w-0 flex-1 truncate text-sm ${item.unread ? "font-semibold" : ""}`}>{item.senderName}</span>
                    <span className="shrink-0 text-xs text-muted">{item.at.slice(0, 10)}</span>
                  </span>
                  <span className={`truncate text-sm ${item.unread ? "font-semibold" : ""}`}>{item.subject}</span>
                  <span className="truncate text-xs text-muted">{item.preview || item.toLine}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </section>

      <section className={`min-h-[28rem] flex-col bg-surface ${selected || compose ? "flex" : "hidden lg:flex"}`}>
        {compose ? (
          <ComposeLetter
            key={compose.id ?? "nieuw"}
            directory={directory}
            groups={groups}
            initial={compose}
            parentOnly={parentOnly}
            busy={busy}
            onCancel={() => setCompose(null)}
            onDraft={(letter) => void run(async () => { await saveDraft({ data: letter }); })}
            onSend={(letter) => void run(async () => { await sendMessage({ data: letter }); })}
          />
        ) : selected ? (
          <article className="flex min-h-0 flex-1 flex-col">
            <header className="flex flex-wrap items-center gap-2 border-b border-line p-3">
              <button type="button" className="text-sm font-medium text-ihh-blue lg:hidden" onClick={() => setSelected(null)}>
                Terug
              </button>
              <h2 className="min-w-0 flex-1 truncate text-base font-semibold">{selected.subject}</h2>
              {selected.ack && selected.folder === "inbox" ? (
                <button type="button" className="h-9 rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-on-primary disabled:opacity-50" disabled={selected.acked} onClick={() => void run(async () => { await acknowledgeMessage({ data: selected.id }); })}>
                  {selected.acked ? "Afgetekend" : "Gelezen, voor kennisname"}
                </button>
              ) : null}
              {selected.ack && selected.ackTotal > 0 && selected.folder === "sent" ? (
                <span className="text-xs text-muted">{selected.ackDone}/{selected.ackTotal} afgetekend</span>
              ) : null}
              <button type="button" className="inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 text-sm" onClick={() => setCompose(letterFrom(selected, "reply"))}>
                <Reply className="size-4" aria-hidden /> Antwoord
              </button>
              {parentOnly ? null : (
                <button type="button" className="inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 text-sm" onClick={() => setCompose(letterFrom(selected, "forward"))}>
                  <Forward className="size-4" aria-hidden /> Doorsturen
                </button>
              )}
              {selected.folder !== "trash" ? (
                <button
                  type="button"
                  className="inline-flex size-9 items-center justify-center rounded-xl border border-line"
                  aria-label="Naar de prullenmand"
                  onClick={() => void run(async () => { await moveMessage({ data: { id: selected.id, from: selected.folder, to: "trash" } }); })}
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              ) : (
                <button
                  type="button"
                  className="h-9 rounded-xl border border-line px-3 text-sm"
                  onClick={() => void run(async () => { await moveMessage({ data: { id: selected.id, from: "trash", to: "inbox" } }); })}
                >
                  Herstellen
                </button>
              )}
            </header>
            <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2 text-sm">
              <span className="font-medium">{selected.senderName}</span>
              <span className="text-muted">aan {selected.toLine || "—"}</span>
              <span className="ml-auto text-xs text-muted">{selected.at}</span>
            </div>
            <div className="flex gap-1 px-3 py-2">
              {flagMeta.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Vlag ${item.label}`}
                  className={`size-7 rounded-full border ${selected.flag === item.id ? "border-ink" : "border-transparent"}`}
                  onClick={() => {
                    const next = selected.flag === item.id ? "" : item.id;
                    setSelected({ ...selected, flag: next });
                    void setFlag({ data: { id: selected.id, folder: selected.folder, flag: next } }).catch((caught) => setError(errorText(caught)));
                  }}
                >
                  <span className={`mx-auto block size-3 rounded-full ${item.dot}`} />
                </button>
              ))}
              <Flag className="sr-only" />
            </div>
            <div className="prose-sm min-h-0 flex-1 overflow-auto px-4 py-3 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: safeHtml(selected.body || "<p></p>") }} />
            {selected.files.length > 0 ? (
              <ul className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
                {selected.files.map((file) => (
                  <li key={file.id}>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-sm text-ihh-blue"
                      onClick={() => {
                        getMessageFile({ data: file.id }).then((loaded) => {
                          const binary = atob(loaded.content);
                          const bytes = new Uint8Array(binary.length);
                          for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
                          const url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
                          const link = document.createElement("a");
                          link.href = url;
                          link.download = loaded.name;
                          link.click();
                          URL.revokeObjectURL(url);
                        }).catch((caught) => setError(errorText(caught)));
                      }}
                    >
                      <Paperclip className="size-3.5" aria-hidden />
                      {file.name}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </article>
        ) : (
          <div className="grid flex-1 place-items-center px-6 text-center text-sm text-muted">
            <div>
              <Mail className="mx-auto mb-3 size-12 text-ihh-blue" aria-hidden />
              {parentOnly ? "Kies een bericht van een leerkracht om te antwoorden." : "Kies een bericht, of schrijf een nieuw bericht."}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function letterFrom(message: MailMessage, mode: "reply" | "forward" | "draft"): LetterFields {
  const files = mode === "draft" ? message.files.map((file) => ({ id: file.id, name: file.name, mime: file.mime })) : [];
  if (mode === "draft") {
    return {
      id: message.id,
      to: message.recipients.filter((person) => person.field === "to"),
      cc: message.recipients.filter((person) => person.field === "cc"),
      bcc: message.recipients.filter((person) => person.field === "bcc"),
      subject: message.subject === "(geen onderwerp)" ? "" : message.subject,
      body: message.body,
      files,
    };
  }
  const quoted = `<p></p><p>----</p>${message.body}`;
  if (mode === "forward") {
    return {
      to: [],
      cc: [],
      bcc: [],
      subject: message.subject.startsWith("Fw:") ? message.subject : `Fw: ${message.subject}`,
      body: quoted,
      files,
    };
  }
  return {
    to: message.answer ? [{ ...message.answer, field: "to" }] : [],
    cc: [],
    bcc: [],
    subject: message.subject.startsWith("Re:") ? message.subject : `Re: ${message.subject}`,
    body: quoted,
    replyTo: message.id,
    files,
  };
}

function FlagDot({ flag }: { flag: MailFlag }) {
  const meta = flagMeta.find((item) => item.id === flag);
  if (!meta) return <span className="size-2.5 shrink-0 rounded-full border border-line" />;
  return <span className={`size-2.5 shrink-0 rounded-full ${meta.dot}`} />;
}

import type { ReactNode } from "react";
import { ImageIcon, MessageSquareWarning, Users } from "lucide-react";
import type { ExternalLink, Notice, NoticeAction } from "@/features/start/types";
import { EditButton } from "@/features/start/editor";

function urlFor(links: ExternalLink[], placement: string | null): string | null {
  if (!placement) return null;
  return links.find((link) => link.placement === placement)?.url ?? null;
}

function TextLink({ action, links }: { action: NoticeAction; links: ExternalLink[] }) {
  const url = urlFor(links, action.linkPlacement);
  const className =
    "font-medium text-ihh-blue underline decoration-ihh-blue/30 underline-offset-2 hover:text-ihh-blue-hover";
  if (url) {
    return (
      <a href={url} className={className} target="_blank" rel="noreferrer">
        {action.label}
      </a>
    );
  }
  return (
    <button type="button" className={className}>
      {action.label}
    </button>
  );
}

function Panel({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <section id={id} className="relative scroll-mt-20 rounded-2xl border border-line bg-surface p-4 shadow-soft">
      {children}
    </section>
  );
}

function safeImage(value: string): string | null {
  if (/^https:\/\/\S+$/i.test(value)) return value;
  if (/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(value)) return value;
  return null;
}

export function NoticeBlock({ notice, links, onEdit }: { notice: Notice; links: ExternalLink[]; onEdit?: () => void }) {
  if (notice.layout === "card") {
    const image = safeImage(notice.image);
    return (
      <Panel id={notice.id}>
        {onEdit ? <span className="absolute right-3 top-3"><EditButton label="Kaart aanpassen" onClick={onEdit} /></span> : null}
        {image ? <img src={image} alt="" className="mb-3 max-h-44 w-full rounded-xl object-cover" /> : onEdit ? (
          <span className="mb-3 flex h-16 items-center justify-center rounded-xl bg-ihh-blue-soft text-ihh-blue" aria-hidden>
            <ImageIcon className="size-6" />
          </span>
        ) : null}
        <h3 className="pr-8 text-base font-semibold tracking-tight">{notice.title}</h3>
        {notice.body ? <p className="mt-2 text-sm leading-relaxed">{notice.body}</p> : null}
        {notice.actions.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {notice.actions.map((action) => {
              const url = urlFor(links, action.linkPlacement);
              const className = "inline-flex h-10 items-center rounded-xl bg-ihh-blue px-3 text-sm font-semibold text-white hover:bg-ihh-blue-hover";
              return url ? (
                <a key={action.id} href={url} className={className} target="_blank" rel="noreferrer">{action.label}</a>
              ) : (
                <span key={action.id} className={className}>{action.label}</span>
              );
            })}
          </div>
        ) : null}
      </Panel>
    );
  }

  if (notice.layout === "myro") {
    const [greeting, points, warning] = notice.body.split("\n\n");
    const [open, online] = notice.actions;
    return (
      <Panel id="myro">
        {onEdit ? <span className="absolute right-3 top-3"><EditButton label="Kader aanpassen" onClick={onEdit} /></span> : null}
        <h3 className="text-base font-semibold tracking-tight">{notice.title}</h3>
        {greeting ? <p className="mt-3 text-sm font-semibold">{greeting}</p> : null}
        <p className="mt-2 text-sm leading-relaxed">
          {open ? <TextLink action={open} links={links} /> : null} om rechtstreeks in de{" "}
          {online ? <TextLink action={online} links={links} /> : null} te komen voor:
        </p>
        {points ? <p className="mt-2 text-sm font-semibold leading-relaxed">{points}</p> : null}
        {warning ? <p className="mt-2 text-sm leading-relaxed text-muted">{warning}</p> : null}
        <p className="mt-4 inline-flex items-baseline rounded-xl border border-line bg-ihh-blue-soft px-3 py-2">
          <span className="text-2xl font-semibold tracking-tight text-ihh-blue">My</span>
          <span className="text-2xl font-semibold tracking-tight text-ihh-orange-ink">Ro</span>
        </p>
      </Panel>
    );
  }

  if (notice.layout === "incident") {
    const icon = notice.actions.find((action) => action.kind === "icon");
    const link = notice.actions.find((action) => action.kind === "link");
    return (
      <Panel id="incident">
        {onEdit ? <span className="absolute right-3 top-3"><EditButton label="Kader aanpassen" onClick={onEdit} /></span> : null}
        <h3 className="text-base font-semibold tracking-tight">{notice.title}</h3>
        <div className="mt-3 flex items-start gap-3">
          <button
            type="button"
            aria-label={icon?.label ?? "Melding doen"}
            className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ihh-orange-soft text-ihh-orange-ink"
          >
            <MessageSquareWarning className="size-5" aria-hidden />
          </button>
          <p className="text-sm leading-relaxed">{notice.body}</p>
        </div>
        {link ? (
          <p className="mt-3 text-sm">
            <TextLink action={link} links={links} />
          </p>
        ) : null}
      </Panel>
    );
  }

  if (notice.layout === "zip-links") {
    const lines = notice.body.split("\n").filter((line) => line.trim().length > 0);
    return (
      <Panel id="activiteiten">
        {onEdit ? <span className="absolute right-3 top-3"><EditButton label="Kader aanpassen" onClick={onEdit} /></span> : null}
        <h3 className="text-base font-semibold text-ihh-blue">{notice.title}</h3>
        <div className="mt-3 flex flex-col gap-3 text-sm leading-relaxed">
          <p>
            {lines[0]} {notice.actions[0] ? <TextLink action={notice.actions[0]} links={links} /> : null} om deze
            digitaal te raadplegen.
          </p>
          <p>
            {lines[1]}: {notice.actions[1] ? <TextLink action={notice.actions[1]} links={links} /> : null}
          </p>
        </div>
      </Panel>
    );
  }

  if (notice.layout === "file") {
    const file = notice.actions[0];
    return (
      <Panel id="evacuatie">
        {onEdit ? <span className="absolute right-3 top-3"><EditButton label="Kader aanpassen" onClick={onEdit} /></span> : null}
        <h3 className="text-base font-semibold text-ihh-blue">{notice.title}</h3>
        <div className="mt-3 flex items-center justify-between gap-3">
          {file ? (
            <p className="text-sm">
              <TextLink action={file} links={links} />
            </p>
          ) : null}
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ok-soft text-ok" aria-hidden>
            <Users className="size-6" />
          </span>
        </div>
      </Panel>
    );
  }

  if (notice.layout === "banner") {
    const action = notice.actions[0];
    return (
      <section id="sharepoint" className="relative scroll-mt-20">
        {onEdit ? <span className="absolute -right-1 -top-1"><EditButton label="Kader aanpassen" onClick={onEdit} /></span> : null}
        {action ? (
          <TextLink action={{ ...action, label: notice.body }} links={links} />
        ) : (
          <p className="text-sm">{notice.body}</p>
        )}
      </section>
    );
  }

  if (notice.layout === "solo-link") {
    const action = notice.actions[0];
    return (
      <section id="uitstappen" className="relative scroll-mt-20 px-1">
        {onEdit ? <span className="absolute right-0 -top-1"><EditButton label="Kader aanpassen" onClick={onEdit} /></span> : null}
        {action ? <TextLink action={action} links={links} /> : <p className="text-sm">{notice.title}</p>}
      </section>
    );
  }

  if (notice.layout === "title") {
    return (
      <Panel id={notice.id}>
        {onEdit ? <span className="absolute right-3 top-3"><EditButton label="Kader aanpassen" onClick={onEdit} /></span> : null}
        <h3 className="pr-8 text-base font-semibold tracking-tight">{notice.title}</h3>
      </Panel>
    );
  }

  return (
    <Panel id={notice.id}>
      {onEdit ? <span className="absolute right-3 top-3"><EditButton label="Kader aanpassen" onClick={onEdit} /></span> : null}
      <h3 className="pr-8 text-base font-semibold tracking-tight">{notice.title}</h3>
      {notice.body ? <p className="mt-2 text-sm leading-relaxed">{notice.body}</p> : null}
      {notice.actions.length > 0 ? (
        <div className="mt-2 flex flex-col gap-1">
          {notice.actions.map((action) => (
            <p key={action.id} className="text-sm">
              <TextLink action={action} links={links} />
            </p>
          ))}
        </div>
      ) : null}
    </Panel>
  );
}

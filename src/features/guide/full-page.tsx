import { useMemo, useState } from "react";
import { CircleHelp, Printer } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { HeadingMark } from "@/components/ui/heading";
import { Input } from "@/components/ui/input";
import { articlesFor } from "@/features/guide/full";

export function FullGuide({ admin }: { admin: boolean }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const articles = useMemo(() => {
    return articlesFor(admin).filter((article) => {
      if (!needle) return true;
      return `${article.title} ${article.group} ${article.where} ${article.text.join(" ")}`.toLowerCase().includes(needle);
    });
  }, [admin, needle]);

  let previous = "";
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[17rem_1fr] lg:items-start print:block print:max-w-none">
      <aside className="flex flex-col gap-3 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto print:hidden">
        <div>
          <p className="text-sm font-medium text-ihh-blue">Uitgebreide handleiding</p>
          <HeadingMark icon={CircleHelp}>{admin ? "Leerkracht en beheer" : "Voor leerkrachten"}</HeadingMark>
          <p className="mt-1 text-sm text-muted">Zoek een woord. Elke tekst zegt waar de knop zit en wat ze doet.</p>
        </div>
        <Input label="Zoek een functie" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="gewicht, 2FA, oudercontact" />
        <nav className="hidden flex-col gap-1 lg:flex" aria-label="Onderwerpen">
          {articles.map((article) => (
            <a key={article.id} href={`#volledig-${article.id}`} className="rounded-xl px-3 py-2 text-sm hover:bg-ihh-blue-soft">{article.title}</a>
          ))}
        </nav>
        <Link to="/handleiding" className="inline-flex h-11 items-center justify-center rounded-xl border border-line text-sm font-semibold">Korte handleiding</Link>
        <button type="button" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold" onClick={() => window.print()}><Printer className="size-4" aria-hidden />Afdrukken of bewaren als PDF</button>
      </aside>
      <div className="flex min-w-0 flex-col gap-3">
        <section className="rounded-2xl bg-ihh-blue p-5 text-on-primary print:bg-white print:text-ink">
          <p className="text-sm font-medium text-on-primary/80 print:text-ihh-blue">{admin ? "Inclusief beheer" : "Zonder beheer"}</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Alles opzoeken</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-on-primary/90 print:text-muted">De korte handleiding blijft voor de dagelijkse vraag. Hier staat per scherm waar het zit, wat het doet, en waar je moet opletten.</p>
        </section>
        {articles.length === 0 ? <p className="rounded-2xl border border-line bg-surface p-4 text-sm">Niets gevonden. Probeer een ander woord, bijvoorbeeld punten, agenda of rechten.</p> : null}
        {articles.map((article) => {
          const showGroup = article.group !== previous;
          previous = article.group;
          return (
            <div key={article.id} className="flex flex-col gap-3">
              {showGroup ? <h3 className="px-1 pt-2 text-sm font-semibold tracking-wide text-ihh-blue uppercase">{article.group}</h3> : null}
              <section id={`volledig-${article.id}`} className="scroll-mt-24 rounded-2xl border border-line bg-surface p-4 print:break-inside-avoid">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-ihh-blue">{article.where}</p>
                    <h2 className="mt-1 text-lg font-semibold">{article.title}</h2>
                  </div>
                  <a href={article.href} className="inline-flex h-10 shrink-0 items-center rounded-xl border border-line px-3 text-sm font-semibold text-ihh-blue print:hidden">Open dit scherm</a>
                </div>
                <div className="mt-3 flex flex-col gap-2">
                  {article.text.map((paragraph) => <p key={paragraph} className="text-sm leading-relaxed">{paragraph}</p>)}
                </div>
              </section>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { getMicrosoftPlaces } from "@/features/microsoft/api";

export type MicrosoftPlaces = { sharepoint: string; teams: string };

export function useMicrosoftPlaces(): MicrosoftPlaces {
  const [places, setPlaces] = useState<MicrosoftPlaces>({ sharepoint: "", teams: "" });
  useEffect(() => {
    getMicrosoftPlaces().then(setPlaces).catch(() => setPlaces({ sharepoint: "", teams: "" }));
  }, []);
  return places;
}

export function MicrosoftPlacesCard() {
  const places = useMicrosoftPlaces();
  if (!places.sharepoint && !places.teams) return null;
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-soft">
      <h2 className="text-base font-semibold">Microsoft 365</h2>
      <p className="mt-1 text-sm text-muted">Op een schooltoestel dat al bij Microsoft is aangemeld, opent dit zonder nieuw wachtwoord.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {places.sharepoint ? <PlaceLink href={places.sharepoint} label="SharePoint" /> : null}
        {places.teams ? <PlaceLink href={places.teams} label="Teams" /> : null}
      </div>
    </section>
  );
}

export function PlaceLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center rounded-xl bg-ihh-blue px-4 text-sm font-semibold text-on-primary">
      {label}
    </a>
  );
}

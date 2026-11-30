import { useEffect, useState } from "react";

export type Look = "nieuw" | "klassiek";

const key = "klopt-look";

function stored(): Look | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(key);
  if (raw === "klassiek") return "klassiek";
  if (raw === "nieuw" || raw === "kalm" || raw === "ipad") return "nieuw";
  return null;
}

export function useLook(): [Look, (next: Look) => void] {
  const [look, setLook] = useState<Look>("nieuw");
  useEffect(() => {
    const saved = stored();
    if (saved) setLook(saved);
  }, []);
  function choose(next: Look) {
    setLook(next);
    window.localStorage.setItem(key, next);
  }
  return [look, choose];
}

export function LookSwitch({ look, onChange }: { look: Look; onChange: (next: Look) => void }) {
  const back = look === "klassiek";
  return (
    <button type="button" onClick={() => onChange(back ? "nieuw" : "klassiek")} className="text-sm font-semibold text-ihh-blue">
      {back ? "Nieuwe indeling" : "Vorige indeling"}
    </button>
  );
}

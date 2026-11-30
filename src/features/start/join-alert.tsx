import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getJoinAlert } from "@/features/join/api";

export function JoinAlert() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    getJoinAlert().then((next) => setCount(next.count)).catch(() => setCount(0));
  }, []);
  if (count < 1) return null;
  return (
    <Link to="/admin/$tab" params={{ tab: "aanvragen" }} className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-ihh-orange bg-ihh-orange/15 px-4 py-3 text-sm">
      <span className="font-semibold">{count === 1 ? "1 persoon wacht op toelating." : `${count} mensen wachten op toelating.`}</span>
      <span className="font-semibold text-ihh-blue">Open de aanmeldingen</span>
    </Link>
  );
}

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function HeadingMark({
  icon: Icon,
  children,
  className,
}: {
  icon: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <h1 className={cn("flex items-center gap-2.5 text-2xl font-semibold tracking-tight", className)}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ihh-blue-soft text-ihh-blue">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0">{children}</span>
    </h1>
  );
}

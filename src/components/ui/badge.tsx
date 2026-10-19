import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
  {
    variants: {
      variant: {
        blue: "bg-ihh-blue-soft text-ihh-blue-hover",
        orange: "bg-ihh-orange-soft text-ihh-orange-ink",
        gray: "border border-line bg-chip text-muted",
        green: "bg-ok-soft text-ok",
        red: "bg-danger-soft text-danger",
      },
    },
    defaultVariants: {
      variant: "blue",
    },
  },
);

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };

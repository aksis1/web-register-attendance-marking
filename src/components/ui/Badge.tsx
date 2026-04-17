import * as React from "react";
import { cn } from "@/lib/utils";

type Intent = "neutral" | "brand" | "critical" | "warning" | "success";
type Variant = "soft" | "solid" | "pill";

type Props = React.HTMLAttributes<HTMLSpanElement> & {
  intent?: Intent;
  variant?: Variant;
};

const softMap: Record<Intent, string> = {
  neutral: "bg-surface-raised border border-stroke-neutral text-content-secondary",
  brand: "bg-surface-brand border border-stroke-brand text-content-brand",
  critical: "bg-surface-critical border border-stroke-critical text-content-critical",
  warning: "bg-surface-warning border border-stroke-warning text-content-warning",
  success: "bg-surface-success border border-stroke-success text-content-success",
};

const solidMap: Record<Intent, string> = {
  neutral: "bg-surface-inv-neutral text-content-inv-primary",
  brand: "bg-base-brand text-content-inv-primary",
  critical: "bg-base-critical text-content-inv-primary",
  warning: "bg-base-warning text-content-inv-primary",
  success: "bg-base-success text-content-inv-primary",
};

export function Badge({
  className,
  intent = "neutral",
  variant = "soft",
  ...props
}: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-[2px] text-label-s",
        variant === "pill" ? "rounded-full" : "rounded-[12px]",
        variant === "solid" ? solidMap[intent] : softMap[intent],
        className,
      )}
      {...props}
    />
  );
}

import * as React from "react";
import { cn } from "@/lib/utils";

type Option<T extends string> = {
  value: T;
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
  intent?: "brand" | "success" | "warning" | "critical";
};

type Props<T extends string> = {
  value: T | null;
  onChange: (v: T) => void;
  options: Option<T>[];
  className?: string;
};

const intentRing: Record<NonNullable<Option<string>["intent"]>, string> = {
  brand: "border-base-brand bg-surface-brand",
  success: "border-base-success bg-surface-success",
  warning: "border-base-warning bg-surface-warning",
  critical: "border-base-critical bg-surface-critical",
};

const intentText: Record<NonNullable<Option<string>["intent"]>, string> = {
  brand: "text-content-brand",
  success: "text-content-success",
  warning: "text-content-warning",
  critical: "text-content-critical",
};

export function RadioCardGroup<T extends string>({ value, onChange, options, className }: Props<T>) {
  return (
    <div className={cn("grid gap-2", className)}>
      {options.map((o) => {
        const selected = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={cn(
              "flex items-center gap-3 rounded-md border px-3 py-2 text-left transition-colors focus:outline-none focus-visible:shadow-focus",
              selected
                ? o.intent
                  ? intentRing[o.intent]
                  : "border-base-brand bg-surface-brand"
                : "border-stroke-neutral bg-surface-default hover:bg-surface-sunken",
            )}
          >
            <span
              className={cn(
                "grid h-5 w-5 shrink-0 place-items-center rounded-full border-[1.5px]",
                selected
                  ? o.intent
                    ? `${intentText[o.intent]} border-current`
                    : "border-base-brand text-base-brand"
                  : "border-stroke-neutral",
              )}
            >
              {selected && <span className="h-2.5 w-2.5 rounded-full bg-current" />}
            </span>
            <span className="flex flex-col">
              <span
                className={cn(
                  "text-label-m",
                  selected && o.intent ? intentText[o.intent] : "text-content-primary",
                )}
              >
                {o.label}
              </span>
              {o.sublabel && (
                <span className="text-body-s text-content-secondary">{o.sublabel}</span>
              )}
            </span>
            {o.icon && <span className="ml-auto">{o.icon}</span>}
          </button>
        );
      })}
    </div>
  );
}

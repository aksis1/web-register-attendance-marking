import * as React from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  checked: boolean | "indeterminate";
  onChange: (next: boolean) => void;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
};

export function Checkbox({ checked, onChange, disabled, className, ariaLabel }: Props) {
  const isChecked = checked === true;
  const isIndeterminate = checked === "indeterminate";
  const active = isChecked || isIndeterminate;

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isIndeterminate ? "mixed" : isChecked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!isChecked)}
      className={cn(
        "inline-flex h-4 w-4 items-center justify-center rounded-[2px] border-[1.5px] transition-colors",
        "focus:outline-none focus-visible:shadow-focus",
        active
          ? "bg-base-brand border-base-brand hover:bg-base-brand-hover hover:border-base-brand-hover"
          : "bg-surface-default border-stroke-neutral hover:border-base-brand",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      {isChecked && <Check className="h-3 w-3 text-content-inv-primary" strokeWidth={3} />}
      {isIndeterminate && <Minus className="h-3 w-3 text-content-inv-primary" strokeWidth={3} />}
    </button>
  );
}

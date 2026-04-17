import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };

type Props = {
  value: string;
  onChange: (v: string) => void;
  options: Option[];
  placeholder?: string;
  className?: string;
};

export function Select({ value, onChange, options, placeholder, className }: Props) {
  return (
    <div
      className={cn(
        "relative flex h-10 items-center rounded-md border border-stroke-neutral bg-surface-default px-3 hover:border-content-tertiary focus-within:border-base-brand focus-within:shadow-focus",
        className,
      )}
    >
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-full w-full flex-1 appearance-none bg-transparent pr-6 text-body-m text-content-primary focus:outline-none"
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 h-4 w-4 text-content-secondary" />
    </div>
  );
}

import * as React from "react";
import { cn } from "@/lib/utils";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  invalid?: boolean;
};

export const Input = React.forwardRef<HTMLInputElement, Props>(function Input(
  { className, leading, trailing, invalid, ...props },
  ref,
) {
  return (
    <div
      className={cn(
        "group flex h-10 items-center gap-2 rounded-md border bg-surface-default px-3",
        "focus-within:shadow-focus",
        invalid
          ? "border-base-critical focus-within:border-base-critical"
          : "border-stroke-neutral focus-within:border-base-brand hover:border-content-tertiary",
        className,
      )}
    >
      {leading && <span className="text-content-tertiary">{leading}</span>}
      <input
        ref={ref}
        className="h-full w-full flex-1 bg-transparent text-body-m text-content-primary placeholder:text-content-tertiary focus:outline-none"
        {...props}
      />
      {trailing}
    </div>
  );
});

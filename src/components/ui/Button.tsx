import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "tertiary" | "destructive" | "brand-ghost";
type Size = "sm" | "md" | "lg";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  iconOnly?: boolean;
};

const sizeMap: Record<Size, string> = {
  sm: "h-9 px-3 text-label-m",
  md: "h-10 px-4 text-label-m",
  lg: "h-12 px-5 text-label-l",
};

const sizeIconOnly: Record<Size, string> = {
  sm: "h-9 w-9",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

const variantMap: Record<Variant, string> = {
  primary:
    "bg-base-brand text-content-inv-primary hover:bg-base-brand-hover disabled:bg-base-brand/40 disabled:text-content-inv-primary/80",
  secondary:
    "bg-surface-default text-content-primary border border-stroke-neutral hover:bg-surface-sunken disabled:text-content-tertiary",
  tertiary: "bg-transparent text-content-primary hover:bg-surface-sunken disabled:text-content-tertiary",
  destructive:
    "bg-base-critical text-content-inv-primary hover:bg-[#992609] disabled:bg-content-disabled-critical",
  "brand-ghost":
    "bg-transparent text-content-brand hover:bg-surface-brand disabled:text-content-disabled-brand",
};

export const Button = React.forwardRef<HTMLButtonElement, Props>(function Button(
  { className, variant = "primary", size = "md", iconOnly, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-[Lato] transition-colors",
        "focus:outline-none focus-visible:shadow-focus",
        "disabled:cursor-not-allowed",
        iconOnly ? sizeIconOnly[size] : sizeMap[size],
        variantMap[variant],
        className,
      )}
      {...props}
    />
  );
});

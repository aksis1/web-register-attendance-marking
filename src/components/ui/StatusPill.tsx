import { cn } from "@/lib/utils";
import type { AttendanceStatus } from "@/types";

type Props = {
  status: AttendanceStatus;
  size?: "sm" | "md";
  className?: string;
};

const map = {
  P: { label: "P", long: "Present", cls: "bg-surface-success text-content-success border-stroke-success" },
  A: { label: "A", long: "Absent", cls: "bg-surface-critical text-content-critical border-stroke-critical" },
  HD: { label: "½", long: "Half day", cls: "bg-surface-warning text-content-warning border-stroke-warning" },
} as const;

export function StatusPill({ status, size = "md", className }: Props) {
  if (!status) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center text-content-tertiary",
          size === "sm" ? "h-6 w-6 text-body-s" : "h-7 w-7 text-body-m",
          className,
        )}
      >
        —
      </span>
    );
  }
  const m = map[status];
  return (
    <span
      title={m.long}
      className={cn(
        "inline-flex items-center justify-center rounded-full border font-semibold",
        size === "sm" ? "h-6 min-w-6 px-1 text-label-s" : "h-7 min-w-7 px-1.5 text-label-m",
        m.cls,
        className,
      )}
    >
      {m.label}
    </span>
  );
}

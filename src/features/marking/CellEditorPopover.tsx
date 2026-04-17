import * as React from "react";
import { createPortal } from "react-dom";
import { Camera, ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn, formatDate, formatDayOfWeek, parseISO } from "@/lib/utils";
import type { AttendanceStatus, Labour } from "@/types";

export type CellEditorDraft = {
  status: AttendanceStatus;
  hours: string;
  ot: string;
  remarks: string;
  photos: number;
};

type Props = {
  labour: Labour;
  dateIso: string;
  anchor: DOMRect;
  draft: CellEditorDraft;
  isNew: boolean;
  onSave: (next: CellEditorDraft) => void;
  onClear?: () => void;
  onClose: () => void;
};

const POPOVER_WIDTH = 360;
const POPOVER_GAP = 8;

export function CellEditorPopover({
  labour,
  dateIso,
  anchor,
  draft,
  isNew,
  onSave,
  onClear,
  onClose,
}: Props) {
  const [local, setLocal] = React.useState<CellEditorDraft>(draft);

  React.useEffect(() => {
    setLocal(draft);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [labour.id, dateIso]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) onClose();
    };
    const t = setTimeout(() => document.addEventListener("mousedown", onDown), 0);
    return () => {
      clearTimeout(t);
      document.removeEventListener("mousedown", onDown);
    };
  }, [onClose]);

  const set = (p: Partial<CellEditorDraft>) => setLocal((s) => ({ ...s, ...p }));

  const pickStatus = (status: AttendanceStatus) =>
    set({
      status,
      hours:
        local.hours ||
        (status === "P" ? "8" : status === "HD" ? "4" : status === "A" ? "0" : ""),
    });

  const canSave = local.status !== null;

  const pos = React.useMemo(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const desiredLeft = anchor.left + anchor.width / 2 - POPOVER_WIDTH / 2;
    const left = Math.max(16, Math.min(desiredLeft, vw - POPOVER_WIDTH - 16));
    const popoverMaxHeight = 440;
    const below = anchor.bottom + POPOVER_GAP;
    const above = anchor.top - POPOVER_GAP - popoverMaxHeight;
    const placeBelow = below + popoverMaxHeight < vh - 16 || above < 16;
    const top = placeBelow ? below : anchor.top - POPOVER_GAP - popoverMaxHeight;
    return { top, left } as const;
  }, [anchor]);

  const date = parseISO(dateIso);
  const dateLabel = `${formatDayOfWeek(date)}, ${formatDate(date)}`;

  return createPortal(
    <>
      <div className="fixed inset-0 z-40" />
      <div
        ref={ref}
        role="dialog"
        aria-label={`Mark attendance for ${labour.name} on ${dateLabel}`}
        style={{ top: pos.top, left: pos.left, width: POPOVER_WIDTH }}
        className="fixed z-50 flex flex-col rounded-md border border-stroke-neutral bg-surface-default shadow-lg"
      >
        <div className="flex items-start justify-between border-b border-stroke-neutral px-4 py-3">
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-label-m text-content-primary">{labour.name}</span>
            <span className="text-body-s text-content-tertiary numeric">
              {labour.id} · {labour.trade} · {dateLabel}
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-content-secondary hover:bg-surface-sunken"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-4 pt-3">
          <div className="mb-2 text-label-s uppercase tracking-wider text-content-tertiary">
            Attendance
          </div>
          <div className="grid grid-cols-3 gap-2">
            <StatusButton
              selected={local.status === "P"}
              intent="success"
              label="Present"
              onClick={() => pickStatus("P")}
            />
            <StatusButton
              selected={local.status === "HD"}
              intent="warning"
              label="Half day"
              onClick={() => pickStatus("HD")}
            />
            <StatusButton
              selected={local.status === "A"}
              intent="critical"
              label="Absent"
              onClick={() => pickStatus("A")}
            />
          </div>
        </div>

        <div
          className={cn(
            "flex flex-col gap-3 px-4 pb-3 pt-4 transition-opacity",
            local.status === null && "pointer-events-none opacity-40",
          )}
        >
          <div className="grid grid-cols-2 gap-3">
            <LabelledInput
              label="Working hours"
              placeholder="8"
              value={local.hours}
              onChange={(v) => set({ hours: v })}
              disabled={local.status === "A"}
              trailing="hrs"
            />
            <LabelledInput
              label="OT hours"
              placeholder="0"
              value={local.ot}
              onChange={(v) => set({ ot: v })}
              disabled={local.status === "A"}
              trailing="hrs"
            />
          </div>

          <div>
            <label className="mb-1 block text-label-m text-content-secondary">Remarks</label>
            <Input
              placeholder="Optional note for payroll…"
              value={local.remarks}
              onChange={(e) => set({ remarks: e.target.value })}
            />
          </div>

          <div>
            <label className="mb-1 block text-label-m text-content-secondary">Photos</label>
            <div className="flex flex-wrap items-center gap-2">
              {Array.from({ length: local.photos }).map((_, i) => (
                <div
                  key={i}
                  className="grid h-10 w-10 place-items-center rounded-md border border-stroke-neutral bg-surface-raised text-content-tertiary"
                >
                  <Camera className="h-4 w-4" />
                </div>
              ))}
              <button
                onClick={() => set({ photos: local.photos + 1 })}
                className="grid h-10 w-10 place-items-center rounded-md border border-dashed border-stroke-neutral bg-surface-default text-content-secondary hover:bg-surface-sunken"
                aria-label="Add a site photo"
              >
                <ImagePlus className="h-5 w-5" />
              </button>
              <span className="text-body-s text-content-tertiary">Attach optional site photos</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-stroke-neutral bg-surface-sunken px-4 py-3">
          {isNew ? (
            <span className="text-body-s text-content-tertiary">New entry</span>
          ) : (
            <button
              onClick={onClear}
              className="text-label-m text-content-critical hover:underline"
            >
              Clear entry
            </button>
          )}
          <div className="ml-auto flex gap-2">
            <Button variant="tertiary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={() => onSave(local)} disabled={!canSave}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}

function StatusButton({
  selected,
  intent,
  label,
  onClick,
}: {
  selected: boolean;
  intent: "success" | "warning" | "critical";
  label: string;
  onClick: () => void;
}) {
  const map = {
    success: selected
      ? "bg-base-success text-content-inv-primary border-base-success"
      : "bg-surface-default text-content-success border-stroke-success hover:bg-surface-success",
    warning: selected
      ? "bg-base-warning text-content-inv-primary border-base-warning"
      : "bg-surface-default text-content-warning border-stroke-warning hover:bg-surface-warning",
    critical: selected
      ? "bg-base-critical text-content-inv-primary border-base-critical"
      : "bg-surface-default text-content-critical border-stroke-critical hover:bg-surface-critical",
  }[intent];
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-md border px-2 text-label-m transition-colors",
        map,
      )}
    >
      {label}
    </button>
  );
}

function LabelledInput({
  label,
  placeholder,
  value,
  onChange,
  disabled,
  trailing,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  trailing?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-label-m text-content-secondary">{label}</label>
      <Input
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        trailing={
          trailing ? <span className="text-body-s text-content-tertiary">{trailing}</span> : undefined
        }
      />
    </div>
  );
}

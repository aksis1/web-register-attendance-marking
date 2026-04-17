import * as React from "react";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  MessageSquare,
  Timer,
  XCircle,
  CircleSlash,
  ImagePlus,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn, formatDate, parseISO } from "@/lib/utils";
import type { AttendanceMap, AttendanceRecord, AttendanceStatus, Labour } from "@/types";
import { attKey } from "@/types";

type PerKeyDraft = {
  status: AttendanceStatus;
  hours: string;
  ot: string;
  remarks: string;
  photos: number;
};

type Props = {
  dates: string[]; // iso, sorted
  labours: Labour[];
  selectedLabourIds: Set<string>;
  attendance: AttendanceMap;
  onCancel: () => void;
  onCommit: (next: AttendanceMap) => void;
};

const emptyDraft = (): PerKeyDraft => ({
  status: null,
  hours: "",
  ot: "",
  remarks: "",
  photos: 0,
});

export function MarkingDetailPage({
  dates,
  labours,
  selectedLabourIds,
  attendance,
  onCancel,
  onCommit,
}: Props) {
  const selectedLabours = React.useMemo(
    () => labours.filter((l) => selectedLabourIds.has(l.id)),
    [labours, selectedLabourIds],
  );
  const [activeDate, setActiveDate] = React.useState(dates[0]);

  // drafts keyed by `${labourId}__${date}`
  const [drafts, setDrafts] = React.useState<Record<string, PerKeyDraft>>(() => {
    const init: Record<string, PerKeyDraft> = {};
    for (const d of dates) {
      for (const l of selectedLabours) {
        const existing = attendance[attKey(l.id, d)];
        init[attKey(l.id, d)] = existing
          ? {
              status: existing.status,
              hours: existing.hours?.toString() ?? "",
              ot: "",
              remarks: existing.remarks ?? "",
              photos: existing.photos?.length ?? 0,
            }
          : emptyDraft();
      }
    }
    return init;
  });

  const setDraft = (k: string, patch: Partial<PerKeyDraft>) =>
    setDrafts((d) => ({ ...d, [k]: { ...(d[k] ?? emptyDraft()), ...patch } }));

  const markAll = (status: AttendanceStatus) => {
    setDrafts((d) => {
      const next = { ...d };
      for (const l of selectedLabours) {
        const k = attKey(l.id, activeDate);
        next[k] = {
          ...(next[k] ?? emptyDraft()),
          status,
          hours:
            status === "P" ? "8" : status === "HD" ? "4" : status === "A" ? "0" : "",
        };
      }
      return next;
    });
  };

  const totalCells = selectedLabours.length * dates.length;
  const markedCount = React.useMemo(
    () => Object.values(drafts).filter((d) => d.status !== null).length,
    [drafts],
  );

  const canCommit = markedCount > 0;

  const commit = () => {
    const next: AttendanceMap = { ...attendance };
    for (const d of dates) {
      for (const l of selectedLabours) {
        const key = attKey(l.id, d);
        const draft = drafts[key];
        if (!draft || draft.status === null) continue;
        const rec: AttendanceRecord = {
          labourId: l.id,
          date: d,
          status: draft.status,
          hours: Number(draft.hours) || (draft.status === "P" ? 8 : draft.status === "HD" ? 4 : 0),
          remarks: draft.remarks || undefined,
          photos: draft.photos > 0 ? Array(draft.photos).fill("photo.jpg") : undefined,
        };
        next[key] = rec;
      }
    }
    onCommit(next);
  };

  const title =
    dates.length === 1
      ? `Mark Attendance for ${formatDate(parseISO(dates[0]))} 2026`
      : `Mark Attendance for ${dates.length} days`;

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-surface-default">
      {/* Header */}
      <header className="flex h-16 items-center gap-4 border-b border-stroke-neutral px-8">
        <button
          onClick={onCancel}
          className="grid h-10 w-10 place-items-center rounded-md text-content-secondary hover:bg-surface-sunken"
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex items-baseline gap-2">
          <span className="text-heading-s text-content-primary">Mark Attendance for</span>
          <span className="text-heading-s text-content-brand">
            {dates.length === 1 ? `${formatDate(parseISO(dates[0]))} 2026` : `${dates.length} days`}
          </span>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-label-m text-content-secondary">Mark all:</span>
          <MarkAllChip intent="success" label="Present" onClick={() => markAll("P")} icon={<CheckCircle2 className="h-4 w-4" />} />
          <MarkAllChip intent="critical" label="Absent" onClick={() => markAll("A")} icon={<XCircle className="h-4 w-4" />} />
          <MarkAllChip intent="warning" label="Half Day" onClick={() => markAll("HD")} icon={<CircleSlash className="h-4 w-4" />} />
        </div>
      </header>

      {/* Date tabs */}
      {dates.length > 1 && (
        <div className="flex items-center gap-1 border-b border-stroke-neutral bg-surface-sunken px-6">
          {dates.map((d) => {
            const isActive = d === activeDate;
            const dayMarked = selectedLabours.filter(
              (l) => drafts[attKey(l.id, d)]?.status !== null && drafts[attKey(l.id, d)]?.status !== undefined,
            ).length;
            return (
              <button
                key={d}
                onClick={() => setActiveDate(d)}
                className={cn(
                  "flex h-11 items-center gap-2 border-b-2 px-4 text-label-m transition-colors",
                  isActive
                    ? "border-base-brand text-content-primary"
                    : "border-transparent text-content-secondary hover:text-content-primary",
                )}
              >
                {formatDate(parseISO(d))}
                <span
                  className={cn(
                    "grid h-5 min-w-5 place-items-center rounded-full px-1 text-label-s",
                    dayMarked === selectedLabours.length
                      ? "bg-surface-success text-content-success"
                      : dayMarked > 0
                        ? "bg-surface-brand text-content-brand"
                        : "bg-surface-raised text-content-tertiary",
                  )}
                >
                  {dayMarked}/{selectedLabours.length}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto pretty-scroll">
        <ul className="mx-auto max-w-[1200px] divide-y divide-stroke-neutral">
          {selectedLabours.map((l) => {
            const key = attKey(l.id, activeDate);
            const draft = drafts[key] ?? emptyDraft();
            return (
              <LabourRow
                key={l.id}
                labour={l}
                draft={draft}
                onPatch={(patch) => setDraft(key, patch)}
              />
            );
          })}
        </ul>
      </div>

      {/* Footer */}
      <footer className="flex items-center gap-6 border-t border-stroke-neutral bg-surface-default px-8 py-3">
        <div className="flex flex-1 items-center gap-3">
          <div className="h-1.5 w-64 overflow-hidden rounded-full bg-surface-raised">
            <div
              className="h-full rounded-full bg-base-brand transition-all"
              style={{ width: `${(markedCount / Math.max(totalCells, 1)) * 100}%` }}
            />
          </div>
          <span className="text-body-s text-content-secondary numeric">
            {markedCount}/{totalCells}
          </span>
        </div>
        <Button variant="secondary" size="md" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" size="md" disabled={!canCommit} onClick={commit}>
          Mark Attendance ({markedCount})
        </Button>
      </footer>
    </div>
  );
}

function MarkAllChip({
  intent,
  label,
  icon,
  onClick,
}: {
  intent: "success" | "critical" | "warning";
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  const cls = {
    success: "border-stroke-success text-content-success hover:bg-surface-success",
    critical: "border-stroke-critical text-content-critical hover:bg-surface-critical",
    warning: "border-stroke-warning text-content-warning hover:bg-surface-warning",
  }[intent];
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-full border bg-surface-default px-3 text-label-m transition-colors",
        cls,
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function LabourRow({
  labour,
  draft,
  onPatch,
}: {
  labour: Labour;
  draft: PerKeyDraft;
  onPatch: (p: Partial<PerKeyDraft>) => void;
}) {
  const [expanded, setExpanded] = React.useState<"hours" | "ot" | "remarks" | null>(null);

  const StatusButton = ({ value, label, intent }: {
    value: AttendanceStatus;
    label: string;
    intent: "success" | "critical" | "warning";
  }) => {
    const selected = draft.status === value;
    const stateCls = {
      success: selected
        ? "bg-base-success text-content-inv-primary border-base-success"
        : "bg-surface-default text-content-success border-stroke-success hover:bg-surface-success",
      critical: selected
        ? "bg-base-critical text-content-inv-primary border-base-critical"
        : "bg-surface-default text-content-critical border-stroke-critical hover:bg-surface-critical",
      warning: selected
        ? "bg-base-warning text-content-inv-primary border-base-warning"
        : "bg-surface-default text-content-warning border-stroke-warning hover:bg-surface-warning",
    }[intent];
    return (
      <button
        onClick={() =>
          onPatch({
            status: value,
            hours: value === "P" ? "8" : value === "HD" ? "4" : "0",
          })
        }
        className={cn(
          "inline-flex h-9 min-w-[92px] items-center justify-center rounded-md border px-4 text-label-m transition-colors",
          stateCls,
        )}
      >
        {label}
      </button>
    );
  };

  return (
    <li className="px-8 py-5">
      <div className="flex items-center gap-5">
        {/* Labour info */}
        <div className="flex w-64 min-w-0 items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-surface-raised text-label-m text-content-secondary">
            {labour.name
              .split(" ")
              .map((s) => s[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-label-m text-content-primary">{labour.name}</span>
            <span className="text-body-s text-content-tertiary numeric">
              {labour.id} · {labour.trade}
            </span>
          </div>
        </div>

        {/* Status buttons */}
        <div className="flex items-center gap-2">
          <StatusButton value="P" label="Present" intent="success" />
          <StatusButton value="A" label="Absent" intent="critical" />
          <StatusButton value="HD" label="Half Day" intent="warning" />
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Inline actions */}
        <div className="flex items-center gap-4 text-label-m text-content-brand">
          <InlineAction
            active={expanded === "hours" || draft.hours !== ""}
            onClick={() => setExpanded(expanded === "hours" ? null : "hours")}
            icon={<Clock className="h-4 w-4" />}
            label={draft.hours ? `Working hrs · ${draft.hours}h` : "Working hrs"}
            disabled={!draft.status || draft.status === "A"}
          />
          <span className="h-5 w-px bg-stroke-neutral" />
          <InlineAction
            active={expanded === "ot" || draft.ot !== ""}
            onClick={() => setExpanded(expanded === "ot" ? null : "ot")}
            icon={<Timer className="h-4 w-4" />}
            label={draft.ot ? `OT · ${draft.ot}` : "OT"}
            disabled={!draft.status || draft.status === "A"}
          />
          <span className="h-5 w-px bg-stroke-neutral" />
          <InlineAction
            active={expanded === "remarks" || draft.remarks !== ""}
            onClick={() => setExpanded(expanded === "remarks" ? null : "remarks")}
            icon={<MessageSquare className="h-4 w-4" />}
            label={draft.remarks ? "Remarks · added" : "Remarks"}
            disabled={!draft.status}
          />
        </div>

        {/* Photos */}
        <div className="flex items-center gap-2">
          {Array.from({ length: draft.photos }).map((_, i) => (
            <div
              key={i}
              className="grid h-10 w-10 place-items-center rounded-md border border-stroke-neutral bg-surface-raised text-content-tertiary"
            >
              <Camera className="h-4 w-4" />
            </div>
          ))}
          <button
            onClick={() => draft.status && onPatch({ photos: draft.photos + 1 })}
            disabled={!draft.status}
            className="grid h-10 w-10 place-items-center rounded-md border border-dashed border-stroke-neutral bg-surface-default text-content-secondary hover:bg-surface-sunken disabled:opacity-40"
            aria-label="Add photo"
          >
            <ImagePlus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Expanded inline field */}
      {expanded && (
        <div className="mt-4 pl-[292px]">
          {expanded === "hours" && (
            <Input
              placeholder="Working hours (e.g. 8)"
              value={draft.hours}
              onChange={(e) => onPatch({ hours: e.target.value })}
              className="max-w-xs"
            />
          )}
          {expanded === "ot" && (
            <Input
              placeholder="Overtime (e.g. 2h 30m)"
              value={draft.ot}
              onChange={(e) => onPatch({ ot: e.target.value })}
              className="max-w-xs"
            />
          )}
          {expanded === "remarks" && (
            <Input
              placeholder="Any note for payroll…"
              value={draft.remarks}
              onChange={(e) => onPatch({ remarks: e.target.value })}
              className="max-w-2xl"
            />
          )}
        </div>
      )}
    </li>
  );
}

function InlineAction({
  active,
  onClick,
  icon,
  label,
  disabled,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-2 whitespace-nowrap rounded-md px-1 py-1 transition-colors",
        active ? "text-content-brand" : "text-content-brand hover:opacity-80",
        disabled && "cursor-not-allowed text-content-tertiary opacity-50",
      )}
    >
      {icon}
      {label}
    </button>
  );
}

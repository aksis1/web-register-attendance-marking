import * as React from "react";
import { Camera, Check, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { cn, formatDate, parseISO } from "@/lib/utils";
import type { AttendanceMap, AttendanceRecord, AttendanceStatus, Labour } from "@/types";
import { attKey } from "@/types";

/**
 * APPROACH 1 — "Morph + Bulk Select"
 *
 * 1. User clicks "Mark attendance" → table enters marking mode:
 *      - checkbox column appears on labours
 *      - date column headers become clickable to select dates
 * 2. A docked panel at the bottom shows counts + status radio.
 * 3. Picking a status reveals optional hours / remarks / photos fields.
 * 4. "Apply" writes the same status to every (labour × date) intersection.
 */

export type MarkingControllerProps = {
  labours: Labour[];
  dates: Date[];
  attendance: AttendanceMap;
  onCommit: (next: AttendanceMap) => void;
};

export function useMarkingController({
  labours,
  dates,
  attendance,
  onCommit,
}: MarkingControllerProps) {
  const [active, setActive] = React.useState(false);
  const [selectedLabours, setSelectedLabours] = React.useState<Set<string>>(new Set());
  const [selectedDates, setSelectedDates] = React.useState<Set<string>>(new Set());
  const [status, setStatus] = React.useState<AttendanceStatus>(null);
  const [hours, setHours] = React.useState("");
  const [remarks, setRemarks] = React.useState("");
  const [photos, setPhotos] = React.useState(0);

  const reset = () => {
    setSelectedLabours(new Set());
    setSelectedDates(new Set());
    setStatus(null);
    setHours("");
    setRemarks("");
    setPhotos(0);
  };

  const start = () => {
    reset();
    setActive(true);
  };

  const cancel = () => {
    reset();
    setActive(false);
  };

  const toggleLabour = (id: string) =>
    setSelectedLabours((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const toggleAll = () =>
    setSelectedLabours((s) =>
      s.size === labours.length ? new Set() : new Set(labours.map((l) => l.id)),
    );

  const toggleDate = (iso: string) =>
    setSelectedDates((s) => {
      const n = new Set(s);
      n.has(iso) ? n.delete(iso) : n.add(iso);
      return n;
    });

  const allSelected: boolean | "indeterminate" =
    selectedLabours.size === 0
      ? false
      : selectedLabours.size === labours.length
        ? true
        : "indeterminate";

  const totalCells = selectedLabours.size * selectedDates.size;
  const canApply = status !== null && totalCells > 0;

  const apply = () => {
    if (!canApply) return;
    const next: AttendanceMap = { ...attendance };
    for (const labourId of selectedLabours) {
      for (const date of selectedDates) {
        const rec: AttendanceRecord = {
          labourId,
          date,
          status,
          hours: status === "P" ? Number(hours) || 8 : status === "HD" ? Number(hours) || 4 : 0,
          remarks: remarks || undefined,
          photos: photos > 0 ? Array(photos).fill("photo.jpg") : undefined,
        };
        next[attKey(labourId, date)] = rec;
      }
    }
    onCommit(next);
    reset();
    setActive(false);
  };

  const controllerNode = active ? (
    <BottomDock
      labourCount={selectedLabours.size}
      dateCount={selectedDates.size}
      dates={[...selectedDates].sort()}
      status={status}
      onStatus={setStatus}
      hours={hours}
      onHours={setHours}
      remarks={remarks}
      onRemarks={setRemarks}
      photos={photos}
      onAddPhoto={() => setPhotos((p) => p + 1)}
      onApply={apply}
      onCancel={cancel}
      canApply={canApply}
      totalCells={totalCells}
    />
  ) : null;

  return {
    controllerNode,
    startMarking: start,
    isActive: active,
    selectionEnabled: active,
    activeLabel: active ? "Marking…" : "Mark attendance",
    tableProps: active
      ? {
          selectedLabours,
          onToggleLabour: toggleLabour,
          onToggleAll: toggleAll,
          allSelected,
          selectedDates,
          onToggleDate: toggleDate,
        }
      : {},
  };
}

function BottomDock(props: {
  labourCount: number;
  dateCount: number;
  dates: string[];
  status: AttendanceStatus;
  onStatus: (s: AttendanceStatus) => void;
  hours: string;
  onHours: (s: string) => void;
  remarks: string;
  onRemarks: (s: string) => void;
  photos: number;
  onAddPhoto: () => void;
  onApply: () => void;
  onCancel: () => void;
  canApply: boolean;
  totalCells: number;
}) {
  const hasSelection = props.labourCount > 0 && props.dateCount > 0;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stroke-neutral bg-surface-default shadow-lg">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-4 px-8 py-4">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Badge intent="brand" variant="pill">
              Step {hasSelection ? (props.status ? 3 : 2) : 1} of 3
            </Badge>
            <div className="flex flex-col">
              <span className="text-label-m text-content-primary">
                {hasSelection
                  ? `${props.labourCount} labours × ${props.dateCount} days = ${props.totalCells} records`
                  : "Select labours (rows) and days (column headers) to continue"}
              </span>
              {hasSelection && props.dates.length > 0 && (
                <span className="text-body-s text-content-secondary">
                  {props.dates.map((d) => formatDate(parseISO(d))).join(" · ")}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="tertiary" size="md" onClick={props.onCancel}>
              <X className="h-4 w-4" />
              Cancel
            </Button>
            <Button variant="primary" size="md" onClick={props.onApply} disabled={!props.canApply}>
              <Check className="h-4 w-4" />
              Apply to {props.totalCells || 0} records
            </Button>
          </div>
        </div>

        {hasSelection && (
          <div className="grid grid-cols-[1fr_1fr] gap-6 border-t border-stroke-neutral pt-4">
            <div>
              <div className="mb-2 text-label-s uppercase tracking-wider text-content-tertiary">
                Attendance status
              </div>
              <RadioCardGroup
                value={props.status}
                onChange={props.onStatus}
                options={[
                  {
                    value: "P" as const,
                    label: "Present",
                    sublabel: "Full working day",
                    intent: "success",
                  },
                  {
                    value: "HD" as const,
                    label: "Half day",
                    sublabel: "Half of working hours",
                    intent: "warning",
                  },
                  {
                    value: "A" as const,
                    label: "Absent",
                    sublabel: "No working hours",
                    intent: "critical",
                  },
                ]}
                className="grid-cols-3 grid-flow-col"
              />
            </div>

            <div
              className={cn(
                "transition-opacity",
                props.status ? "opacity-100" : "pointer-events-none opacity-40",
              )}
            >
              <div className="mb-2 text-label-s uppercase tracking-wider text-content-tertiary">
                Details (optional)
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-label-m text-content-secondary">
                    Working hours
                  </label>
                  <Input
                    placeholder={
                      props.status === "P" ? "8" : props.status === "HD" ? "4" : "0"
                    }
                    value={props.hours}
                    onChange={(e) => props.onHours(e.target.value)}
                    disabled={props.status === "A"}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-label-m text-content-secondary">Photos</label>
                  <button
                    type="button"
                    onClick={props.onAddPhoto}
                    className="flex h-10 w-full items-center justify-between rounded-md border border-dashed border-stroke-neutral bg-surface-default px-3 text-body-m text-content-secondary hover:bg-surface-sunken"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Camera className="h-4 w-4" />
                      {props.photos > 0 ? `${props.photos} added` : "Add a site photo"}
                    </span>
                    <span className="text-label-s text-content-tertiary">Optional</span>
                  </button>
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-label-m text-content-secondary">Remarks</label>
                  <Input
                    placeholder="e.g. Overtime on basement raft, paid separately"
                    value={props.remarks}
                    onChange={(e) => props.onRemarks(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

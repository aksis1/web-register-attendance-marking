import * as React from "react";
import { ArrowRight, Calendar, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { AttendanceMap, Labour } from "@/types";
import { MarkingDetailPage } from "./MarkingDetailPage";

/**
 * APPROACH 1 — "Morph + Detail Page"
 *
 * 1. User clicks "Mark attendance" → table enters marking mode:
 *      - checkbox column appears on labours
 *      - date column headers become clickable to select dates
 * 2. A docked panel at the bottom shows counts + Continue CTA.
 * 3. Continue navigates to a full detail page where the user sets
 *    status + hours/OT/remarks/photos per labour (per date tab).
 * 4. "Mark Attendance" commits every record with a status set.
 */

export type MarkingControllerProps = {
  labours: Labour[];
  dates: Date[];
  attendance: AttendanceMap;
  onCommit: (next: AttendanceMap) => void;
};

type Phase = "idle" | "selecting" | "detailing";

export function useMarkingController({
  labours,
  dates,
  attendance,
  onCommit,
}: MarkingControllerProps) {
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [selectedLabours, setSelectedLabours] = React.useState<Set<string>>(new Set());
  const [selectedDates, setSelectedDates] = React.useState<Set<string>>(new Set());

  const reset = () => {
    setSelectedLabours(new Set());
    setSelectedDates(new Set());
  };

  const start = () => {
    reset();
    setPhase("selecting");
  };

  const cancelAll = () => {
    reset();
    setPhase("idle");
  };

  const backToSelecting = () => setPhase("selecting");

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

  const canContinue = selectedLabours.size > 0 && selectedDates.size > 0;

  const handleCommit = (next: AttendanceMap) => {
    onCommit(next);
    reset();
    setPhase("idle");
  };

  // Selection-phase dock
  const selectionDock =
    phase === "selecting" ? (
      <SelectionDock
        labourCount={selectedLabours.size}
        dateCount={selectedDates.size}
        dates={[...selectedDates].sort()}
        onContinue={() => setPhase("detailing")}
        onCancel={cancelAll}
        canContinue={canContinue}
      />
    ) : null;

  // Full-screen detail page
  const detailPage =
    phase === "detailing" ? (
      <MarkingDetailPage
        dates={[...selectedDates].sort()}
        labours={labours}
        selectedLabourIds={selectedLabours}
        attendance={attendance}
        onCancel={backToSelecting}
        onCommit={handleCommit}
      />
    ) : null;

  return {
    controllerNode: (
      <>
        {selectionDock}
        {detailPage}
      </>
    ),
    startMarking: start,
    isActive: phase !== "idle",
    selectionEnabled: phase === "selecting",
    activeLabel: phase === "selecting" ? "Marking…" : "Mark attendance",
    tableProps:
      phase === "selecting"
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

function SelectionDock(props: {
  labourCount: number;
  dateCount: number;
  dates: string[];
  onContinue: () => void;
  onCancel: () => void;
  canContinue: boolean;
}) {
  const { labourCount, dateCount, onContinue, onCancel, canContinue } = props;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stroke-neutral bg-surface-default shadow-lg">
      <div className="mx-auto flex h-[72px] w-full max-w-[1400px] items-center justify-between gap-6 px-8 py-4">
        <div className="flex items-center gap-3">
          <Badge intent="brand" variant="pill" className="h-[30px] px-[9px] text-body-m">
            Step 1 of 2
          </Badge>
          <div className="flex items-center gap-6">
            <SelectionStat
              icon={<UserRound className="h-6 w-6 text-content-secondary" />}
              label="Labours selected"
              value={labourCount > 0 ? `${labourCount} labours` : "Selection pending"}
              empty={labourCount === 0}
            />
            <SelectionStat
              icon={<Calendar className="h-6 w-6 text-content-secondary" />}
              label="Dates"
              value={dateCount > 0 ? `${dateCount} dates` : "Selection pending"}
              empty={dateCount === 0}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="tertiary" size="md" onClick={onCancel}>
            <X className="h-4 w-4" />
            Cancel
          </Button>
          <Button variant="primary" size="md" onClick={onContinue} disabled={!canContinue}>
            Continue to mark attendance
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function SelectionStat({
  icon,
  label,
  value,
  empty,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  empty: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-sm bg-surface-sunken">
        {icon}
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-body-m text-content-secondary">{label}</span>
        <span
          className={cn(
            "text-label-m",
            empty ? "text-content-critical" : "text-content-primary",
          )}
        >
          {value}
        </span>
      </div>
    </div>
  );
}

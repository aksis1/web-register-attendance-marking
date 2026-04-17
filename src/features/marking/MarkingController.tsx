import * as React from "react";
import { ArrowRight, Calendar, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { AttendanceMap, AttendanceRecord, Labour } from "@/types";
import { attKey } from "@/types";
import { MarkingDetailPage } from "./MarkingDetailPage";
import { CellEditorPopover, type CellEditorDraft } from "./CellEditorPopover";

/**
 * HYBRID — "Direct cell editing + opt-in bulk selection"
 *
 *   Default (idle) behaviour
 *     • Cell hover affordance is always on:
 *         - empty cell → dashed `+`
 *         - filled cell → pencil/edit
 *     • Click a cell → inline popover anchored to the cell.
 *     • The popover handles P/HD/A + Working hrs + OT + Remarks + Photos.
 *     • Save commits that single cell. ESC / outside-click / Cancel
 *       close without saving.
 *
 *   Explicit "Mark attendance" CTA
 *     • Kicks the table into BULK-SELECTING mode:
 *         - checkbox column on labours
 *         - checkbox on date column headers
 *         - bottom selection dock (labours selected + dates)
 *         - cell hover affordance disabled while in this mode
 *     • Continue → BULK-DETAILING (full-screen detail page, per-labour
 *       status + fields, per-date tabs).
 *     • Cancel at any point returns to IDLE.
 */

export type MarkingControllerProps = {
  labours: Labour[];
  dates: Date[];
  attendance: AttendanceMap;
  onCommit: (next: AttendanceMap) => void;
};

type Phase = "idle" | "bulk-selecting" | "bulk-detailing";

type ActiveCell = { labourId: string; date: string; rect: DOMRect };

const emptyDraft = (): CellEditorDraft => ({
  status: null,
  hours: "",
  ot: "",
  remarks: "",
  photos: 0,
});

export function useMarkingController({
  labours,
  dates: _dates,
  attendance,
  onCommit,
}: MarkingControllerProps) {
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [selectedLabours, setSelectedLabours] = React.useState<Set<string>>(new Set());
  const [selectedDates, setSelectedDates] = React.useState<Set<string>>(new Set());
  const [cell, setCell] = React.useState<ActiveCell | null>(null);

  // ─── Bulk flow ────────────────────────────────────────────────────────────

  const resetBulk = () => {
    setSelectedLabours(new Set());
    setSelectedDates(new Set());
  };

  const startBulk = () => {
    setCell(null); // close any open cell popover
    resetBulk();
    setPhase("bulk-selecting");
  };

  const cancelBulk = () => {
    resetBulk();
    setPhase("idle");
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

  const canContinue = selectedLabours.size > 0 && selectedDates.size > 0;

  const handleBulkCommit = (next: AttendanceMap) => {
    onCommit(next);
    resetBulk();
    setPhase("idle");
  };

  // ─── Cell flow ────────────────────────────────────────────────────────────

  const handleCellClick = (labourId: string, date: string, el: HTMLElement) => {
    // Only active in idle mode — bulk mode makes cells inert.
    if (phase !== "idle") return;
    const rect = el.getBoundingClientRect();
    setCell({ labourId, date, rect });
  };

  const labour = cell ? labours.find((l) => l.id === cell.labourId) ?? null : null;
  const currentRecord = cell ? attendance[attKey(cell.labourId, cell.date)] : undefined;

  const draft: CellEditorDraft = React.useMemo(() => {
    if (!currentRecord) return emptyDraft();
    return {
      status: currentRecord.status,
      hours: currentRecord.hours?.toString() ?? "",
      ot: "",
      remarks: currentRecord.remarks ?? "",
      photos: currentRecord.photos?.length ?? 0,
    };
  }, [currentRecord]);

  const saveCell = (next: CellEditorDraft) => {
    if (!cell) return;
    const { labourId, date } = cell;
    const rec: AttendanceRecord = {
      labourId,
      date,
      status: next.status,
      hours:
        Number(next.hours) ||
        (next.status === "P" ? 8 : next.status === "HD" ? 4 : 0),
      remarks: next.remarks || undefined,
      photos: next.photos > 0 ? Array(next.photos).fill("photo.jpg") : undefined,
    };
    onCommit({ ...attendance, [attKey(labourId, date)]: rec });
    setCell(null);
  };

  const clearCell = () => {
    if (!cell) return;
    const next = { ...attendance };
    delete next[attKey(cell.labourId, cell.date)];
    onCommit(next);
    setCell(null);
  };

  // ─── Rendered nodes ───────────────────────────────────────────────────────

  const selectionDock =
    phase === "bulk-selecting" ? (
      <SelectionDock
        labourCount={selectedLabours.size}
        dateCount={selectedDates.size}
        onContinue={() => setPhase("bulk-detailing")}
        onCancel={cancelBulk}
        canContinue={canContinue}
      />
    ) : null;

  const detailPage =
    phase === "bulk-detailing" ? (
      <MarkingDetailPage
        dates={[...selectedDates].sort()}
        labours={labours}
        selectedLabourIds={selectedLabours}
        attendance={attendance}
        onCancel={() => setPhase("bulk-selecting")}
        onCommit={handleBulkCommit}
      />
    ) : null;

  const cellPopover =
    phase === "idle" && cell && labour ? (
      <CellEditorPopover
        labour={labour}
        dateIso={cell.date}
        anchor={cell.rect}
        draft={draft}
        isNew={!currentRecord}
        onSave={saveCell}
        onClear={currentRecord ? clearCell : undefined}
        onClose={() => setCell(null)}
      />
    ) : null;

  return {
    controllerNode: (
      <>
        {selectionDock}
        {detailPage}
        {cellPopover}
      </>
    ),
    startMarking: startBulk,
    isActive: phase !== "idle",
    selectionEnabled: phase === "bulk-selecting",
    activeLabel: phase === "bulk-selecting" ? "Marking…" : "Mark attendance",
    tableProps: ((): Record<string, unknown> => {
      if (phase === "bulk-selecting") {
        return {
          selectedLabours,
          onToggleLabour: toggleLabour,
          onToggleAll: toggleAll,
          allSelected,
          selectedDates,
          onToggleDate: toggleDate,
        };
      }
      if (phase === "idle") {
        return {
          onCellClick: handleCellClick,
          activeCell: cell ? { labourId: cell.labourId, date: cell.date } : null,
          cellCursor: "edit" as const,
        };
      }
      return {};
    })(),
  };
}

function SelectionDock(props: {
  labourCount: number;
  dateCount: number;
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

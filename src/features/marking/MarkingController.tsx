import * as React from "react";
import { Check, Info, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { AttendanceMap, AttendanceRecord, Labour } from "@/types";
import { attKey } from "@/types";
import { CellEditorPopover, type CellEditorDraft } from "./CellEditorPopover";

/**
 * APPROACH 2 — "Direct attendance marking from table"
 *
 * 1. User clicks "Mark attendance" → the table enters edit mode:
 *      - Empty cells show a dashed `+` on hover
 *      - Filled cells show a pencil edit icon on hover
 * 2. Clicking any cell opens an inline popover anchored to that cell.
 * 3. Popover pre-fills with the existing record (or empty for new).
 *      Picking P/HD/A reveals Working hours, OT, Remarks, Photos.
 *      Explicit Save commits the single record; Cancel / outside-click
 *      / ESC closes without saving.
 * 4. Clicking another cell while the popover is open moves it to the
 *    new cell, discarding any unsaved draft from the previous cell.
 */

export type MarkingControllerProps = {
  labours: Labour[];
  dates: Date[];
  attendance: AttendanceMap;
  onCommit: (next: AttendanceMap) => void;
};

type ActiveCell = {
  labourId: string;
  date: string;
  rect: DOMRect;
};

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
  const [active, setActive] = React.useState(false);
  const [cell, setCell] = React.useState<ActiveCell | null>(null);

  const start = () => setActive(true);

  const cancelAll = () => {
    setCell(null);
    setActive(false);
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
    if (!cell || !labour) return;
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
    const key = attKey(cell.labourId, cell.date);
    const next = { ...attendance };
    delete next[key];
    onCommit(next);
    setCell(null);
  };

  const handleCellClick = (labourId: string, date: string, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    setCell({ labourId, date, rect });
  };

  // If the window scrolls/resizes while the popover is open, recompute the anchor
  React.useEffect(() => {
    if (!cell) return;
    const update = () => {
      // find the active cell by querying the DOM via data attributes would be
      // ideal — fall back to closing on heavy layout changes to stay safe
      setCell((c) => (c ? { ...c } : c));
    };
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [cell]);

  const popover =
    active && cell && labour ? (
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

  const controllerNode = (
    <>
      {active && <EditModeHintBar onCancel={cancelAll} />}
      {popover}
    </>
  );

  return {
    controllerNode,
    startMarking: start,
    isActive: active,
    selectionEnabled: false,
    activeLabel: active ? "Exit marking mode" : "Mark attendance",
    tableProps: active
      ? {
          onCellClick: handleCellClick,
          activeCell: cell ? { labourId: cell.labourId, date: cell.date } : null,
          cellCursor: "edit" as const,
        }
      : {},
  };
}

function EditModeHintBar({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stroke-brand bg-surface-brand shadow-md">
      <div className="mx-auto flex h-[60px] w-full max-w-[1400px] items-center justify-between gap-6 px-8">
        <div className="flex items-center gap-3">
          <Badge intent="brand" variant="pill" className="h-[30px] px-[9px] text-body-m">
            Marking mode
          </Badge>
          <div className="flex items-center gap-2 text-label-m text-content-brand">
            <Info className="h-4 w-4" />
            Click any cell to edit attendance — hover to see the
            <span className="mx-1 inline-flex items-center gap-1 rounded-md bg-surface-default px-1.5 py-0.5 text-content-brand">
              <Check className="h-3 w-3" />
              edit
            </span>
            or
            <span className="mx-1 inline-flex items-center gap-1 rounded-md bg-surface-default px-1.5 py-0.5 text-content-brand">
              + add
            </span>
            affordance.
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={onCancel}>
          <X className="h-4 w-4" />
          Exit marking mode
        </Button>
      </div>
    </div>
  );
}

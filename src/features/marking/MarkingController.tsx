import * as React from "react";
import type { AttendanceMap, Labour } from "@/types";

/**
 * Base MarkingController — no-op.
 * Each approach branch replaces this file with its own controller
 * implementation that renders the marking UI.
 */

export type MarkingControllerHandle = {
  /** Open / start the marking flow. */
  open: () => void;
  /** Whether flow is currently active. */
  isActive: boolean;
  /** Selection-enable hints for RegisterTable. */
  selectionEnabled?: boolean;
};

export type MarkingControllerProps = {
  labours: Labour[];
  dates: Date[];
  attendance: AttendanceMap;
  onCommit: (next: AttendanceMap) => void;
};

export function useMarkingController(_props: MarkingControllerProps) {
  const [open, setOpen] = React.useState(false);
  return {
    controllerNode: open ? (
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto mb-6 w-[560px] rounded-md border border-stroke-neutral bg-surface-default p-6 text-center shadow-lg">
        <div className="text-heading-s text-content-primary">Mark attendance</div>
        <p className="mt-2 text-body-m text-content-secondary">
          This branch (<code>main</code>) ships the shared register only.
          <br />
          Check out one of the three approach branches to try a marking flow.
        </p>
        <button
          onClick={() => setOpen(false)}
          className="mt-4 inline-flex h-10 items-center rounded-md bg-base-brand px-4 text-label-m text-content-inv-primary hover:bg-base-brand-hover"
        >
          Got it
        </button>
      </div>
    ) : null,
    startMarking: () => setOpen(true),
    isActive: open,
    selectionEnabled: false,
    // Cell / table props consumed by RegisterTable
    tableProps: {} as Record<string, unknown>,
    activeLabel: "Mark attendance",
  };
}

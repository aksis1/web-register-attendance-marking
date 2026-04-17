import * as React from "react";
import { Pencil, Plus } from "lucide-react";
import { cn, formatDayOfWeek, isoDate } from "@/lib/utils";
import type { AttendanceMap, Labour } from "@/types";
import { attKey } from "@/types";
import { Checkbox } from "@/components/ui/Checkbox";
import { StatusPill } from "@/components/ui/StatusPill";

type Props = {
  dates: Date[];
  labours: Labour[];
  attendance: AttendanceMap;
  // Selection (optional — used by marking flows)
  selectedLabours?: Set<string>;
  onToggleLabour?: (id: string) => void;
  onToggleAll?: () => void;
  allSelected?: boolean | "indeterminate";
  selectedDates?: Set<string>; // yyyy-mm-dd
  onToggleDate?: (iso: string) => void;
  // Cell interaction
  onCellClick?: (labourId: string, dateIso: string, target: HTMLElement) => void;
  activeCell?: { labourId: string; date: string } | null;
  // Display mode
  selectionEnabled?: boolean; // show checkboxes column / clickable date headers
  cellCursor?: "default" | "edit";
};

export function RegisterTable({
  dates,
  labours,
  attendance,
  selectedLabours,
  onToggleLabour,
  onToggleAll,
  allSelected,
  selectedDates,
  onToggleDate,
  onCellClick,
  activeCell,
  selectionEnabled,
  cellCursor = "default",
}: Props) {
  return (
    <div className="overflow-x-auto pretty-scroll rounded-md border border-stroke-neutral bg-surface-default">
      <table className="w-full min-w-[1000px] border-collapse">
        <thead>
          <tr className="h-12 bg-surface-sunken text-content-secondary">
            {selectionEnabled && (
              <th className="w-10 border-b border-stroke-neutral px-3">
                <Checkbox
                  checked={allSelected ?? false}
                  onChange={() => onToggleAll?.()}
                  ariaLabel="Select all labours"
                />
              </th>
            )}
            <th className="sticky left-0 z-10 min-w-[240px] border-b border-stroke-neutral bg-surface-sunken px-4 text-left text-label-m">
              Labour
            </th>
            <th className="min-w-[140px] border-b border-stroke-neutral px-4 text-left text-label-m">
              Trade
            </th>
            {dates.map((d) => {
              const iso = isoDate(d);
              const selected = selectedDates?.has(iso);
              const clickable = Boolean(onToggleDate);
              return (
                <th
                  key={iso}
                  onClick={() => clickable && onToggleDate?.(iso)}
                  className={cn(
                    "min-w-[88px] border-b border-stroke-neutral px-3 text-center",
                    clickable && "cursor-pointer select-none hover:bg-surface-raised",
                    selected && "bg-surface-brand text-content-brand",
                  )}
                >
                  <div className="inline-flex items-center justify-center gap-2">
                    {clickable && (
                      <span onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selected ?? false}
                          onChange={() => onToggleDate?.(iso)}
                          ariaLabel={`Select ${formatDayOfWeek(d)} ${d.getDate()}`}
                        />
                      </span>
                    )}
                    <span className="text-label-m numeric">
                      {formatDayOfWeek(d)}, {d.getDate()}
                    </span>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {labours.map((l) => {
            const isSelected = selectedLabours?.has(l.id);
            return (
              <tr
                key={l.id}
                className={cn(
                  "h-12 border-b border-stroke-neutral",
                  isSelected ? "bg-surface-brand" : "bg-surface-default hover:bg-surface-sunken",
                )}
              >
                {selectionEnabled && (
                  <td className="px-3">
                    <Checkbox
                      checked={isSelected ?? false}
                      onChange={() => onToggleLabour?.(l.id)}
                      ariaLabel={`Select ${l.name}`}
                    />
                  </td>
                )}
                <td
                  className={cn(
                    "sticky left-0 z-[1] border-r border-stroke-neutral/50 px-4",
                    isSelected ? "bg-surface-brand" : "bg-inherit",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="grid h-8 w-8 place-items-center rounded-full bg-surface-raised text-label-s text-content-secondary">
                      {l.name
                        .split(" ")
                        .map((s) => s[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="text-body-m text-content-primary">{l.name}</span>
                      <span className="text-body-s text-content-tertiary numeric">
                        {l.id} · ₹{l.dailyWage}/day
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-4 text-body-m text-content-secondary">{l.trade}</td>
                {dates.map((d) => {
                  const iso = isoDate(d);
                  const rec = attendance[attKey(l.id, iso)];
                  const isActive =
                    activeCell?.labourId === l.id && activeCell?.date === iso;
                  const clickable = Boolean(onCellClick);
                  const editMode = cellCursor === "edit" && clickable;
                  const hasStatus = Boolean(rec?.status);
                  return (
                    <td
                      key={iso}
                      className={cn(
                        "group relative px-2 text-center align-middle",
                        clickable &&
                          (editMode
                            ? "cursor-pointer hover:bg-surface-brand/60"
                            : "cursor-pointer hover:bg-surface-sunken"),
                        isActive && "bg-surface-brand ring-2 ring-inset ring-base-brand",
                      )}
                      onClick={(e) => clickable && onCellClick?.(l.id, iso, e.currentTarget)}
                    >
                      <div className="relative inline-flex items-center justify-center">
                        {editMode ? (
                          <>
                            {/* Visible status (or placeholder) — dimmed on hover so the
                                action icon can take focus */}
                            <span
                              className={cn(
                                "transition-opacity",
                                !isActive && "group-hover:opacity-0",
                              )}
                            >
                              <StatusPill status={rec?.status ?? null} />
                            </span>
                            {/* Hover affordance: edit on filled, + on empty */}
                            <span
                              className={cn(
                                "absolute inset-0 grid place-items-center opacity-0 transition-opacity",
                                !isActive && "group-hover:opacity-100",
                              )}
                            >
                              {hasStatus ? (
                                <span className="grid h-7 w-7 place-items-center rounded-full border border-base-brand bg-surface-default text-content-brand shadow-sm">
                                  <Pencil className="h-3.5 w-3.5" />
                                </span>
                              ) : (
                                <span className="grid h-7 w-7 place-items-center rounded-full border border-dashed border-base-brand bg-surface-default text-content-brand">
                                  <Plus className="h-4 w-4" />
                                </span>
                              )}
                            </span>
                          </>
                        ) : (
                          <StatusPill status={rec?.status ?? null} />
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

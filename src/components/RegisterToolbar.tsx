import * as React from "react";
import { Calendar, Download, Filter, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

type Props = {
  rangeStart: Date;
  rangeEnd: Date;
  trade: string;
  onTradeChange: (v: string) => void;
  trades: string[];
  onMarkAttendance: () => void;
  markLabel?: string;
  markActive?: boolean;
  presentCount: number;
  absentCount: number;
  halfDayCount: number;
  totalLabours: number;
};

export function RegisterToolbar({
  rangeStart,
  rangeEnd,
  trade,
  onTradeChange,
  trades,
  onMarkAttendance,
  markLabel = "Mark attendance",
  markActive,
  presentCount,
  absentCount,
  halfDayCount,
  totalLabours,
}: Props) {
  return (
    <div className="mb-4 flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-heading-l text-content-primary">Attendance register</h1>
          <p className="mt-1 text-body-m text-content-secondary">
            {formatDate(rangeStart)} – {formatDate(rangeEnd)} · {totalLabours} labours on roster
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="md">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button variant="secondary" size="md">
            <Upload className="h-4 w-4" />
            Bulk upload
          </Button>
          <Button variant="primary" size="md" onClick={onMarkAttendance}>
            <Plus className="h-4 w-4" />
            {markLabel}
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="flex h-9 items-center gap-2 rounded-md border border-stroke-neutral bg-surface-default px-3 text-label-m text-content-primary hover:bg-surface-sunken">
          <Calendar className="h-4 w-4 text-content-secondary" />
          Last 7 days
        </button>
        <Select
          value={trade}
          onChange={onTradeChange}
          options={[{ value: "all", label: "All trades" }, ...trades.map((t) => ({ value: t, label: t }))]}
          className="w-44"
        />
        <button className="flex h-9 items-center gap-2 rounded-md border border-stroke-neutral bg-surface-default px-3 text-label-m text-content-primary hover:bg-surface-sunken">
          <Filter className="h-4 w-4 text-content-secondary" />
          More filters
        </button>
        <div className="ml-auto flex items-center gap-2">
          <Badge intent="success" variant="pill">Present · {presentCount}</Badge>
          <Badge intent="critical" variant="pill">Absent · {absentCount}</Badge>
          <Badge intent="warning" variant="pill">Half day · {halfDayCount}</Badge>
        </div>
      </div>
      {markActive && (
        <div className="rounded-md border border-stroke-brand bg-surface-brand px-4 py-2 text-body-m text-content-brand">
          Marking mode active — follow the on-screen hints to record today's attendance.
        </div>
      )}
    </div>
  );
}

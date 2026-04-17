import * as React from "react";
import { AppShell } from "@/components/AppShell";
import { RegisterToolbar } from "@/components/RegisterToolbar";
import { RegisterTable } from "@/components/RegisterTable";
import { LABOURS, TRADES, seedAttendance } from "@/data/labours";
import { addDays, isoDate, rangeDays } from "@/lib/utils";
import { attKey } from "@/types";
import { useMarkingController } from "@/features/marking/MarkingController";
import type { AttendanceMap } from "@/types";

export default function App() {
  const today = React.useMemo(() => new Date(2026, 3, 17), []); // 17 Apr 2026 (fixed for demo)
  const dates = React.useMemo(() => rangeDays(addDays(today, -6), 7), [today]);

  const [attendance, setAttendance] = React.useState<AttendanceMap>(() => seedAttendance(today));
  const [trade, setTrade] = React.useState("all");

  const labours = React.useMemo(
    () => (trade === "all" ? LABOURS : LABOURS.filter((l) => l.trade === trade)),
    [trade],
  );

  const marking = useMarkingController({
    labours,
    dates,
    attendance,
    onCommit: setAttendance,
  });

  // Stats computed on the last fully-marked day (yesterday) for demo
  const statDay = isoDate(addDays(today, -1));
  const { presentCount, absentCount, halfDayCount } = React.useMemo(() => {
    let p = 0, a = 0, h = 0;
    for (const l of labours) {
      const r = attendance[attKey(l.id, statDay)];
      if (r?.status === "P") p++;
      else if (r?.status === "A") a++;
      else if (r?.status === "HD") h++;
    }
    return { presentCount: p, absentCount: a, halfDayCount: h };
  }, [attendance, labours, statDay]);

  return (
    <AppShell>
      <RegisterToolbar
        rangeStart={dates[0]}
        rangeEnd={dates[dates.length - 1]}
        trade={trade}
        onTradeChange={setTrade}
        trades={TRADES}
        onMarkAttendance={marking.startMarking}
        markLabel={marking.activeLabel}
        markActive={marking.isActive}
        presentCount={presentCount}
        absentCount={absentCount}
        halfDayCount={halfDayCount}
        totalLabours={labours.length}
      />

      <RegisterTable
        dates={dates}
        labours={labours}
        attendance={attendance}
        selectionEnabled={marking.selectionEnabled}
        {...(marking.tableProps as Record<string, never>)}
      />

      {marking.controllerNode}
    </AppShell>
  );
}

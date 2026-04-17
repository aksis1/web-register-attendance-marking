export type AttendanceStatus = "P" | "A" | "HD" | null;

export type Labour = {
  id: string;
  name: string;
  trade: string;
  contractor?: string;
  dailyWage: number;
};

export type AttendanceRecord = {
  labourId: string;
  date: string; // yyyy-mm-dd
  status: AttendanceStatus;
  hours?: number;
  remarks?: string;
  photos?: string[];
};

export type AttendanceMap = Record<string, AttendanceRecord>; // key: `${labourId}__${date}`

export const attKey = (labourId: string, date: string) => `${labourId}__${date}`;

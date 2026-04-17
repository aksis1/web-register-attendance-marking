import type { Labour, AttendanceMap, AttendanceRecord } from "@/types";
import { attKey } from "@/types";
import { isoDate, addDays } from "@/lib/utils";

export const TRADES = [
  "Mason",
  "Helper",
  "Carpenter",
  "Bar bender",
  "Painter",
  "Plumber",
  "Electrician",
  "Welder",
];

export const LABOURS: Labour[] = [
  { id: "LB-1042", name: "Ramesh Kumar", trade: "Mason", contractor: "Agrawal Contractors", dailyWage: 750 },
  { id: "LB-1043", name: "Sunil Yadav", trade: "Helper", contractor: "Agrawal Contractors", dailyWage: 550 },
  { id: "LB-1044", name: "Mahesh Bhai", trade: "Carpenter", contractor: "Bharti Enterprise", dailyWage: 850 },
  { id: "LB-1045", name: "Ravi Prakash", trade: "Bar bender", contractor: "Bharti Enterprise", dailyWage: 800 },
  { id: "LB-1046", name: "Prakash Singh", trade: "Painter", contractor: "Paint Masters", dailyWage: 700 },
  { id: "LB-1047", name: "Dinesh Patel", trade: "Plumber", contractor: "SKR Plumbing", dailyWage: 900 },
  { id: "LB-1048", name: "Vikram Rana", trade: "Electrician", contractor: "Rana Electricals", dailyWage: 950 },
  { id: "LB-1049", name: "Rohit Sharma", trade: "Welder", contractor: "Rana Electricals", dailyWage: 900 },
  { id: "LB-1050", name: "Kamal Joshi", trade: "Mason", contractor: "Agrawal Contractors", dailyWage: 750 },
  { id: "LB-1051", name: "Amit Chauhan", trade: "Helper", contractor: "Agrawal Contractors", dailyWage: 550 },
  { id: "LB-1052", name: "Pankaj Tiwari", trade: "Carpenter", contractor: "Bharti Enterprise", dailyWage: 850 },
  { id: "LB-1053", name: "Shyam Mehta", trade: "Mason", contractor: "Agrawal Contractors", dailyWage: 750 },
  { id: "LB-1054", name: "Gopal Das", trade: "Helper", contractor: "Bharti Enterprise", dailyWage: 550 },
  { id: "LB-1055", name: "Harish Bhatia", trade: "Painter", contractor: "Paint Masters", dailyWage: 700 },
  { id: "LB-1056", name: "Naresh Bhist", trade: "Bar bender", contractor: "Bharti Enterprise", dailyWage: 800 },
];

/** Seed last 7 days with realistic attendance patterns. Today is not yet marked. */
export function seedAttendance(today: Date): AttendanceMap {
  const map: AttendanceMap = {};
  for (let i = 7; i >= 1; i--) {
    const date = isoDate(addDays(today, -i));
    LABOURS.forEach((l, idx) => {
      // mix presents, an absent here and there, a half-day
      let status: AttendanceRecord["status"] = "P";
      if ((idx + i) % 11 === 0) status = "A";
      else if ((idx + i) % 7 === 0) status = "HD";
      const rec: AttendanceRecord = {
        labourId: l.id,
        date,
        status,
        hours: status === "P" ? 8 : status === "HD" ? 4 : 0,
      };
      map[attKey(l.id, date)] = rec;
    });
  }
  return map;
}

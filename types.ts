export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  LATE = 'LATE',
  LEAVE = 'LEAVE',
  HALF_DAY = 'HALF_DAY',
  BREAK = 'BREAK',
  UNMARKED = 'UNMARKED'
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  defaultLocation?: string; // e.g. "Head Office", "Site A"
  isProprietor?: boolean;   // Identifies the business owner
  salary?: number;          // Monthly Salary
}

export interface AttendanceRecord {
  employeeId: string;
  status: AttendanceStatus;
  location?: string; // Location string (e.g. "Office", "Remote", or "Lat,Long")
  note?: string; // Optional note for specific reason (e.g., "Sick leave", "Traffic")
  checkInTime?: number; // Timestamp (ms) when marked PRESENT
  breakStartTime?: number; // Timestamp (ms) when break started
}

export interface DailyLog {
  date: string; // ISO Date string YYYY-MM-DD
  records: Record<string, AttendanceRecord>; // Map employeeId to record
}

export interface AppState {
  employees: Employee[];
  logs: Record<string, DailyLog>; // Map date to log
}
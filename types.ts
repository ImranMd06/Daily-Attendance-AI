export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  ABSENT = 'ABSENT',
  LATE = 'LATE',
  LEAVE = 'LEAVE',
  UNMARKED = 'UNMARKED'
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
}

export interface AttendanceRecord {
  employeeId: string;
  status: AttendanceStatus;
  note?: string; // Optional note for specific reason (e.g., "Sick leave", "Traffic")
}

export interface DailyLog {
  date: string; // ISO Date string YYYY-MM-DD
  records: Record<string, AttendanceRecord>; // Map employeeId to record
}

export interface AppState {
  employees: Employee[];
  logs: Record<string, DailyLog>; // Map date to log
}
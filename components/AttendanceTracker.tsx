import React from 'react';
import { Employee, AttendanceStatus, DailyLog } from '../types';

interface AttendanceTrackerProps {
  date: string;
  employees: Employee[];
  log: DailyLog | undefined;
  onUpdateStatus: (employeeId: string, status: AttendanceStatus, note?: string) => void;
}

const statusColors = {
  [AttendanceStatus.PRESENT]: 'bg-green-100 text-green-800 border-green-200',
  [AttendanceStatus.ABSENT]: 'bg-red-100 text-red-800 border-red-200',
  [AttendanceStatus.LATE]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [AttendanceStatus.LEAVE]: 'bg-purple-100 text-purple-800 border-purple-200',
  [AttendanceStatus.UNMARKED]: 'bg-gray-100 text-gray-500 border-gray-200',
};

export const AttendanceTracker: React.FC<AttendanceTrackerProps> = ({
  date,
  employees,
  log,
  onUpdateStatus,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Attendance Tracker</h2>
          <p className="text-sm text-gray-500">Mark status for {date}</p>
        </div>
        <div className="text-xs text-gray-500 bg-white px-3 py-1 rounded border">
          {employees.length} Members
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        {employees.length === 0 ? (
            <div className="p-8 text-center text-gray-500">Please add employees in the Team tab first.</div>
        ) : (
            employees.map((emp) => {
            const record = log?.records[emp.id];
            const currentStatus = record?.status || AttendanceStatus.UNMARKED;
            const currentNote = record?.note || '';

            return (
                <div key={emp.id} className="p-4 flex flex-col md:flex-row md:items-center gap-4 hover:bg-gray-50 transition">
                <div className="flex-1 min-w-[200px]">
                    <h3 className="font-medium text-gray-900">{emp.name}</h3>
                    <p className="text-xs text-gray-500">{emp.role}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                    {[
                    AttendanceStatus.PRESENT,
                    AttendanceStatus.ABSENT,
                    AttendanceStatus.LATE,
                    AttendanceStatus.LEAVE,
                    ].map((status) => (
                    <button
                        key={status}
                        onClick={() => onUpdateStatus(emp.id, status)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-all ${
                        currentStatus === status
                            ? statusColors[status] + ' ring-2 ring-offset-1 ring-indigo-500/30'
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                        }`}
                    >
                        {status}
                    </button>
                    ))}
                </div>

                <div className="flex-1 md:max-w-xs">
                    <input
                    type="text"
                    placeholder="Add a note (optional)..."
                    value={currentNote}
                    onChange={(e) => onUpdateStatus(emp.id, currentStatus, e.target.value)}
                    className="w-full text-sm px-3 py-1.5 border border-gray-200 rounded-md focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-gray-50 focus:bg-white transition"
                    />
                </div>
                </div>
            );
            })
        )}
      </div>
    </div>
  );
};
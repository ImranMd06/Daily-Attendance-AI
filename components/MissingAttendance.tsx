import React, { useState } from 'react';
import { Employee, DailyLog, AttendanceStatus } from '../types';

interface MissingAttendanceProps {
  employees: Employee[];
  logs: Record<string, DailyLog>;
  holidays: Record<string, string>;
  onUpdateStatus: (date: string, employeeId: string, status: AttendanceStatus, note?: string) => void;
}

export const MissingAttendance: React.FC<MissingAttendanceProps> = ({ 
  employees, 
  logs, 
  holidays, 
  onUpdateStatus 
}) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7));
  const [selectedProprietor, setSelectedProprietor] = useState<string>('');
  
  const proprietors = employees.filter(e => e.isProprietor);
  
  // Calculate missing records
  const getMissingRecords = () => {
    const year = parseInt(selectedMonth.split('-')[0]);
    const month = parseInt(selectedMonth.split('-')[1]) - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayStr = new Date().toISOString().split('T')[0];

    const missing: { date: string; emp: Employee }[] = [];

    for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;
        
        // Don't check future dates
        if (dateStr > todayStr) continue;

        const isSunday = new Date(dateStr).getDay() === 0;
        const isHoliday = !!holidays[dateStr];

        // Only care about working days
        if (!isSunday && !isHoliday) {
            employees.forEach(emp => {
                const record = logs[dateStr]?.records[emp.id];
                const status = record?.status;
                
                // Check if status is missing or explicitly unmarked
                if (!status || status === AttendanceStatus.UNMARKED) {
                    missing.push({ date: dateStr, emp });
                }
            });
        }
    }
    return missing;
  };

  const missingRecords = getMissingRecords();

  const handleMarkPresent = (date: string, empId: string) => {
    if (!selectedProprietor) return;
    onUpdateStatus(date, empId, AttendanceStatus.PRESENT, "Admin Correction: Full Day");
  };

  const handleMarkHalfDay = (date: string, empId: string) => {
    if (!selectedProprietor) return;
    onUpdateStatus(date, empId, AttendanceStatus.HALF_DAY, "Admin Correction: Half Day");
  };

  const handleMarkAllPresent = () => {
    if (!selectedProprietor) return;
    if (confirm(`Are you sure you want to mark ALL ${missingRecords.length} missing records as PRESENT?`)) {
        missingRecords.forEach(item => {
            onUpdateStatus(item.date, item.emp.id, AttendanceStatus.PRESENT, "Admin Correction: Bulk Update");
        });
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-white/60 ring-1 ring-gray-100 overflow-hidden">
      <div className="p-6 border-b border-indigo-50 bg-gradient-to-r from-indigo-50/40 via-purple-50/20 to-white flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-indigo-500">
                <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 9a.75.75 0 00-1.5 0v2.25H9a.75.75 0 000 1.5h2.25V15a.75.75 0 001.5 0v-2.25H15a.75.75 0 000-1.5h-2.25V9z" clipRule="evenodd" />
            </svg>
            Missing Attendance Correction
          </h2>
          <p className="text-sm text-gray-500">Find and fix unmarked days. Restricted to Proprietor.</p>
        </div>
        <div>
           <input 
                type="month" 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
            />
        </div>
      </div>

      <div className="p-6 bg-amber-50/40 border-b border-amber-100">
        <label className="block text-xs font-bold text-amber-800 mb-2 uppercase tracking-wide">
            Proprietor Authorization Required
        </label>
        <div className="flex gap-4 items-center">
            <select
                value={selectedProprietor}
                onChange={(e) => setSelectedProprietor(e.target.value)}
                className="block w-full max-w-xs rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 bg-white shadow-sm"
            >
                <option value="">-- Select Proprietor Identity --</option>
                {proprietors.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Owner)</option>
                ))}
            </select>
            {proprietors.length === 0 && (
                <span className="text-xs text-rose-500 font-medium">
                    No Proprietor found. Please assign one in Team tab.
                </span>
            )}
            {selectedProprietor && (
                 <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                    </svg>
                    Access Granted
                 </span>
            )}
        </div>
      </div>

      <div className="overflow-x-auto bg-white">
        <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50/80 text-gray-900 font-semibold uppercase text-xs">
              <tr>
                <th className="px-6 py-4 border-b border-gray-100">Date</th>
                <th className="px-6 py-4 border-b border-gray-100">Employee</th>
                <th className="px-6 py-4 border-b border-gray-100">Status</th>
                <th className="px-6 py-4 border-b border-gray-100 text-right">
                    {missingRecords.length > 0 && selectedProprietor && (
                        <button 
                            onClick={handleMarkAllPresent}
                            className="text-indigo-600 hover:text-indigo-800 hover:underline font-medium"
                        >
                            Mark All Present
                        </button>
                    )}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
                {missingRecords.length === 0 ? (
                    <tr>
                        <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                            No missing attendance records found for this month!
                        </td>
                    </tr>
                ) : (
                    missingRecords.map((item, idx) => (
                        <tr key={`${item.date}-${item.emp.id}-${idx}`} className="hover:bg-gray-50 transition">
                            <td className="px-6 py-4 font-medium text-gray-900">{item.date}</td>
                            <td className="px-6 py-4">{item.emp.name}</td>
                            <td className="px-6 py-4">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                                    Missing
                                </span>
                            </td>
                            <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                                <button
                                    onClick={() => handleMarkHalfDay(item.date, item.emp.id)}
                                    disabled={!selectedProprietor}
                                    className={`
                                        px-3 py-1.5 rounded-md text-xs font-semibold border transition shadow-sm
                                        ${!selectedProprietor 
                                            ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed' 
                                            : 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100 hover:border-orange-300'
                                        }
                                    `}
                                >
                                    Half Day
                                </button>
                                <button
                                    onClick={() => handleMarkPresent(item.date, item.emp.id)}
                                    disabled={!selectedProprietor}
                                    className={`
                                        px-3 py-1.5 rounded-md text-xs font-semibold border transition shadow-sm
                                        ${!selectedProprietor 
                                            ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed' 
                                            : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 hover:border-indigo-300'
                                        }
                                    `}
                                >
                                    Mark Present
                                </button>
                            </td>
                        </tr>
                    ))
                )}
            </tbody>
        </table>
      </div>
    </div>
  );
};
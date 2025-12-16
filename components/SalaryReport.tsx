import React, { useState } from 'react';
import { Employee, DailyLog, AttendanceStatus } from '../types';

interface SalaryReportProps {
  employees: Employee[];
  logs: Record<string, DailyLog>;
  holidays: Record<string, string>;
}

export const SalaryReport: React.FC<SalaryReportProps> = ({ employees, logs, holidays }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7)); // YYYY-MM

  const year = parseInt(selectedMonth.split('-')[0]);
  const month = parseInt(selectedMonth.split('-')[1]) - 1; // 0-indexed
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const isHolidayOrSunday = (dateStr: string) => {
    const d = new Date(dateStr);
    const isSunday = d.getDay() === 0;
    return isSunday || !!holidays[dateStr];
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-white/60 ring-1 ring-gray-100 overflow-hidden">
      <div className="p-6 border-b border-indigo-50 bg-gradient-to-r from-indigo-50/40 via-purple-50/20 to-white flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Salary Report</h2>
          <p className="text-sm text-gray-500">Auto-calculated based on attendance and holidays.</p>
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

      <div className="overflow-x-auto bg-white">
        <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50/80 text-gray-800 font-semibold uppercase text-xs">
              <tr>
                <th className="px-6 py-4 border-b border-gray-100">Employee</th>
                <th className="px-6 py-4 border-b border-gray-100">Base Salary</th>
                <th className="px-6 py-4 border-b border-gray-100">Working Days</th>
                <th className="px-6 py-4 border-b border-gray-100 text-rose-600">Absent</th>
                <th className="px-6 py-4 border-b border-gray-100 text-orange-600">Half Days</th>
                <th className="px-6 py-4 border-b border-gray-100 text-rose-600">Deductions</th>
                <th className="px-6 py-4 border-b border-gray-100 text-emerald-700 text-right">Final Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {employees.map(emp => {
                  const baseSalary = emp.salary || 0;
                  const dailyRate = baseSalary / daysInMonth;

                  let absentCount = 0;
                  let halfDayCount = 0;
                  let presentCount = 0; // Just for reference, logically
                  let workingDaysInMonth = 0;

                  // Iterate through all days of the selected month
                  for (let d = 1; d <= daysInMonth; d++) {
                      const dateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;
                      const isOffDay = isHolidayOrSunday(dateStr);
                      
                      if (!isOffDay) {
                          workingDaysInMonth++;
                          const status = logs[dateStr]?.records[emp.id]?.status;

                          if (status === AttendanceStatus.ABSENT) {
                              absentCount++;
                          } else if (status === AttendanceStatus.HALF_DAY) {
                              halfDayCount++;
                          } else if (status === AttendanceStatus.PRESENT || status === AttendanceStatus.BREAK) {
                              presentCount++;
                          }
                      }
                  }

                  const deduction = (absentCount * dailyRate) + (halfDayCount * 0.5 * dailyRate);
                  const finalSalary = Math.max(0, baseSalary - deduction);

                  return (
                      <tr key={emp.id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4 font-medium text-gray-900">{emp.name} <div className="text-xs text-gray-400 font-normal">{emp.role}</div></td>
                          <td className="px-6 py-4 font-mono text-xs">{baseSalary.toLocaleString()}</td>
                          <td className="px-6 py-4">{workingDaysInMonth}</td>
                          <td className="px-6 py-4 text-rose-600 font-medium bg-rose-50/20">{absentCount > 0 ? absentCount : '-'}</td>
                          <td className="px-6 py-4 text-orange-600 bg-orange-50/20">{halfDayCount > 0 ? halfDayCount : '-'}</td>
                          <td className="px-6 py-4 text-rose-600 font-medium">-{deduction.toFixed(0)}</td>
                          <td className="px-6 py-4 text-right font-bold text-emerald-700 bg-emerald-50/40">
                              {finalSalary.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                          </td>
                      </tr>
                  );
              })}
              {employees.length === 0 && (
                   <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-400">
                        No employees found. Add employees in the Team tab.
                    </td>
                   </tr>
              )}
            </tbody>
        </table>
      </div>
      <div className="p-4 bg-gray-50 border-t border-gray-100 text-xs text-gray-500 flex gap-4">
          <div>
            * Calculation: Base Salary / {daysInMonth} days = Daily Rate.
          </div>
          <div>
            * Deductions: (Absent Days × Daily Rate) + (Half Days × 0.5 × Daily Rate).
          </div>
          <div>
             * Sundays and marked Festivals are not deducted.
          </div>
      </div>
    </div>
  );
};
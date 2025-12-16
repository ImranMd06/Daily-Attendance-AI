import React, { useState, useEffect } from 'react';
import { Employee, DailyLog, AttendanceStatus } from './types';
import { EmployeeManager } from './components/EmployeeManager';
import { AttendanceTracker } from './components/AttendanceTracker';
import { AIReportGenerator } from './components/AIReportGenerator';
import { CalendarSettings } from './components/CalendarSettings';
import { SalaryReport } from './components/SalaryReport';
import { MissingAttendance } from './components/MissingAttendance';
import { LoginScreen } from './components/LoginScreen';

// Dynamic Holiday Generator
const getStandardHolidays = (year: number): Record<string, string> => {
  // 1. Fixed Date Holidays (Every Year)
  const holidays: Record<string, string> = {
    [`${year}-01-01`]: 'New Year',
    [`${year}-01-26`]: 'Republic Day',
    [`${year}-04-14`]: 'Ambedkar Jayanti',
    [`${year}-05-01`]: 'Labour Day',
    [`${year}-08-15`]: 'Independence Day',
    [`${year}-10-02`]: 'Gandhi Jayanti',
    [`${year}-12-25`]: 'Christmas',
  };

  // 2. Variable Date Holidays (Lunar Calendar dependent)
  // We include a lookup for recent/near-future years. 
  // For years not listed, users can add them manually via the UI.
  if (year === 2024) {
     Object.assign(holidays, {
       '2024-01-15': 'Makar Sankranti',
       '2024-03-08': 'Maha Shivaratri',
       '2024-03-25': 'Holi',
       '2024-04-11': 'Eid-ul-Fitr',
       '2024-08-26': 'Janmashtami',
       '2024-09-07': 'Ganesh Chaturthi',
       '2024-10-12': 'Dussehra',
       '2024-11-01': 'Diwali',
     });
  } else if (year === 2025) {
     Object.assign(holidays, {
       '2025-01-14': 'Makar Sankranti',
       '2025-02-26': 'Maha Shivaratri',
       '2025-03-14': 'Holi',
       '2025-03-31': 'Eid-ul-Fitr',
       '2025-08-16': 'Janmashtami',
       '2025-08-27': 'Ganesh Chaturthi',
       '2025-10-02': 'Dussehra',
       '2025-10-20': 'Diwali',
     });
  } else if (year === 2026) {
     Object.assign(holidays, {
       '2026-01-14': 'Makar Sankranti',
       '2026-02-15': 'Maha Shivaratri',
       '2026-03-03': 'Holi',
       '2026-03-20': 'Eid-ul-Fitr',
       '2026-09-04': 'Janmashtami',
       '2026-09-14': 'Ganesh Chaturthi',
       '2026-10-20': 'Dussehra',
       '2026-11-08': 'Diwali',
     });
  }

  return holidays;
};

const App: React.FC = () => {
  // --- Auth State ---
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('isAuthenticated') === 'true';
  });

  // --- App Data State ---
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('employees');
    return saved ? JSON.parse(saved) : [];
  });

  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  
  const [logs, setLogs] = useState<Record<string, DailyLog>>(() => {
    const saved = localStorage.getItem('attendanceLogs');
    return saved ? JSON.parse(saved) : {};
  });

  const [holidays, setHolidays] = useState<Record<string, string>>(() => {
      const saved = localStorage.getItem('holidays');
      // Default to current year's holidays if new user
      if (!saved) return getStandardHolidays(new Date().getFullYear());
      
      const parsed = JSON.parse(saved);
      // Migration: If old array format is found, convert to object
      if (Array.isArray(parsed)) {
          const migration: Record<string, string> = {};
          parsed.forEach((d: string) => migration[d] = 'Festival');
          return migration;
      }
      return parsed;
  });

  const [activeTab, setActiveTab] = useState<'track' | 'team' | 'calendar' | 'salary' | 'report' | 'admin'>('track');

  // --- Persistence Effects ---
  useEffect(() => {
    localStorage.setItem('employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('attendanceLogs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('holidays', JSON.stringify(holidays));
  }, [holidays]);

  // --- Handlers ---
  const handleLogin = () => {
    setIsAuthenticated(true);
    localStorage.setItem('isAuthenticated', 'true');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('isAuthenticated');
  };

  const handleAddEmployee = (emp: Employee) => {
    setEmployees([...employees, emp]);
  };

  const handleRemoveEmployee = (id: string) => {
    if(confirm('Are you sure? This will remove the employee from future lists.')) {
        setEmployees(employees.filter(e => e.id !== id));
    }
  };

  const handleToggleHoliday = (dateStr: string, name?: string) => {
      setHolidays(prev => {
          const next = { ...prev };
          if (next[dateStr]) {
              delete next[dateStr]; // Remove if exists
          } else if (name) {
              next[dateStr] = name; // Add with name
          }
          return next;
      });
  };

  const handleLoadStandardHolidays = (year: number) => {
    if(confirm(`Add standard holidays for the year ${year}? Existing custom holidays will be preserved.`)) {
        const newHolidays = getStandardHolidays(year);
        setHolidays(prev => ({ ...newHolidays, ...prev }));
    }
  };

  // Refactored to accept targetDate
  const handleUpdateStatus = (
      targetDate: string, 
      employeeId: string, 
      status: AttendanceStatus, 
      note?: string, 
      location?: string
  ) => {
    setLogs(prevLogs => {
      const logDate = targetDate;
      const currentLog = prevLogs[logDate] || { date: logDate, records: {} };
      const currentRecord = currentLog.records[employeeId];
      
      let newCheckInTime = currentRecord?.checkInTime;
      let newBreakStartTime = currentRecord?.breakStartTime;

      const isWorkingOrPaused = [
          AttendanceStatus.PRESENT, 
          AttendanceStatus.BREAK, 
          AttendanceStatus.HALF_DAY
      ].includes(status);

      if (isWorkingOrPaused) {
         if (!newCheckInTime) {
            newCheckInTime = Date.now(); 
         }
      } else {
         newCheckInTime = undefined;
         newBreakStartTime = undefined; 
      }

      if (status === AttendanceStatus.BREAK) {
         if (!newBreakStartTime) {
            newBreakStartTime = Date.now();
         }
      } else {
         newBreakStartTime = undefined; 
      }
      
      const updatedRecords = {
        ...currentLog.records,
        [employeeId]: { 
            employeeId, 
            status, 
            note: note !== undefined ? note : currentRecord?.note,
            location: location !== undefined ? location : currentRecord?.location,
            checkInTime: newCheckInTime,
            breakStartTime: newBreakStartTime
        }
      };
      return {
        ...prevLogs,
        [logDate]: { ...currentLog, records: updatedRecords }
      };
    });
  };

  // --- Render ---

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const currentLog = logs[date];

  return (
    <div className="min-h-screen flex flex-col text-gray-800">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-white/50 sticky top-0 z-10 shadow-sm ring-1 ring-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-200">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 text-white">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
             </div>
             <h1 className="text-xl font-bold tracking-tight text-gray-900">DailyAttend AI</h1>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="hidden sm:block">
                 <input 
                    type="date" 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)}
                    className="bg-gray-50/50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-shadow"
                 />
             </div>
             <button 
                onClick={handleLogout}
                className="text-sm font-medium text-gray-500 hover:text-gray-800 transition"
             >
                Sign Out
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Mobile Date Picker */}
        <div className="sm:hidden mb-6">
            <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
            />
        </div>

        {/* Navigation Tabs - Glassmorphism */}
        <div className="flex overflow-x-auto space-x-1 rounded-xl bg-white/60 backdrop-blur-sm border border-white/40 shadow-sm p-1 mb-8 sm:mx-0 snap-x">
            {[
                { id: 'track', label: 'Tracker' },
                { id: 'calendar', label: 'Calendar' },
                { id: 'salary', label: 'Salary' },
                { id: 'admin', label: 'Corrections' },
                { id: 'report', label: 'AI Report' },
                { id: 'team', label: 'Team' },
            ].map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex-1 min-w-[80px] rounded-lg py-2.5 text-sm font-medium leading-5 transition-all duration-200 snap-center ${
                        activeTab === tab.id
                            ? 'bg-white shadow-md shadow-gray-100 text-indigo-700 ring-1 ring-black/5'
                            : 'text-gray-500 hover:bg-white/40 hover:text-gray-800'
                    }`}
                >
                    {tab.label}
                </button>
            ))}
        </div>

        {/* Views */}
        <div className="space-y-6">
            {activeTab === 'team' && (
                <EmployeeManager 
                    employees={employees} 
                    onAddEmployee={handleAddEmployee} 
                    onRemoveEmployee={handleRemoveEmployee} 
                />
            )}

            {activeTab === 'track' && (
                <AttendanceTracker 
                    date={date}
                    employees={employees}
                    log={currentLog}
                    onUpdateStatus={handleUpdateStatus}
                />
            )}

            {activeTab === 'calendar' && (
                <CalendarSettings 
                    holidays={holidays}
                    onToggleHoliday={handleToggleHoliday}
                    onLoadHolidays={handleLoadStandardHolidays}
                />
            )}

            {activeTab === 'salary' && (
                <SalaryReport 
                    employees={employees}
                    logs={logs}
                    holidays={holidays}
                />
            )}

            {activeTab === 'admin' && (
                <MissingAttendance
                    employees={employees}
                    logs={logs}
                    holidays={holidays}
                    onUpdateStatus={handleUpdateStatus}
                />
            )}

            {activeTab === 'report' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-auto md:h-[600px]">
                    <div className="overflow-y-auto max-h-[500px] md:max-h-full">
                        <AttendanceTracker 
                            date={date}
                            employees={employees}
                            log={currentLog}
                            onUpdateStatus={handleUpdateStatus}
                        />
                    </div>
                    <div>
                         <AIReportGenerator 
                            date={date}
                            employees={employees}
                            log={currentLog}
                        />
                    </div>
                </div>
            )}
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-white/50 mt-auto ring-1 ring-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-6 text-center text-sm text-gray-400">
           &copy; {new Date().getFullYear()} DailyAttend AI. Powered by Google Gemini.
        </div>
      </footer>
    </div>
  );
};

export default App;
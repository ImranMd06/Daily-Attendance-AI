import React, { useState, useEffect } from 'react';
import { Employee, DailyLog, AttendanceStatus } from './types';
import { EmployeeManager } from './components/EmployeeManager';
import { AttendanceTracker } from './components/AttendanceTracker';
import { AIReportGenerator } from './components/AIReportGenerator';
import { LoginScreen } from './components/LoginScreen';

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

  const [activeTab, setActiveTab] = useState<'track' | 'team' | 'report'>('track');

  // --- Persistence Effects ---
  useEffect(() => {
    localStorage.setItem('employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('attendanceLogs', JSON.stringify(logs));
  }, [logs]);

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

  const handleUpdateStatus = (employeeId: string, status: AttendanceStatus, note?: string) => {
    setLogs(prevLogs => {
      const currentLog = prevLogs[date] || { date, records: {} };
      const updatedRecords = {
        ...currentLog.records,
        [employeeId]: { 
            employeeId, 
            status, 
            note: note !== undefined ? note : currentLog.records[employeeId]?.note 
        }
      };
      return {
        ...prevLogs,
        [date]: { ...currentLog, records: updatedRecords }
      };
    });
  };

  // --- Render ---

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const currentLog = logs[date];

  return (
    <div className="min-h-screen flex flex-col text-gray-800 bg-gray-50/50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
             {/* Professional Logo (Small Version) */}
             <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-blue-500 rounded-lg flex items-center justify-center shadow-md">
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
                    className="bg-gray-50 border border-gray-200 rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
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
        
        {/* Mobile Date Picker (only shows on small screens) */}
        <div className="sm:hidden mb-6">
            <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
            />
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 rounded-xl bg-gray-200/50 p-1 mb-8 max-w-md mx-auto sm:mx-0">
            {[
                { id: 'track', label: 'Attendance Tracker' },
                { id: 'report', label: 'AI Report' },
                { id: 'team', label: 'Team Management' },
            ].map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full rounded-lg py-2.5 text-sm font-medium leading-5 transition-all duration-200 ${
                        activeTab === tab.id
                            ? 'bg-white shadow text-indigo-700 ring-1 ring-black/5'
                            : 'text-gray-500 hover:bg-white/[0.5] hover:text-gray-800'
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
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-5xl mx-auto px-4 py-6 text-center text-sm text-gray-400">
           &copy; {new Date().getFullYear()} DailyAttend AI. Powered by Google Gemini.
        </div>
      </footer>
    </div>
  );
};

export default App;
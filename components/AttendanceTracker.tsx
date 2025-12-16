import React, { useState, useEffect } from 'react';
import { Employee, AttendanceStatus, DailyLog } from '../types';

interface AttendanceTrackerProps {
  date: string;
  employees: Employee[];
  log: DailyLog | undefined;
  onUpdateStatus: (date: string, employeeId: string, status: AttendanceStatus, note?: string, location?: string) => void;
}

// Updated color palette: More refined pastel/modern look
const statusColors = {
  [AttendanceStatus.PRESENT]: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
  [AttendanceStatus.ABSENT]: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
  [AttendanceStatus.LATE]: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
  [AttendanceStatus.LEAVE]: 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100',
  [AttendanceStatus.HALF_DAY]: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100',
  [AttendanceStatus.BREAK]: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100',
  [AttendanceStatus.UNMARKED]: 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100',
};

export const AttendanceTracker: React.FC<AttendanceTrackerProps> = ({
  date,
  employees,
  log,
  onUpdateStatus,
}) => {
  const [loadingLoc, setLoadingLoc] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());

  // Update timer every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleGPS = (empId: string, currentStatus: AttendanceStatus, currentNote: string) => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setLoadingLoc(empId);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const locString = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        onUpdateStatus(date, empId, currentStatus, currentNote, locString);
        setLoadingLoc(null);
      },
      (error) => {
        console.error("Error getting location:", error);
        alert("Unable to retrieve location. Please check permissions.");
        setLoadingLoc(null);
      }
    );
  };

  const handleStatusClick = (emp: Employee, newStatus: AttendanceStatus, currentNote: string, currentLocation: string) => {
      const locationToSave = currentLocation ? currentLocation : (emp.defaultLocation || '');
      onUpdateStatus(date, emp.id, newStatus, currentNote, locationToSave);
  };

  const handleEndBreak = (emp: Employee, breakStart: number, currentNote: string, currentLocation: string) => {
      const elapsedMinutes = (now - breakStart) / 60000;
      const LIMIT_MINUTES = 70; 

      if (elapsedMinutes > LIMIT_MINUTES) {
          onUpdateStatus(date, emp.id, AttendanceStatus.HALF_DAY, `${currentNote} (Over break limit)`, currentLocation);
      } else {
          onUpdateStatus(date, emp.id, AttendanceStatus.PRESENT, currentNote, currentLocation);
      }
  };

  const getTimerInfo = (checkInTime: number | undefined, breakStartTime: number | undefined, status: AttendanceStatus) => {
    if (!checkInTime) return null;

    // Shift Logic
    const elapsedMs = now - checkInTime;
    const elapsedHours = elapsedMs / (1000 * 60 * 60);
    const hours = Math.floor(elapsedHours);
    const mins = Math.floor((elapsedMs % (1000 * 60 * 60)) / (1000 * 60));
    const shiftProgress = Math.min((elapsedHours / 9) * 100, 100);
    
    // Notification for 4 hour break
    const isBreakTime = elapsedHours >= 4 && elapsedHours < 5 && status === AttendanceStatus.PRESENT; 

    // Break Logic
    let breakInfo = null;
    if (status === AttendanceStatus.BREAK && breakStartTime) {
        const breakMs = now - breakStartTime;
        const breakMins = Math.floor(breakMs / 60000);
        // Time remaining until forced half day (70 mins limit)
        const minsLeft = 70 - breakMins;
        breakInfo = {
            minutesElapsed: breakMins,
            minutesLeft: minsLeft,
            isOverLimit: minsLeft < 0
        };
    }

    // 9h shift end
    const endTime = new Date(checkInTime + 9 * 60 * 60 * 1000);
    const endTimeStr = endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return { hours, mins, isBreakTime, shiftProgress, endTimeStr, breakInfo };
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-white/60 ring-1 ring-gray-100 overflow-hidden">
      <div className="p-6 border-b border-indigo-50 bg-gradient-to-r from-indigo-50/40 via-purple-50/20 to-white flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Attendance Tracker</h2>
          <p className="text-sm text-gray-500">Mark status & location for {date}</p>
        </div>
        <div className="text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
          {employees.length} Members
        </div>
      </div>

      <div className="divide-y divide-gray-50">
        {employees.length === 0 ? (
            <div className="p-8 text-center text-gray-500">Please add employees in the Team tab first.</div>
        ) : (
            employees.map((emp) => {
            const record = log?.records[emp.id];
            const currentStatus = record?.status || AttendanceStatus.UNMARKED;
            const currentNote = record?.note || '';
            const currentLocation = record?.location || '';
            const checkInTime = record?.checkInTime;
            const breakStartTime = record?.breakStartTime;
            const isOwner = emp.isProprietor;
            
            const timer = getTimerInfo(checkInTime, breakStartTime, currentStatus);

            return (
                <div key={emp.id} className={`p-5 flex flex-col gap-4 transition hover:bg-gray-50/50 ${isOwner ? 'bg-amber-50/20' : ''}`}>
                  <div className="flex flex-col md:flex-row md:items-start gap-6">
                    {/* Employee Info */}
                    <div className="flex-1 min-w-[180px]">
                        <div className="flex items-center gap-2 mb-1">
                             <h3 className="font-semibold text-gray-900 text-base">{emp.name}</h3>
                             {isOwner && (
                                <span className="inline-flex items-center rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200" title="Proprietor">
                                    OWNER
                                </span>
                             )}
                        </div>
                        <p className="text-xs text-gray-500 font-medium bg-gray-100 inline-block px-2 py-0.5 rounded">{emp.role}</p>
                        
                        {/* Timer / Break Section */}
                        {timer && (
                            <div className="mt-4 bg-white p-3 rounded-lg border border-gray-100 shadow-sm inline-block w-full">
                                {currentStatus === AttendanceStatus.BREAK && timer.breakInfo ? (
                                    // BREAK MODE DISPLAY
                                    <div className="animate-pulse">
                                        <div className="flex items-center justify-between text-xs mb-2">
                                            <span className="text-sky-600 font-bold uppercase tracking-wider">On Break</span>
                                            <span className="text-gray-500 font-mono">{timer.breakInfo.minutesElapsed}m</span>
                                        </div>
                                        <div className={`text-[10px] mt-1 p-1.5 rounded text-center font-medium ${
                                            timer.breakInfo.isOverLimit 
                                            ? "bg-red-50 text-red-600 border border-red-100" 
                                            : "bg-sky-50 text-sky-700 border border-sky-100"
                                        }`}>
                                            {timer.breakInfo.isOverLimit 
                                                ? "Late! Will mark as Half Day." 
                                                : `End break in ${timer.breakInfo.minutesLeft}m for Full Day`
                                            }
                                        </div>
                                    </div>
                                ) : (
                                    // NORMAL SHIFT DISPLAY
                                    <>
                                        <div className="flex items-center justify-between text-xs mb-2">
                                            <span className="text-gray-500 font-medium">Shift Timer</span>
                                            <span className={`font-bold font-mono ${currentStatus === AttendanceStatus.HALF_DAY ? 'text-orange-600' : 'text-emerald-600'}`}>
                                                {timer.hours}h {timer.mins}m
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-1.5 mb-2 overflow-hidden">
                                            <div 
                                                className={`h-1.5 rounded-full transition-all duration-500 ${timer.hours >= 9 ? 'bg-emerald-500' : 'bg-indigo-500'}`} 
                                                style={{ width: `${timer.shiftProgress}%` }}
                                            ></div>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-[10px] text-gray-400">Est. End: {timer.endTimeStr}</span>
                                        </div>

                                        {/* Break Notification */}
                                        {timer.isBreakTime && (
                                            <div className="mt-2 text-xs flex items-center gap-1 text-orange-700 bg-orange-50 px-2 py-1 rounded border border-orange-200 animate-pulse">
                                                <span>☕ Time for a break!</span>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex-1 w-full flex flex-col gap-4">
                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-2 items-center">
                            {/* Standard Statuses */}
                            {[
                            AttendanceStatus.PRESENT,
                            AttendanceStatus.ABSENT,
                            AttendanceStatus.LATE,
                            AttendanceStatus.LEAVE,
                            AttendanceStatus.HALF_DAY
                            ].map((status) => (
                            <button
                                key={status}
                                onClick={() => handleStatusClick(emp, status, currentNote, currentLocation)}
                                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-all shadow-sm ${
                                currentStatus === status
                                    ? statusColors[status] + ' ring-2 ring-offset-1 ring-indigo-50/50 scale-105 z-10'
                                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                                }`}
                            >
                                {status.replace('_', ' ')}
                            </button>
                            ))}

                            <div className="w-px h-6 bg-gray-200 mx-1"></div>

                            {/* Break Toggle Button */}
                            {currentStatus === AttendanceStatus.PRESENT && (
                                <button
                                    onClick={() => handleStatusClick(emp, AttendanceStatus.BREAK, currentNote, currentLocation)}
                                    className="px-3 py-1.5 rounded-md text-xs font-semibold border bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100 hover:border-sky-300 flex items-center gap-1 shadow-sm transition"
                                >
                                    ☕ Start Break
                                </button>
                            )}
                            
                            {currentStatus === AttendanceStatus.BREAK && breakStartTime && (
                                <button
                                    onClick={() => handleEndBreak(emp, breakStartTime, currentNote, currentLocation)}
                                    className="px-3 py-1.5 rounded-md text-xs font-semibold border bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300 flex items-center gap-1 shadow-sm transition"
                                >
                                    ▶️ Resume Work
                                </button>
                            )}
                        </div>

                        {/* Inputs Row */}
                        <div className="flex flex-col sm:flex-row gap-3 w-full pl-0">
                            <div className="flex-1 relative flex items-center">
                                <div className="absolute left-3 text-gray-400">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                    <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                                </svg>
                                </div>
                                <input
                                    type="text"
                                    placeholder={emp.defaultLocation ? `Loc (Default: ${emp.defaultLocation})` : "Location..."}
                                    value={currentLocation}
                                    onChange={(e) => onUpdateStatus(date, emp.id, currentStatus, currentNote, e.target.value)}
                                    className="w-full text-sm pl-9 pr-10 py-2 border border-gray-200 rounded-lg focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 outline-none bg-gray-50 focus:bg-white transition shadow-sm"
                                />
                                <button 
                                    onClick={() => handleGPS(emp.id, currentStatus, currentNote)}
                                    className="absolute right-2 text-gray-400 hover:text-indigo-600 transition p-1 rounded-full hover:bg-gray-100"
                                    title="Use current GPS location"
                                >
                                {loadingLoc === emp.id ? (
                                    <div className="animate-spin h-4 w-4 border-2 border-indigo-500 border-t-transparent rounded-full"></div>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                                        <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                                    </svg>
                                )}
                                </button>
                            </div>

                            <div className="flex-1">
                                <input
                                type="text"
                                placeholder="Add a note..."
                                value={currentNote}
                                onChange={(e) => onUpdateStatus(date, emp.id, currentStatus, e.target.value, currentLocation)}
                                className="w-full text-sm px-3 py-2 border border-gray-200 rounded-lg focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 outline-none bg-gray-50 focus:bg-white transition shadow-sm"
                                />
                            </div>
                        </div>
                    </div>
                  </div>
                </div>
            );
            })
        )}
      </div>
    </div>
  );
};
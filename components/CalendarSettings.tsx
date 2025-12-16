import React from 'react';

interface CalendarSettingsProps {
  holidays: Record<string, string>;
  onToggleHoliday: (date: string, name?: string) => void;
  onLoadHolidays: (year: number) => void;
}

export const CalendarSettings: React.FC<CalendarSettingsProps> = ({ holidays, onToggleHoliday, onLoadHolidays }) => {
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const startDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const isSunday = (day: number) => {
      const d = new Date(year, currentDate.getMonth(), day);
      return d.getDay() === 0;
  };

  const getDateString = (day: number) => {
      const m = (currentDate.getMonth() + 1).toString().padStart(2, '0');
      const d = day.toString().padStart(2, '0');
      return `${year}-${m}-${d}`;
  };

  const handleDayClick = (dateStr: string) => {
      if (holidays[dateStr]) {
          // Remove existing
          onToggleHoliday(dateStr);
      } else {
          // Add new
          const name = prompt("Enter Festival/Holiday Name:");
          if (name) {
              onToggleHoliday(dateStr, name);
          }
      }
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-white/60 ring-1 ring-gray-100 overflow-hidden">
      <div className="p-6 border-b border-indigo-50 bg-gradient-to-r from-indigo-50/40 via-purple-50/20 to-white flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
            <h2 className="text-lg font-semibold text-gray-800">Calendar & Holidays</h2>
            <p className="text-sm text-gray-500">Click a date to name a Festival. Sundays are automatic holidays.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4">
            <button 
                onClick={() => onLoadHolidays(year)}
                className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-100 border border-indigo-200 transition whitespace-nowrap font-medium shadow-sm"
            >
                + Add {year} Holidays
            </button>
            <div className="flex items-center gap-2 bg-white rounded-lg p-1 border border-gray-200 shadow-sm">
                <button onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded text-gray-600 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                </button>
                <span className="font-semibold w-32 text-center text-gray-800">{monthName} {year}</span>
                <button onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded text-gray-600 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                </button>
            </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-7 gap-2 text-center mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => (
                <div key={day} className={`text-xs font-bold uppercase tracking-wider ${i === 0 ? 'text-rose-500' : 'text-gray-400'}`}>
                    {day}
                </div>
            ))}
        </div>
        
        <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: startDay }).map((_, i) => (
                <div key={`empty-${i}`} className="h-14"></div>
            ))}
            
            {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const isSun = isSunday(day);
                const dateStr = getDateString(day);
                const festivalName = holidays[dateStr];
                
                return (
                    <button
                        key={day}
                        onClick={() => !isSun && handleDayClick(dateStr)}
                        disabled={isSun}
                        className={`
                            h-14 rounded-lg flex flex-col items-center justify-center border transition relative px-1
                            ${isSun 
                                ? 'bg-rose-50 border-rose-100 text-rose-800' 
                                : festivalName 
                                    ? 'bg-teal-50 border-teal-200 text-teal-800 hover:bg-teal-100' 
                                    : 'bg-white border-gray-100 text-gray-700 hover:border-indigo-300 hover:shadow-sm'
                            }
                        `}
                    >
                        <span className="text-sm font-medium">{day}</span>
                        {isSun && <span className="text-[9px] font-bold mt-1 text-rose-300">SUNDAY</span>}
                        {festivalName && (
                            <span className="text-[9px] font-bold mt-1 leading-tight truncate w-full px-1" title={festivalName}>
                                {festivalName}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
        
        <div className="mt-6 flex items-center gap-6 text-xs text-gray-600 bg-gray-50/50 p-3 rounded-lg border border-gray-100">
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-rose-50 border border-rose-100 rounded"></div>
                <span>Sunday (Off)</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-teal-50 border border-teal-200 rounded"></div>
                <span>Festival (Paid Holiday)</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-white border border-gray-200 rounded"></div>
                <span>Working Day</span>
            </div>
        </div>
      </div>
    </div>
  );
};
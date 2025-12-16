import React, { useState } from 'react';
import { generateDailyReport } from '../services/geminiService';
import { Employee, DailyLog } from '../types';

interface AIReportGeneratorProps {
  date: string;
  employees: Employee[];
  log: DailyLog | undefined;
}

export const AIReportGenerator: React.FC<AIReportGeneratorProps> = ({ date, employees, log }) => {
  const [report, setReport] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!employees.length) {
        setError("No employees to report on.");
        return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await generateDailyReport(date, employees, log);
      setReport(result);
    } catch (err: any) {
      setError(err.message || "Something went wrong generating the report.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(report);
    alert("Report copied to clipboard!");
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-white/60 ring-1 ring-gray-100 overflow-hidden h-full flex flex-col">
      <div className="p-6 border-b border-indigo-50 bg-gradient-to-r from-indigo-50/40 via-purple-50/20 to-white">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-indigo-500">
                <path fillRule="evenodd" d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813a3.75 3.75 0 002.576-2.576l.813-2.846A.75.75 0 019 4.5zM6.97 11.03a.75.75 0 111.06 1.06l-2.25 2.25a.75.75 0 11-1.06-1.06l2.25-2.25zm9.22 9.22a.75.75 0 111.06 1.06l-2.25 2.25a.75.75 0 11-1.06-1.06l2.25-2.25zM16.5 6a.75.75 0 100 1.5.75.75 0 000-1.5z" clipRule="evenodd" />
            </svg>
            AI Status Generator
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Automatically draft a professional email update based on today's tracker.
        </p>
      </div>

      <div className="p-6 flex-1 flex flex-col">
        {!report && !loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-gray-200 rounded-xl bg-white/50">
            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                </svg>
            </div>
            <h3 className="text-gray-900 font-medium mb-1">Ready to Generate</h3>
            <p className="text-gray-500 text-sm max-w-xs mb-6">
              Ensure you have marked attendance for all employees before generating the report.
            </p>
            <button
              onClick={handleGenerate}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium shadow-lg shadow-indigo-200 transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              Generate Update
            </button>
            {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
          </div>
        )}

        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
            <p className="text-gray-600 animate-pulse font-medium">Consulting Gemini...</p>
          </div>
        )}

        {report && !loading && (
          <div className="flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Generated Draft</span>
              <div className="flex gap-2">
                 <button
                  onClick={handleGenerate}
                  className="text-xs text-gray-600 hover:text-indigo-600 underline"
                >
                  Regenerate
                </button>
                <button
                  onClick={copyToClipboard}
                  className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded text-sm font-medium transition shadow-sm"
                >
                  Copy Text
                </button>
              </div>
            </div>
            <textarea
              readOnly
              value={report}
              className="flex-1 w-full p-4 border border-gray-200 rounded-lg bg-gray-50/50 text-gray-800 text-sm font-mono leading-relaxed focus:ring-2 focus:ring-indigo-500/30 outline-none resize-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};
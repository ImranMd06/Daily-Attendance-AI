import { GoogleGenAI } from "@google/genai";
import { Employee, DailyLog, AttendanceStatus } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateDailyReport = async (
  date: string,
  employees: Employee[],
  log: DailyLog | undefined
): Promise<string> => {
  if (!log) {
    throw new Error("No attendance data found for this date.");
  }

  // 1. Prepare the data for the prompt
  const now = Date.now();
  const attendanceSummary = employees.map(emp => {
    const record = log.records[emp.id];
    const status = record?.status || AttendanceStatus.UNMARKED;
    const location = record?.location ? `[Location: ${record.location}]` : "";
    const note = record?.note ? `(Note: ${record.note})` : "";
    
    let durationInfo = "";
    // Calculate work hours if Present, Half Day, or on Break (assuming they worked before break)
    if ([AttendanceStatus.PRESENT, AttendanceStatus.HALF_DAY, AttendanceStatus.BREAK].includes(status) && record?.checkInTime) {
        const elapsedHours = ((now - record.checkInTime) / (1000 * 60 * 60)).toFixed(1);
        durationInfo = `[Time since check-in: ${elapsedHours}h]`;
    }

    return `- ${emp.name} (${emp.role}): ${status} ${location} ${durationInfo} ${note}`;
  }).join("\n");

  const prompt = `
    You are an AI assistant for a Human Resources manager.
    Generate a professional daily attendance email update for the team based on the following data.
    
    Date: ${date}
    
    Attendance Data:
    ${attendanceSummary}
    
    Instructions:
    1.  **Subject Line**: Create a concise subject line including the date.
    2.  **Summary Section**: Briefly summarize the overall attendance. Mention if anyone is on Half Day.
    3.  **Details**: List who is Absent, Late, or on Leave. 
    4.  **Work Duration**: If an employee is PRESENT, BREAK, or HALF_DAY, briefly mention their logged hours if relevant.
    5.  **Location**: Include location (e.g. Office, Remote) if provided.
    6.  **Tone**: Professional, clear, and concise.
    7.  **Format**: Use plain text with clear headings or bullet points suitable for Email or Slack.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    
    return response.text || "Failed to generate report.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to connect to AI service. Please check your connection.");
  }
};
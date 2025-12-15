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
  const attendanceSummary = employees.map(emp => {
    const record = log.records[emp.id];
    const status = record?.status || AttendanceStatus.UNMARKED;
    const note = record?.note ? `(Note: ${record.note})` : "";
    return `- ${emp.name} (${emp.role}): ${status} ${note}`;
  }).join("\n");

  const prompt = `
    You are an AI assistant for a Human Resources manager.
    Generate a professional daily attendance email update for the team based on the following data.
    
    Date: ${date}
    
    Attendance Data:
    ${attendanceSummary}
    
    Instructions:
    1.  **Subject Line**: Create a concise subject line including the date.
    2.  **Summary Section**: Briefly summarize the overall attendance (e.g., "All present", "2 absent today").
    3.  **Details**: List who is Absent, Late, or on Leave clearly. You do not need to list everyone who is Present unless everyone is present.
    4.  **Tone**: Professional, clear, and concise.
    5.  **Format**: Use plain text with clear headings or bullet points suitable for Email or Slack.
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
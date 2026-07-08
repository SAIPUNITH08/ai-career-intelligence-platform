import Groq from "groq-sdk";

export const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
export const MODEL = "llama-3.3-70b-versatile";

export function extractAtsScore(text: string): number | null {
  const patterns = [
    /(?:New\s+)?ATS Score[:\s]+(\d{1,3})\s*\/\s*100/i,
    /(?:New\s+)?ATS Score[:\s]+(\d{1,3})/i,
    /New score[:\s]+(\d{1,3})/i,
  ];
  const head = text.slice(0, 500);
  for (const p of patterns) {
    const m = head.match(p);
    if (m) {
      const val = parseInt(m[1], 10);
      if (val >= 0 && val <= 100) return val;
    }
  }
  return null;
}

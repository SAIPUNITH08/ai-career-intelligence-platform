import { NextRequest, NextResponse } from "next/server";
import { groq, MODEL } from "@/lib/groq";

export async function POST(req: NextRequest) {
  try {
    const { emailText } = await req.json();
    if (!emailText) return NextResponse.json({ error: "Please paste an email to analyze!" }, { status: 400 });

    const prompt = `Analyze this professional email and give a score out of 10 for each:

Email:
${emailText}

Score these 5 things (be strict, max 10 each):
1. Subject Line Strength
2. Personalization
3. Clarity & Conciseness
4. Call to Action
5. Overall Impression

Format exactly like this:
SUBJECT_LINE: X/10 - one line reason
PERSONALIZATION: X/10 - one line reason
CLARITY: X/10 - one line reason
CALL_TO_ACTION: X/10 - one line reason
OVERALL: X/10 - one line reason
TOTAL: XX/50
VERDICT: one sentence overall verdict`;

    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 400,
    });

    return NextResponse.json({ analysis: completion.choices[0].message.content || "" });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to analyze email." }, { status: 500 });
  }
}

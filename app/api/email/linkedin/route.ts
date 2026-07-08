import { NextRequest, NextResponse } from "next/server";
import { groq, MODEL } from "@/lib/groq";

export async function POST(req: NextRequest) {
  try {
    const { name, role, company, yourName, yourSkills } = await req.json();
    if (!name || !role || !company || !yourName || !yourSkills) {
      return NextResponse.json({ error: "Please fill all fields!" }, { status: 400 });
    }

    const prompt = `Write a highly professional and personalized LinkedIn connection request message.

From: ${yourName} (has skills in ${yourSkills})
To: ${name} (works at ${company})
Purpose: Interested in the ${role} position

Strict Rules:
- MUST be under 300 characters total
- Start with "Hi ${name},"
- Mention 1 specific skill relevant to ${role}
- Mention ${company} by name
- Sound human, warm and confident — NOT robotic
- End with a clear reason to connect
- NO generic phrases like "I came across your profile"
- NO fluff words like "I hope this message finds you well"
- Make it memorable and stand out from 100 other messages

Return ONLY the message. No quotes. No explanation.`;

    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 150,
    });

    return NextResponse.json({ message: completion.choices[0].message.content || "" });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to generate message." }, { status: 500 });
  }
}

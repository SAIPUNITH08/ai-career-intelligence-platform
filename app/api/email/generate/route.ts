import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { groq, MODEL } from "@/lib/groq";
import { logEmailGenerated } from "@/lib/db";

const TYPE_INSTRUCTIONS: Record<string, string> = {
  "Cold Outreach": "Impress the recruiter and get an interview call.",
  "Follow Up": "Follow up politely after applying 1 week ago.",
  "Referral Request": "Request a referral from a connection at the company.",
  "Thank You After Interview": "Thank them warmly after the interview and reinforce fit.",
  "Job Offer Acceptance": "Express excitement about receiving the offer.",
  "Offer Decline": "Decline politely while keeping the relationship.",
  "Internship Request": "Ask about internship opportunities.",
  Networking: "Network and ask for career advice.",
};

function buildPrompt(p: {
  name: string; role: string; company: string; yourName: string;
  yourSkills: string; yourExperience: string; emailType: string; tone: string; wordLimit: number;
}) {
  return `Write a ${p.tone.toLowerCase()} ${p.emailType} email to ${p.name} at ${p.company} for the ${p.role} position.

Sender details:
- Name: ${p.yourName}
- Skills: ${p.yourSkills}
- Experience: ${p.yourExperience}

Requirements:
- Word limit: ${p.wordLimit} words
- Tone: ${p.tone}
- Start with: Subject: ...
- Then blank line
- Then: Dear ${p.name},
- Then the email body
- End with professional sign-off and ${p.yourName}

Email type instructions:
${TYPE_INSTRUCTIONS[p.emailType] || ""}

Make it human, natural, and NOT generic. Make it stand out.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { recruiterName, role, company, yourName, yourSkills, yourExperience, emailType, tone, wordLimit, versions } = body;
    if (!yourName || !yourSkills || !recruiterName || !company || !role) {
      return NextResponse.json({ error: "Please fill in all fields!" }, { status: 400 });
    }

    const n = Math.min(Math.max(versions || 1, 1), 3);
    const emails: string[] = [];
    for (let i = 0; i < n; i++) {
      const completion = await groq.chat.completions.create({
        model: MODEL,
        messages: [{ role: "user", content: buildPrompt({ name: recruiterName, role, company, yourName, yourSkills, yourExperience, emailType, tone, wordLimit }) }],
        max_tokens: 800,
      });
      emails.push(completion.choices[0].message.content || "");
    }

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await logEmailGenerated(supabase, user.id, emailType, company);

    return NextResponse.json({ emails });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to generate email." }, { status: 500 });
  }
}

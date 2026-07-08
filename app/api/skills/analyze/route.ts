import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { groq, MODEL } from "@/lib/groq";
import { logSkillAnalyzed } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { role, currentSkills } = await req.json();
    if (!role || !currentSkills) {
      return NextResponse.json({ error: "Please fill both fields!" }, { status: 400 });
    }

    const prompt = `For a ${role} role in India in 2026:

The candidate has these skills: ${currentSkills}

Provide a detailed skills analysis in this EXACT format:

MUST_HAVE: skill1, skill2, skill3, skill4, skill5
GOOD_TO_HAVE: skill1, skill2, skill3, skill4
MISSING: skill1, skill2, skill3
MATCH_SCORE: XX
VERDICT: one sentence verdict
ROADMAP: step1 | step2 | step3 | step4`;

    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 500,
    });
    const result = completion.choices[0].message.content || "";

    const get = (key: string) => {
      const line = result.split("\n").find((l) => l.includes(`${key}:`));
      return line ? line.split(`${key}:`)[1].trim() : "";
    };

    const mustHave = get("MUST_HAVE");
    const goodToHave = get("GOOD_TO_HAVE");
    const missing = get("MISSING");
    const matchScore = get("MATCH_SCORE");
    const verdict = get("VERDICT");
    const roadmap = get("ROADMAP");

    const matchVal = /^\d+$/.test(matchScore) ? parseInt(matchScore, 10) : 50;

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await logSkillAnalyzed(supabase, user.id, role, matchVal);

    return NextResponse.json({ mustHave, goodToHave, missing, matchScore: matchVal, verdict, roadmap });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to analyze skills." }, { status: 500 });
  }
}

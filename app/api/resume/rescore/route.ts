import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { groq, MODEL, extractAtsScore } from "@/lib/groq";
import { logResumeScore } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { resumeText, improvedResume, jobDescription, originalAnalysis } = await req.json();
    if (!resumeText || !improvedResume || !jobDescription || !originalAnalysis) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    const origScore = extractAtsScore(originalAnalysis);

    const prompt = `You are a strict ATS auditor. You are comparing TWO versions of a resume for the SAME job.

JOB DESCRIPTION:
${jobDescription}

VERSION A (ORIGINAL — scored ${origScore ?? "N/A"}/100 previously):
${resumeText}

VERSION B (IMPROVED — you must score this independently):
${improvedResume}

INSTRUCTIONS:
1. Re-extract all required keywords from the JD
2. Count how many appear in Version B (be strict — partial matches count 0.5)
3. Check if Version B fixed the weaknesses from Version A
4. Calculate Version B's score using the SAME strict formula:
   score = (matched / total) * 100, minus penalties for missing metrics, weak summary, major gaps

RESPOND IN EXACTLY THIS FORMAT:

New ATS Score: XX/100

📊 Score Comparison:
Original score: ${origScore ?? "N/A"}/100
New score: XX/100
Change: +X pts / -X pts

🔍 What Improved:
• [specific thing that changed and helped]
• [specific thing that changed and helped]

⚠️ Still Missing (fix these for 95+):
• [keyword or issue still absent]
• [keyword or issue still absent]

📌 Verdict:
[1-2 honest sentences on whether the improvement was real or cosmetic]`;

    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 800,
    });
    const newAnalysis = completion.choices[0].message.content || "";
    const newScore = extractAtsScore(newAnalysis);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user && newScore && origScore) {
      await logResumeScore(supabase, user.id, newScore, jobDescription.slice(0, 60), newScore);
    }

    return NextResponse.json({ newAnalysis, oldScore: origScore, newScore });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to rescore resume." }, { status: 500 });
  }
}

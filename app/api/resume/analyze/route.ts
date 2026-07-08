import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { groq, MODEL, extractAtsScore } from "@/lib/groq";
import { logResumeScore } from "@/lib/db";

export const runtime = "nodejs";

async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  // pdf-parse ships a debug entry point that tries to read a local test file
  // at import time; requiring the lib entry directly avoids that.
  // @ts-ignore - pdf-parse internal entry point has no type declarations
  const pdfParse = (await import("pdf-parse/lib/pdf-parse.js")).default;
  const data = await pdfParse(buffer);
  return data.text;
}

function buildAnalyzePrompt(resumeText: string, jobDescription: string) {
  return `You are a strict ATS (Applicant Tracking System) scanner. You do NOT give compliments — you give accurate scores.

STEP 1 — Extract every required keyword/skill/tool from the job description below.
STEP 2 — For each keyword, check if it appears (exact or close synonym) in the resume.
STEP 3 — Calculate: score = (matched keywords / total keywords) * 100, then apply penalties:
  - Deduct 5 pts if no quantified achievements (numbers/metrics) in experience
  - Deduct 5 pts if no strong professional summary tailored to role
  - Deduct 3 pts for each major required skill completely missing

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Respond in EXACTLY this format (no deviations):

ATS Score: XX/100

📋 Keyword Match Analysis:
Total keywords in JD: N
Matched in resume: N
Match rate: XX%

✅ Top 5 Strengths:
1. ...
2. ...
3. ...
4. ...
5. ...

❌ Top 5 Gaps / Areas to Improve:
1. ...
2. ...
3. ...
4. ...
5. ...

🔑 Missing Keywords (must add to resume):
keyword1, keyword2, keyword3, keyword4, keyword5 ...

📌 Overall Recommendation:
[2-3 sentences — be direct and honest]`;
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("resume") as File | null;
    const jobDescription = (form.get("jobDescription") as string) || "";

    if (!file || !jobDescription) {
      return NextResponse.json(
        { error: "Resume PDF and job description are required." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const resumeText = await extractTextFromPdf(buffer);

    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: "user",
          content: buildAnalyzePrompt(resumeText, jobDescription),
        },
      ],
      max_tokens: 1500,
    });
    const result = completion.choices[0].message.content || "";
    const score = extractAtsScore(result);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user && score) {
      await logResumeScore(
        supabase,
        user.id,
        score,
        jobDescription.slice(0, 60),
      );
    }

    return NextResponse.json({ result, resumeText, score });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to analyze resume." },
      { status: 500 },
    );
  }
}

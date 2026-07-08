import { NextRequest, NextResponse } from "next/server";
import { groq, MODEL } from "@/lib/groq";

export async function POST(req: NextRequest) {
  try {
    const { resumeText, jobDescription, analysis } = await req.json();
    if (!resumeText || !jobDescription || !analysis) {
      return NextResponse.json({ error: "Missing resumeText, jobDescription, or analysis." }, { status: 400 });
    }

    const missingMatch = analysis.match(/Missing Keywords[^:]*:(.*?)(?:\n\n|\n📌|$)/is);
    const missingKeywords = missingMatch ? missingMatch[1].trim() : "See analysis above";

    const prompt = `You are a professional resume writer and ATS optimization expert.

YOUR GOAL: Rewrite the resume so it scores 95+ on ATS for this specific job.

ORIGINAL RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

MISSING KEYWORDS THAT MUST BE ADDED:
${missingKeywords}

MANDATORY RULES:
1. Keep every real fact: name, contact info, company names, job titles, dates, education, GPA
2. DO NOT invent experience, tools, or projects the person never had
3. Every missing keyword above MUST appear naturally in the rewritten resume
   — weave them into existing bullet points or skills section, not as a separate list
4. Rewrite ALL experience bullets using: Action Verb + Task + Result/Impact + Number where possible
   Example bad:  "Worked on React components"
   Example good: "Engineered 12+ reusable React components reducing UI build time by 35%"
5. Write a 3-sentence Professional Summary that mirrors the job description language exactly
6. Put Skills section BEFORE Experience (ATS scans top-down)
7. Remove every filler phrase: "responsible for", "assisted with", "helped", "worked on"

OUTPUT: Return ONLY the improved resume. No commentary. No explanation. No markdown code blocks.

FORMAT:
[Full Name]
[email] | [phone] | [location] | [linkedin/github if exists]

PROFESSIONAL SUMMARY
[3 tailored sentences using JD language]

TECHNICAL SKILLS
[Grouped by category, include ALL missing keywords here too]

EXPERIENCE
[Job Title] | [Company] | [Start – End]
• [Strong bullet]
• [Strong bullet]
• [Strong bullet]

EDUCATION
[Degree] | [College] | [Year]

PROJECTS
[Name] | [Tech stack]
• [Impact-focused bullet]

CERTIFICATIONS
• [If any]`;

    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 3000,
    });

    return NextResponse.json({ improved: completion.choices[0].message.content || "" });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to improve resume." }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { groq, MODEL } from "@/lib/groq";
import { logJobSearch } from "@/lib/db";

type Job = {
  jobTitle: string;
  company: string;
  location: string;
  salary: string;
  employmentType: string;
  category: string;
  description: string;
  link: string;
  posted: string;
  source: string;
};

async function getAdzunaJobs(jobTitle: string, location: string): Promise<Job[]> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) return [];

  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    results_per_page: "10",
    what: jobTitle,
    "content-type": "application/json",
  });
  if (location) params.set("where", location);

  const res = await fetch(`https://api.adzuna.com/v1/api/jobs/in/search/1?${params.toString()}`);
  if (!res.ok) return [];
  const data = await res.json();

  return (data.results || []).map((job: any): Job => {
    const salMin = job.salary_min;
    const salMax = job.salary_max;
    let salary = "Not disclosed";
    if (salMin && salMax) salary = `₹${Math.round(salMin).toLocaleString()} - ₹${Math.round(salMax).toLocaleString()}`;
    else if (salMin) salary = `₹${Math.round(salMin).toLocaleString()}+`;

    return {
      jobTitle: job.title || "N/A",
      company: job.company?.display_name || "N/A",
      location: job.location?.display_name || "India",
      salary,
      employmentType: (job.contract_time || "N/A").replace(/_/g, " ").replace(/^\w/, (c: string) => c.toUpperCase()),
      category: job.category?.label || "N/A",
      description: (job.description || "").slice(0, 300) + "...",
      link: job.redirect_url || "#",
      posted: (job.created || "N/A").slice(0, 10),
      source: "Adzuna India ✅",
    };
  });
}

async function getAiJobsFallback(jobTitle: string, location: string, numJobs = 8): Promise<Job[]> {
  const prompt = `Generate ${numJobs} realistic job listings for "${jobTitle}" jobs in "${location || "India"}".
Return ONLY a JSON array with no extra text:
[
  {
    "jobTitle": "Senior React Developer",
    "company": "Infosys",
    "location": "Bengaluru, Karnataka",
    "salary": "₹8,00,000 - ₹15,00,000 per year",
    "employmentType": "Full-time",
    "category": "IT Jobs",
    "description": "We are looking for a skilled React developer...",
    "link": "https://www.naukri.com",
    "posted": "2026-06-01",
    "source": "AI Generated 🤖"
  }
]
Use realistic Indian companies (TCS, Infosys, Wipro, HCL, Flipkart, Swiggy, Zomato, etc.) and INR salaries.
Return ONLY valid JSON, no markdown.`;

  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content: prompt }],
    max_tokens: 2000,
  });
  let text = (completion.choices[0].message.content || "").trim();
  text = text.replace(/```json/g, "").replace(/```/g, "").trim();
  return JSON.parse(text);
}

async function getMarketInsights(jobs: Job[], jobTitle: string) {
  if (!jobs.length) return "No jobs to analyze.";
  const jobsText = jobs
    .slice(0, 6)
    .map((j) => `- ${j.jobTitle} at ${j.company} | ${j.location} | ${j.salary}`)
    .join("\n");

  const prompt = `Based on these ${jobTitle} job listings in India:
${jobsText}

Provide:
1. 🔥 Top 5 most in-demand skills
2. 📈 Market trend in India 2026
3. 💰 Salary ranges in INR (fresher/mid/senior)
4. 🏢 Top Indian companies hiring
5. 💡 3 tips to get hired faster in India

Keep it concise and actionable. Focus on Indian job market.`;

  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content: prompt }],
    max_tokens: 800,
  });
  return completion.choices[0].message.content || "";
}

export async function POST(req: NextRequest) {
  try {
    const { jobTitle, location, source } = await req.json();
    if (!jobTitle) return NextResponse.json({ error: "Please enter a job title!" }, { status: 400 });

    let jobs: Job[] = [];
    let notice = "";

    if (source === "adzuna") {
      if (!process.env.ADZUNA_APP_ID || !process.env.ADZUNA_APP_KEY) {
        return NextResponse.json(
          { error: "ADZUNA_APP_ID or ADZUNA_APP_KEY not found! Register free at developer.adzuna.com" },
          { status: 400 }
        );
      }
      jobs = await getAdzunaJobs(jobTitle, location || "");
      if (!jobs.length) {
        notice = "No live jobs found. Switched to AI mode.";
        jobs = await getAiJobsFallback(jobTitle, location || "");
      }
    } else {
      jobs = await getAiJobsFallback(jobTitle, location || "");
    }

    const insights = await getMarketInsights(jobs, jobTitle);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) await logJobSearch(supabase, user.id, jobTitle, location || "", jobs.length);

    return NextResponse.json({ jobs, insights, notice });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Job search failed." }, { status: 500 });
  }
}

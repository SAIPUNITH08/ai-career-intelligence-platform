import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getUserStats, getLatestResumeScore, getRecentActivity } from "@/lib/db";
import { getDisplayName } from "@/lib/profile";
import { Card } from "@/components/ui/card";

const ICONS: Record<string, string> = {
  resume_analyzed: "📄",
  job_searched: "🔍",
  email_generated: "✉️",
  skill_analyzed: "🛠️",
};
const LABELS: Record<string, string> = {
  resume_analyzed: "Analyzed resume",
  job_searched: "Searched jobs",
  email_generated: "Generated email",
  skill_analyzed: "Analyzed skills",
};

function activityDetail(row: any) {
  const meta = row.metadata || {};
  switch (row.activity_type) {
    case "resume_analyzed":
      return meta.score ? ` — Score: ${meta.score}` : "";
    case "job_searched":
      return meta.job_title ? ` — ${meta.job_title}` : "";
    case "email_generated":
      return meta.email_type ? ` — ${meta.email_type}` : "";
    case "skill_analyzed":
      return meta.role ? ` — ${meta.role}` : "";
    default:
      return "";
  }
}

export default async function HomePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user!.id;
  const name = getDisplayName(user!);

  const [stats, latestScore, recent] = await Promise.all([
    getUserStats(supabase, userId),
    getLatestResumeScore(supabase, userId),
    getRecentActivity(supabase, userId, 8),
  ]);

  const metrics = [
    { label: "📄 Best ATS Score", value: latestScore ? `${latestScore}%` : "—", sub: latestScore ? "View analysis" : "Upload resume", href: "/resume" },
    { label: "🔍 Jobs Searched", value: stats.job_searched, sub: stats.job_searched ? "Find more jobs" : "Scrape jobs", href: "/jobs" },
    { label: "✉️ Emails Generated", value: stats.email_generated, sub: "Generate now", href: "/email" },
    { label: "🛠️ Skills Analyzed", value: stats.skill_analyzed, sub: "Analyze now", href: "/dashboard" },
  ];

  const quickActions = [
    { slug: "resume", label: "Resume Analyzer", icon: "📄", href: "/resume" },
    { slug: "jobs", label: "Job Scraper", icon: "🔍", href: "/jobs" },
    { slug: "email", label: "Email Generator", icon: "✉️", href: "/email" },
    { slug: "dashboard", label: "Dashboard", icon: "📊", href: "/dashboard" },
  ];

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-50">💼 AI Career Intelligence Platform</h1>
      <p className="text-xl font-bold text-gray-200 mt-3">Welcome back, {name}! 👋</p>
      <p className="text-gray-500 mt-1">Your personal AI-powered career assistant — here&apos;s your activity at a glance.</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        {metrics.map((m) => (
          <Card key={m.label}>
            <div className="text-sm text-gray-400">{m.label}</div>
            <div className="text-3xl font-extrabold text-gray-50 mt-1.5">{m.value}</div>
            <div className="text-xs text-lime mt-1">{m.sub}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-8">
        <Card className="lg:col-span-3">
          <h2 className="text-lg font-bold text-gray-100 mb-4">🚀 Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((a) => (
              <Link
                key={a.slug}
                href={a.href}
                className="flex items-center gap-2 px-4 py-3 rounded-lg bg-white/5 border border-white/10 hover:border-lime/40 hover:bg-white/8 transition text-sm font-semibold text-gray-200"
              >
                <span>{a.icon}</span>
                {a.label}
              </Link>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="text-lg font-bold text-gray-100 mb-4">🕐 Recent Activity</h2>
          {recent.length ? (
            <div className="flex flex-col gap-1.5">
              {recent.map((row: any, i: number) => (
                <div key={i} className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-lg">
                  <span>{ICONS[row.activity_type] || "⚡"}</span>
                  <span className="flex-1 text-sm text-gray-200">
                    {LABELS[row.activity_type] || row.activity_type}
                    {activityDetail(row)}
                  </span>
                  <span className="text-xs text-gray-500">{(row.created_at || "").slice(0, 10)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-gray-400 bg-white/5 rounded-lg px-4 py-3">
              No activity yet — start by analyzing your resume!
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
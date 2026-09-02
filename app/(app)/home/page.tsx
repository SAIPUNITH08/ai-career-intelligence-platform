import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getUserStats, getLatestResumeScore, getRecentActivity } from "@/lib/db";
import { getDisplayName } from "@/lib/profile";
import { Card } from "@/components/ui/card";

const ICONS: Record<string, string> = {
  resume_analyzed: "📄", job_searched: "🔍",
  email_generated: "✉️", skill_analyzed: "🛠️",
};
const LABELS: Record<string, string> = {
  resume_analyzed: "Analyzed resume", job_searched: "Searched jobs",
  email_generated: "Generated email", skill_analyzed: "Analyzed skills",
};

function activityDetail(row: any) {
  const meta = row.metadata || {};
  switch (row.activity_type) {
    case "resume_analyzed": return meta.score ? ` — Score: ${meta.score}` : "";
    case "job_searched": return meta.job_title ? ` — ${meta.job_title}` : "";
    case "email_generated": return meta.email_type ? ` — ${meta.email_type}` : "";
    case "skill_analyzed": return meta.role ? ` — ${meta.role}` : "";
    default: return "";
  }
}

const features = [
  { icon: "📄", label: "Resume Analyzer", desc: "Get your ATS score + AI rewrite", href: "/resume", color: "#7c5cff" },
  { icon: "🔍", label: "Job Finder", desc: "Live jobs from Adzuna India", href: "/jobs", color: "#3b82f6" },
  { icon: "✉️", label: "Email Generator", desc: "8 types of professional emails", href: "/email", color: "#10b981" },
  { icon: "📊", label: "Market Dashboard", desc: "Salary benchmarks & skill gaps", href: "/dashboard", color: "#f59e0b" },
];

export default async function HomePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // ── LOGGED IN VIEW ─────────────────────────────────────
  if (user) {
    const name = getDisplayName(user);
    const [stats, latestScore, recent] = await Promise.all([
      getUserStats(supabase, user.id),
      getLatestResumeScore(supabase, user.id),
      getRecentActivity(supabase, user.id, 8),
    ]);

    const metrics = [
      { label: "📄 Best ATS Score", value: latestScore ? `${latestScore}%` : "—", sub: latestScore ? "View analysis" : "Upload resume", href: "/resume" },
      { label: "🔍 Jobs Searched", value: stats.job_searched, sub: "Find more jobs", href: "/jobs" },
      { label: "✉️ Emails Generated", value: stats.email_generated, sub: "Generate now", href: "/email" },
      { label: "🛠️ Skills Analyzed", value: stats.skill_analyzed, sub: "Analyze now", href: "/dashboard" },
    ];

    return (
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-50">
          💼 AI Career Intelligence Platform
        </h1>
        <p className="text-xl font-bold text-gray-200 mt-3">Welcome back, {name}! 👋</p>
        <p className="text-gray-500 mt-1">Your personal AI-powered career assistant — here&apos;s your activity at a glance.</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          {metrics.map((m) => (
            <Link key={m.label} href={m.href} style={{ textDecoration: "none" }}>
              <Card>
                <div className="text-sm text-gray-400">{m.label}</div>
                <div className="text-3xl font-extrabold text-gray-50 mt-1.5">{m.value}</div>
                <div className="text-xs text-lime mt-1">{m.sub}</div>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-8">
          <Card className="lg:col-span-3">
            <h2 className="text-lg font-bold text-gray-100 mb-4">🚀 Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              {features.map((a) => (
                <Link key={a.href} href={a.href}
                  className="flex items-center gap-2 px-4 py-3 rounded-lg bg-white/5 border border-white/10 hover:border-lime/40 hover:bg-white/8 transition text-sm font-semibold text-gray-200"
                  style={{ textDecoration: "none" }}>
                  <span>{a.icon}</span>{a.label}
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
                      {LABELS[row.activity_type] || row.activity_type}{activityDetail(row)}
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

  // ── PUBLIC LANDING VIEW (not logged in) ────────────────
  return (
    <div>
      {/* Hero */}
      <div style={{
        padding: "3rem 0 2rem",
        borderBottom: "1px solid #1f1f1f",
        marginBottom: "2.5rem",
      }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "0.5rem",
          fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.1em",
          textTransform: "uppercase", color: "#a78bfa",
          background: "rgba(124,92,255,0.1)", border: "1px solid rgba(124,92,255,0.2)",
          padding: "0.35rem 0.9rem", borderRadius: "2rem", marginBottom: "1.25rem",
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#a78bfa", animation: "pulse 2s infinite", display: "inline-block" }} />
          Free to use — no login required
        </div>

        <h1 style={{
          fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 900,
          color: "#f5f3ff", lineHeight: 1.15, marginBottom: "1rem",
          letterSpacing: "-0.02em",
        }}>
          Your AI-Powered<br />
          <span style={{ color: "#a78bfa" }}>Career Intelligence</span> Platform
        </h1>

        <p style={{
          fontSize: "1.05rem", color: "#6b6b75", maxWidth: 520,
          lineHeight: 1.75, marginBottom: "2rem",
        }}>
          Analyze your resume, find real jobs, generate emails, and get market insights — all powered by Groq LLaMA 3.3-70B. Free to use, no login needed.
        </p>

        <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
          <Link href="/resume" style={{
            display: "inline-flex", alignItems: "center", gap: "0.5rem",
            padding: "0.8rem 1.75rem", borderRadius: "2rem",
            background: "#7c5cff", color: "#fff",
            fontSize: "0.92rem", fontWeight: 700, textDecoration: "none",
          }}>
            📄 Analyze My Resume
          </Link>
          <Link href="/login?tab=signup" style={{
            display: "inline-flex", alignItems: "center", gap: "0.5rem",
            padding: "0.8rem 1.75rem", borderRadius: "2rem",
            background: "transparent", color: "#a0a0aa",
            border: "1.5px solid #2a2a2a",
            fontSize: "0.92rem", fontWeight: 600, textDecoration: "none",
          }}>
            Sign Up Free — Save Progress
          </Link>
        </div>
      </div>

      {/* Feature cards */}
      <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#f5f3ff", marginBottom: "1.25rem" }}>
        🚀 Start using any tool — free, right now
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "1rem", marginBottom: "3rem" }}>
        {features.map((f) => (
          <Link key={f.href} href={f.href} style={{ textDecoration: "none" }}>
            <div className="feature-card" style={{
              background: "#131313", border: "1px solid #1f1f1f",
              borderRadius: 14, padding: "1.5rem",
              cursor: "pointer",
            }}>
              <div style={{
                width: 42, height: 42, borderRadius: 10,
                background: `${f.color}18`, border: `1px solid ${f.color}33`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.3rem", marginBottom: "1rem",
              }}>{f.icon}</div>
              <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#f5f3ff", marginBottom: "0.3rem" }}>{f.label}</div>
              <div style={{ fontSize: "0.82rem", color: "#6b6b75", lineHeight: 1.5 }}>{f.desc}</div>
              <div style={{ marginTop: "1rem", fontSize: "0.78rem", fontWeight: 600, color: f.color }}>
                Try free →
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Sign up CTA banner */}
      <div style={{
        background: "linear-gradient(135deg, rgba(124,92,255,0.1), rgba(167,139,250,0.05))",
        border: "1px solid rgba(124,92,255,0.2)",
        borderRadius: 16, padding: "2rem",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: "1rem",
      }}>
        <div>
          <div style={{ fontSize: "1rem", fontWeight: 700, color: "#f5f3ff", marginBottom: "0.3rem" }}>
            ✨ Save your resume history, emails & analyses
          </div>
          <div style={{ fontSize: "0.85rem", color: "#6b6b75" }}>
            Create a free account to track your progress and access your history anytime.
          </div>
        </div>
        <Link href="/login?tab=signup" style={{
          display: "inline-flex", alignItems: "center",
          padding: "0.7rem 1.5rem", borderRadius: "2rem",
          background: "#7c5cff", color: "#fff",
          fontSize: "0.88rem", fontWeight: 700, textDecoration: "none",
          whiteSpace: "nowrap",
        }}>
          Create Free Account →
        </Link>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .feature-card { transition: border-color 0.2s, transform 0.2s; }
        .feature-card:hover { transform: translateY(-3px); border-color: #7c5cff !important; }
      `}</style>
    </div>
  );
}
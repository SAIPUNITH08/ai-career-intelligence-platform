"use client";

import { useState } from "react";
import {
  ComposedChart, Bar, Line, Area, AreaChart, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend, BarChart,
} from "recharts";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

const ROLES = [
  "Python Dev", "Data Scientist", "ML Engineer", "DevOps", "React Dev",
  "Cloud Architect", "AI Engineer", "Full Stack", "Cybersecurity", "Product Manager",
];
const DEMAND = [95, 92, 90, 88, 85, 83, 91, 87, 78, 75];
const GROWTH = [12, 18, 22, 15, 10, 20, 25, 11, 16, 9];
const TRENDS = ROLES.map((role, i) => ({ role, demand: DEMAND[i], growth: GROWTH[i] }));

const CITIES = ["Bangalore", "Hyderabad", "Mumbai", "Pune", "Chennai", "Delhi NCR", "Kolkata", "Ahmedabad"];
const JOBS_COUNT = [45000, 32000, 28000, 25000, 22000, 38000, 12000, 10000];
const CITY_DATA = CITIES.map((city, i) => ({ city, jobs: JOBS_COUNT[i] }));

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const POSTINGS = [38000, 41000, 45000, 43000, 47000, 52000, 49000, 55000, 58000, 62000, 65000, 70000];
const POSTING_DATA = MONTHS.map((month, i) => ({ month, postings: POSTINGS[i] }));

const SALARY_ROLES = [
  "Python Developer", "Data Scientist", "ML Engineer", "DevOps Engineer", "React Developer",
  "Cloud Architect", "AI Engineer", "Full Stack Developer", "Cybersecurity Engineer", "Product Manager",
];
const SALARY_DATA: Record<string, number[]> = {
  "Python Developer": [4, 7, 12, 20, 35],
  "Data Scientist": [5, 8, 14, 22, 38],
  "ML Engineer": [6, 10, 16, 25, 42],
  "DevOps Engineer": [5, 8, 13, 21, 36],
  "React Developer": [4, 7, 11, 18, 30],
  "Cloud Architect": [7, 11, 18, 28, 50],
  "AI Engineer": [7, 12, 18, 28, 48],
  "Full Stack Developer": [4, 7, 12, 19, 32],
  "Cybersecurity Engineer": [6, 9, 15, 24, 40],
  "Product Manager": [8, 12, 18, 28, 45],
};
const LEVELS = ["Fresher", "Junior", "Mid", "Senior", "Lead"];
const EXPERIENCE_OPTIONS = ["Fresher (0-1 yr)", "Junior (1-3 yrs)", "Mid (3-5 yrs)", "Senior (5-8 yrs)", "Lead (8+ yrs)"];

const COMPANIES = ["Google India", "Microsoft", "Amazon", "Flipkart", "Razorpay", "CRED", "Swiggy", "Zomato", "Infosys", "TCS"];
const AVG_PAY = [45, 42, 40, 35, 32, 30, 28, 27, 18, 16];
const COMPANY_DATA = COMPANIES.map((company, i) => ({ company, pay: AVG_PAY[i] }));

const TOOLTIP_STYLE = { background: "#1e1e2e", border: "1px solid rgba(255,255,255,.1)", borderRadius: 8, color: "#e5e7eb" };

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-extrabold text-gray-50">📊 Job Market Dashboard</h1>
      <p className="text-gray-500 mt-1">Explore real-time AI-powered job market trends and insights!</p>

      <Tabs defaultValue="trends" className="mt-6">
        <TabsList>
          <TabsTrigger value="trends">📈 Market Trends</TabsTrigger>
          <TabsTrigger value="salary">💰 Salary Insights</TabsTrigger>
          <TabsTrigger value="skills">🛠️ Skills Analyzer</TabsTrigger>
        </TabsList>

        <TabsContent value="trends"><TrendsTab /></TabsContent>
        <TabsContent value="salary"><SalaryTab /></TabsContent>
        <TabsContent value="skills"><SkillsTab /></TabsContent>
      </Tabs>
    </div>
  );
}

function TrendsTab() {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <h3 className="font-bold text-gray-100 mb-4">📈 Top Job Roles in Demand — India 2026</h3>
        <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="min-w-[640px] sm:min-w-0">
            <ResponsiveContainer width="100%" height={380}>
              <ComposedChart data={TRENDS}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
                <XAxis dataKey="role" tick={{ fill: "#9ca3af", fontSize: 11 }} angle={-20} textAnchor="end" height={70} />
                <YAxis yAxisId="left" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend />
                <Bar yAxisId="left" dataKey="demand" name="Demand Score" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" dataKey="growth" name="YoY Growth %" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="font-bold text-gray-100 mb-4">🏙️ Top Hiring Cities in India</h3>
        <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="min-w-[520px] sm:min-w-0">
            <ResponsiveContainer width="100%" height={340}>
              <BarChart data={CITY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
                <XAxis dataKey="city" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="jobs" name="Open Positions" fill="#65f06e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="font-bold text-gray-100 mb-4">📅 Monthly Job Postings Trend 2026</h3>
        <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="min-w-[600px] sm:min-w-0">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={POSTING_DATA}>
                <defs>
                  <linearGradient id="postingsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
                <XAxis dataKey="month" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="postings" stroke="#10b981" strokeWidth={3} fill="url(#postingsFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>
    </div>
  );
}

function SalaryTab() {
  const [role, setRole] = useState(SALARY_ROLES[0]);
  const [experience, setExperience] = useState(EXPERIENCE_OPTIONS[0]);

  const expIndex = EXPERIENCE_OPTIONS.indexOf(experience);
  const salaries = SALARY_DATA[role];
  const currentSalary = salaries[expIndex];
  const salaryProgression = LEVELS.map((level, i) => ({ level, salary: salaries[i] }));

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <h3 className="font-bold text-gray-100 mb-4">💰 Salary Insights by Role — India 2026</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>Select Role</Label>
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              {SALARY_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </Select>
          </div>
          <div>
            <Label>Experience Level</Label>
            <Select value={experience} onChange={(e) => setExperience(e.target.value)}>
              {EXPERIENCE_OPTIONS.map((e) => <option key={e} value={e}>{e}</option>)}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-5">
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-400">💰 Avg Salary</div>
            <div className="text-xl font-bold text-gray-100">₹{currentSalary} LPA</div>
          </div>
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-400">📉 Min</div>
            <div className="text-xl font-bold text-gray-100">₹{Math.round(currentSalary * 0.8)} LPA</div>
          </div>
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-400">📈 Max</div>
            <div className="text-xl font-bold text-gray-100">₹{Math.round(currentSalary * 1.3)} LPA</div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={340} className="mt-5">
          <AreaChart data={salaryProgression}>
            <defs>
              <linearGradient id="salaryFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
            <XAxis dataKey="level" tick={{ fill: "#9ca3af", fontSize: 11 }} />
            <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} unit=" L" />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`₹${v}L`, "Salary"]} />
            <Area type="monotone" dataKey="salary" stroke="#7c3aed" strokeWidth={3} fill="url(#salaryFill)" dot={{ r: 5, fill: "#7c3aed" }} />
          </AreaChart>
        </ResponsiveContainer>
        <div className="text-xs text-gray-500 text-center -mt-2">★ Your selected level: {LEVELS[expIndex]}</div>
      </Card>

      <Card>
        <h3 className="font-bold text-gray-100 mb-4">🏢 Top Paying Companies</h3>
        <ResponsiveContainer width="100%" height={380}>
          <BarChart data={COMPANY_DATA} layout="vertical" margin={{ left: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
            <XAxis type="number" tick={{ fill: "#9ca3af", fontSize: 11 }} />
            <YAxis type="category" dataKey="company" tick={{ fill: "#9ca3af", fontSize: 11 }} width={110} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`₹${v} LPA`, "Avg Package"]} />
            <Bar dataKey="pay" fill="#a855f7" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

function SkillsTab() {
  const [role, setRole] = useState("");
  const [currentSkills, setCurrentSkills] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    mustHave: string; goodToHave: string; missing: string; matchScore: number; verdict: string; roadmap: string;
  } | null>(null);

  async function handleAnalyze() {
    setError("");
    if (!role || !currentSkills) return setError("Please fill both fields!");
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/skills/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, currentSkills }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to analyze.");
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const gaugeColor = result ? (result.matchScore >= 70 ? "#22c55e" : result.matchScore >= 40 ? "#f59e0b" : "#ef4444") : "#7c3aed";
  const roadmapSteps = result?.roadmap ? result.roadmap.split("|").map((s) => s.trim()).filter(Boolean) : [];

  return (
    <div>
      <Card>
        <h3 className="font-bold text-gray-100 mb-4">🛠️ Skills Demand Analyzer</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div><Label>Your Target Role</Label><Input placeholder="e.g. Data Scientist" value={role} onChange={(e) => setRole(e.target.value)} /></div>
          <div><Label>Your Current Skills</Label><Input placeholder="e.g. Python, SQL, Excel" value={currentSkills} onChange={(e) => setCurrentSkills(e.target.value)} /></div>
        </div>
        {error && <div className="mt-4 text-sm rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-2">{error}</div>}
        <Button variant="primary" full className="mt-4" onClick={handleAnalyze} disabled={loading}>
          {loading ? "🤖 AI is analyzing your skills gap..." : "🔍 Analyze My Skills"}
        </Button>
      </Card>

      {result && (
        <>
          <div className="grid grid-cols-3 gap-3 mt-6">
            <Card className="text-center"><div className="text-xs text-gray-400">🎯 Skills Match</div><div className="text-2xl font-bold text-gray-100 mt-1">{result.matchScore}%</div></Card>
            <Card className="text-center"><div className="text-xs text-gray-400">✅ You Have</div><div className="text-2xl font-bold text-gray-100 mt-1">{currentSkills.split(",").length} skills</div></Card>
            <Card className="text-center"><div className="text-xs text-gray-400">❌ Skills Missing</div><div className="text-2xl font-bold text-gray-100 mt-1">{result.missing ? result.missing.split(",").length : 0}</div></Card>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mt-6">
            <Card>
              <h4 className="font-bold text-gray-100 mb-3">✅ Must-Have Skills</h4>
              <div className="flex flex-col gap-1.5">
                {result.mustHave.split(",").map((s, i) => {
                  const have = currentSkills.toLowerCase().includes(s.trim().toLowerCase());
                  return <div key={i} className="text-sm text-gray-300">{have ? "✅" : "❌"} {s.trim()}</div>;
                })}
              </div>
              <h4 className="font-bold text-gray-100 mt-4 mb-3">⭐ Good to Have</h4>
              <div className="flex flex-col gap-1.5">
                {result.goodToHave.split(",").map((s, i) => <div key={i} className="text-sm text-gray-300">💡 {s.trim()}</div>)}
              </div>
            </Card>

            <Card className="flex flex-col items-center justify-center">
              <div className="relative w-40 h-40">
                <svg viewBox="0 0 100 100" className="w-40 h-40 -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="10" />
                  <circle
                    cx="50" cy="50" r="42" fill="none" stroke={gaugeColor} strokeWidth="10" strokeLinecap="round"
                    strokeDasharray={`${(result.matchScore / 100) * 264} 264`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-gray-100">{result.matchScore}%</span>
                  <span className="text-xs text-gray-500">Skills Match</span>
                </div>
              </div>
            </Card>
          </div>

          {result.verdict && (
            <div className="mt-4 text-sm rounded-lg bg-violet/10 border border-violet/25 text-violet-light px-4 py-3">
              💬 Verdict: {result.verdict}
            </div>
          )}

          {roadmapSteps.length > 0 && (
            <Card className="mt-6">
              <h4 className="font-bold text-gray-100 mb-4">🗺️ Your Learning Roadmap</h4>
              <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${roadmapSteps.length}, minmax(0, 1fr))` }}>
                {roadmapSteps.map((step, i) => (
                  <div key={i} className="bg-white/5 rounded-lg p-3 text-center border-t-[3px] border-violet">
                    <div className="text-xs font-bold text-gray-200">Step {i + 1}</div>
                    <div className="text-xs text-gray-400 mt-1">{step}</div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
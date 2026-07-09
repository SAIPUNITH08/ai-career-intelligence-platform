"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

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

export default function JobsPage() {
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const [source, setSource] = useState("adzuna");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [insights, setInsights] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  async function handleSearch() {
    setError("");
    setNotice("");
    if (!jobTitle) return setError("Please enter a job title!");
    setLoading(true);
    setJobs([]);
    setInsights("");
    try {
      const res = await fetch("/api/jobs/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobTitle, location, source }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed.");
      setJobs(data.jobs || []);
      setInsights(data.insights || "");
      if (data.notice) setNotice(data.notice);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function downloadCsv() {
    const headers = ["Job Title", "Company", "Location", "Salary", "Employment Type", "Category", "Description", "Link", "Posted", "Source"];
    const rows = jobs.map((j) => [j.jobTitle, j.company, j.location, j.salary, j.employmentType, j.category, j.description, j.link, j.posted, j.source]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${jobTitle || "jobs"}_india_jobs.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-extrabold text-gray-50">🔍 Live Job Finder</h1>
      <p className="text-gray-500 mt-1">Real jobs from Adzuna India + AI-powered market insights!</p>

      <Card className="mt-6">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <Label>Job Title</Label>
            <Input placeholder="e.g. React Developer" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
          </div>
          <div>
            <Label>Location</Label>
            <Input placeholder="e.g. Bengaluru, Mumbai, Delhi" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          <div>
            <Label>Source</Label>
            <Select value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="adzuna">🌐 Adzuna (Real Indian Jobs)</option>
              <option value="ai">🤖 AI Generated</option>
            </Select>
          </div>
        </div>
        <Button variant="primary" className="mt-4" onClick={handleSearch} disabled={loading}>
          {loading ? "🔍 Fetching live jobs from India..." : "🔍 Find Jobs"}
        </Button>
      </Card>

      {error && <div className="mt-4 text-sm rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-2">{error}</div>}
      {notice && <div className="mt-4 text-sm rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-2">⚠️ {notice}</div>}

      {jobs.length > 0 && (
        <>
          <div className="mt-6 text-lime font-semibold">🎉 Found {jobs.length} jobs!</div>
          <div className="mt-3 flex flex-col gap-2">
            {jobs.map((job, i) => (
              <Card key={i} className="p-0 overflow-hidden">
                <button
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-3"
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                >
                  <span className="text-sm font-semibold text-gray-100">
                    🏢 {job.jobTitle} — {job.company} | 📍 {job.location} | {job.source}
                  </span>
                  <span className="text-gray-500">{openIndex === i ? "−" : "+"}</span>
                </button>
                {openIndex === i && (
                  <div className="px-5 pb-5 border-t border-white/8 pt-4 text-sm text-gray-300">
                    <div className="grid md:grid-cols-2 gap-1 mb-3">
                      <div><b>💰 Salary:</b> {job.salary}</div>
                      <div><b>💼 Type:</b> {job.employmentType}</div>
                      <div><b>🏷️ Category:</b> {job.category}</div>
                      <div><b>📅 Posted:</b> {job.posted}</div>
                    </div>
                    {job.link && job.link !== "#" && (
                      <a href={job.link} target="_blank" rel="noreferrer" className="text-lime font-semibold">
                        🔗 Apply Now
                      </a>
                    )}
                    <p className="mt-2"><b>📝 Description:</b> {job.description}</p>
                  </div>
                )}
              </Card>
            ))}
          </div>

          <Button className="mt-4" onClick={downloadCsv}>📥 Download Jobs CSV</Button>

          {insights && (
            <Card className="mt-6">
              <h2 className="text-lg font-bold text-gray-100 mb-3">🤖 AI Market Insights (India)</h2>
              <div className="whitespace-pre-wrap text-sm text-gray-200">{insights}</div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
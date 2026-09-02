// "use client";

// import { useState } from "react";
// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Select } from "@/components/ui/select";

// type Job = {
//   jobTitle: string;
//   company: string;
//   location: string;
//   salary: string;
//   employmentType: string;
//   category: string;
//   description: string;
//   link: string;
//   posted: string;
//   source: string;
// };

// export default function JobsPage() {
//   const [jobTitle, setJobTitle] = useState("");
//   const [location, setLocation] = useState("");
//   const [source, setSource] = useState("adzuna");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [notice, setNotice] = useState("");
//   const [jobs, setJobs] = useState<Job[]>([]);
//   const [insights, setInsights] = useState("");
//   const [openIndex, setOpenIndex] = useState<number | null>(null);

//   async function handleSearch() {
//     setError("");
//     setNotice("");
//     if (!jobTitle) return setError("Please enter a job title!");
//     setLoading(true);
//     setJobs([]);
//     setInsights("");
//     try {
//       const res = await fetch("/api/jobs/search", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ jobTitle, location, source }),
//       });
//       const data = await res.json();
//       if (!res.ok) throw new Error(data.error || "Search failed.");
//       setJobs(data.jobs || []);
//       setInsights(data.insights || "");
//       if (data.notice) setNotice(data.notice);
//     } catch (e: any) {
//       setError(e.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   function downloadCsv() {
//     const headers = ["Job Title", "Company", "Location", "Salary", "Employment Type", "Category", "Description", "Link", "Posted", "Source"];
//     const rows = jobs.map((j) => [j.jobTitle, j.company, j.location, j.salary, j.employmentType, j.category, j.description, j.link, j.posted, j.source]);
//     const csv = [headers, ...rows]
//       .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
//       .join("\n");
//     const blob = new Blob([csv], { type: "text/csv" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `${jobTitle || "jobs"}_india_jobs.csv`;
//     a.click();
//     URL.revokeObjectURL(url);
//   }

//   return (
//     <div>
//       <h1 className="text-xl sm:text-2xl font-extrabold text-gray-50">🔍 Live Job Finder</h1>
//       <p className="text-gray-500 mt-1">Real jobs from Adzuna India + AI-powered market insights!</p>

//       <Card className="mt-6">
//         <div className="grid md:grid-cols-3 gap-4">
//           <div>
//             <Label>Job Title</Label>
//             <Input placeholder="e.g. React Developer" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
//           </div>
//           <div>
//             <Label>Location</Label>
//             <Input placeholder="e.g. Bengaluru, Mumbai, Delhi" value={location} onChange={(e) => setLocation(e.target.value)} />
//           </div>
//           <div>
//             <Label>Source</Label>
//             <Select value={source} onChange={(e) => setSource(e.target.value)}>
//               <option value="adzuna">🌐 Adzuna (Real Indian Jobs)</option>
//               <option value="ai">🤖 AI Generated</option>
//             </Select>
//           </div>
//         </div>
//         <Button variant="primary" className="mt-4" onClick={handleSearch} disabled={loading}>
//           {loading ? "🔍 Fetching live jobs from India..." : "🔍 Find Jobs"}
//         </Button>
//       </Card>

//       {error && <div className="mt-4 text-sm rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-2">{error}</div>}
//       {notice && <div className="mt-4 text-sm rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-2">⚠️ {notice}</div>}

//       {jobs.length > 0 && (
//         <>
//           <div className="mt-6 text-lime font-semibold">🎉 Found {jobs.length} jobs!</div>
//           <div className="mt-3 flex flex-col gap-2">
//             {jobs.map((job, i) => (
//               <Card key={i} className="p-0 overflow-hidden">
//                 <button
//                   className="w-full text-left px-5 py-4 flex items-center justify-between gap-3"
//                   onClick={() => setOpenIndex(openIndex === i ? null : i)}
//                 >
//                   <span className="text-sm font-semibold text-gray-100">
//                     🏢 {job.jobTitle} — {job.company} | 📍 {job.location} | {job.source}
//                   </span>
//                   <span className="text-gray-500">{openIndex === i ? "−" : "+"}</span>
//                 </button>
//                 {openIndex === i && (
//                   <div className="px-5 pb-5 border-t border-white/8 pt-4 text-sm text-gray-300">
//                     <div className="grid md:grid-cols-2 gap-1 mb-3">
//                       <div><b>💰 Salary:</b> {job.salary}</div>
//                       <div><b>💼 Type:</b> {job.employmentType}</div>
//                       <div><b>🏷️ Category:</b> {job.category}</div>
//                       <div><b>📅 Posted:</b> {job.posted}</div>
//                     </div>
//                     {job.link && job.link !== "#" && (
//                       <a href={job.link} target="_blank" rel="noreferrer" className="text-lime font-semibold">
//                         🔗 Apply Now
//                       </a>
//                     )}
//                     <p className="mt-2"><b>📝 Description:</b> {job.description}</p>
//                   </div>
//                 )}
//               </Card>
//             ))}
//           </div>

//           <Button className="mt-4" onClick={downloadCsv}>📥 Download Jobs CSV</Button>

//           {insights && (
//             <Card className="mt-6">
//               <h2 className="text-lg font-bold text-gray-100 mb-3">🤖 AI Market Insights (India)</h2>
//               <div className="whitespace-pre-wrap text-sm text-gray-200">{insights}</div>
//             </Card>
//           )}
//         </>
//       )}
//     </div>
//   );
// }

"use client";

import Link from "next/link";

export default function JobsPage() {
  return (
    <div style={{
      minHeight: "70vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", textAlign: "center", padding: "2rem",
    }}>
      {/* Icon */}
      <div style={{
        width: 80, height: 80, borderRadius: 20,
        background: "linear-gradient(135deg, #1a1530, #2d1f4d)",
        border: "1.5px solid rgba(124,92,255,0.4)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "2.2rem", marginBottom: "1.75rem",
        boxShadow: "0 0 40px rgba(124,92,255,0.15)",
      }}>🔍</div>

      {/* Badge */}
      <div style={{
        display: "inline-flex", alignItems: "center", gap: "0.5rem",
        fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.12em",
        textTransform: "uppercase", color: "#a78bfa",
        background: "rgba(124,92,255,0.1)", border: "1px solid rgba(124,92,255,0.25)",
        padding: "0.35rem 1rem", borderRadius: "2rem", marginBottom: "1.25rem",
      }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#a78bfa", display: "inline-block", animation: "pulse 2s infinite" }} />
        Coming Soon
      </div>

      <h1 style={{ fontSize: "2.5rem", fontWeight: 900, color: "#f5f3ff", marginBottom: "1rem", letterSpacing: "-0.02em" }}>
        Live Job Finder
      </h1>

      <p style={{ fontSize: "1rem", color: "#6b6b75", maxWidth: 480, lineHeight: 1.75, marginBottom: "2rem" }}>
        We&apos;re integrating real-time job listings from Adzuna India with AI-powered match scoring.
        This feature will be live very soon!
      </p>

      {/* Features coming */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", marginBottom: "2.5rem", maxWidth: 360, width: "100%" }}>
        {[
          "🔍 Search real jobs from Adzuna India",
          "🤖 AI match score for each listing",
          "📍 Filter by location & remote",
          "🔖 Save jobs to your profile",
          "📊 Salary insights per role",
        ].map((f) => (
          <div key={f} style={{
            display: "flex", alignItems: "center", gap: "0.75rem",
            padding: "0.65rem 1rem", background: "#131313",
            border: "1px solid #1f1f1f", borderRadius: 10,
            fontSize: "0.85rem", color: "#a0a0aa", textAlign: "left",
          }}>{f}</div>
        ))}
      </div>

      {/* CTA */}
      <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap", justifyContent: "center" }}>
        <Link href="/resume" style={{
          padding: "0.75rem 1.6rem", borderRadius: "2rem",
          background: "#7c5cff", color: "#fff",
          fontSize: "0.88rem", fontWeight: 700, textDecoration: "none",
        }}>
          📄 Try Resume Analyzer Instead
        </Link>
        <Link href="/home" style={{
          padding: "0.75rem 1.6rem", borderRadius: "2rem",
          background: "transparent", color: "#a0a0aa",
          border: "1px solid #2a2a2a",
          fontSize: "0.88rem", fontWeight: 600, textDecoration: "none",
        }}>
          ← Back to Home
        </Link>
      </div>

      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
    </div>
  );
}
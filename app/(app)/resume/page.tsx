"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

function scoreColor(score: number) {
  return score >= 80 ? "#22c55e" : score >= 60 ? "#f59e0b" : "#ef4444";
}

export default function ResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");

  const [loadingAnalyze, setLoadingAnalyze] = useState(false);
  const [loadingImprove, setLoadingImprove] = useState(false);
  const [loadingRescore, setLoadingRescore] = useState(false);
  const [error, setError] = useState("");

  const [resumeText, setResumeText] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [score, setScore] = useState<number | null>(null);

  const [improved, setImproved] = useState("");
  const [newAnalysis, setNewAnalysis] = useState("");
  const [oldScore, setOldScore] = useState<number | null>(null);
  const [newScore, setNewScore] = useState<number | null>(null);

  async function handleAnalyze() {
    setError("");
    if (!file) return setError("Please upload your resume PDF!");
    if (!jobDescription) return setError("Please paste a job description!");
    setLoadingAnalyze(true);
    setImproved("");
    setNewAnalysis("");
    try {
      const form = new FormData();
      form.append("resume", file);
      form.append("jobDescription", jobDescription);
      const res = await fetch("/api/resume/analyze", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed.");
      setResumeText(data.resumeText);
      setAnalysis(data.result);
      setScore(data.score);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoadingAnalyze(false);
    }
  }

  async function handleImprove() {
    setLoadingImprove(true);
    setError("");
    try {
      const res = await fetch("/api/resume/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, jobDescription, analysis }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Improve failed.");
      setImproved(data.improved);
      setNewAnalysis("");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoadingImprove(false);
    }
  }

  async function handleRescore() {
    setLoadingRescore(true);
    setError("");
    try {
      const res = await fetch("/api/resume/rescore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, improvedResume: improved, jobDescription, originalAnalysis: analysis }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Rescore failed.");
      setNewAnalysis(data.newAnalysis);
      setOldScore(data.oldScore);
      setNewScore(data.newScore);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoadingRescore(false);
    }
  }

  async function downloadPdf() {
    const res = await fetch("/api/resume/pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resumeText: improved }),
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "improved_resume.pdf";
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadTxt(text: string, filename: string) {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-extrabold text-gray-50">📄 Resume Analyzer</h1>
      <p className="text-gray-500 mt-1">Upload your resume and get a strict, honest ATS score with improvement tips!</p>

      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <Card>
          <Label>Upload Your Resume (PDF only)</Label>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-gray-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-white/10 file:text-gray-200 file:text-sm mt-1"
          />
        </Card>
        <Card>
          <Label>Paste Job Description</Label>
          <Textarea
            rows={6}
            placeholder="Paste the job description you are applying for..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
        </Card>
      </div>

      {error && (
        <div className="mt-4 text-sm rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-2">{error}</div>
      )}

      <Button variant="primary" className="mt-4" onClick={handleAnalyze} disabled={loadingAnalyze}>
        {loadingAnalyze ? "🤖 Strictly analyzing your resume..." : "🔍 Analyze My Resume"}
      </Button>

      {analysis && !improved && (
        <Card className="mt-6">
          {score !== null && (
            <div
              className="text-center rounded-xl p-5 mb-4 border-2"
              style={{ borderColor: scoreColor(score), background: "#1e1e2e" }}
            >
              <span className="text-5xl font-black" style={{ color: scoreColor(score) }}>{score}</span>
              <span className="text-2xl text-gray-400">/100</span>
              <div className="text-gray-400 text-sm mt-1">ATS Score</div>
            </div>
          )}
          <pre className="whitespace-pre-wrap text-sm font-sans text-gray-200">{analysis}</pre>
          <Button variant="secondary" className="mt-4" onClick={() => downloadTxt(analysis, "resume_analysis.txt")}>
            📥 Download Analysis
          </Button>
        </Card>
      )}

      {analysis && (
        <Card className="mt-6">
          <h2 className="text-lg font-bold text-gray-100">🚀 AI Resume Improver</h2>
          <p className="text-gray-500 text-sm mt-1 mb-4">
            Rewrites your resume to target 95+ ATS by injecting every missing keyword into your existing experience.
          </p>
          <Button variant="primary" onClick={handleImprove} disabled={loadingImprove}>
            {loadingImprove ? "🤖 Rewriting resume with targeted keyword injection..." : "✨ Auto-Improve My Resume"}
          </Button>
        </Card>
      )}

      {improved && (
        <>
          <Card className="mt-6">
            <h2 className="text-lg font-bold text-gray-100 mb-3">✅ Resume rewritten with keyword optimization!</h2>
            <pre className="whitespace-pre-wrap text-[13.5px] font-mono leading-relaxed bg-white/5 border-l-4 border-violet rounded-lg p-5 text-gray-200">
              {improved}
            </pre>
          </Card>

          <Card className="mt-6">
            <h2 className="text-lg font-bold text-gray-100">🎯 Compare ATS Scores</h2>
            <p className="text-gray-500 text-sm mt-1 mb-4">
              Scores the improved version vs original using keyword counting — no re-upload needed.
            </p>
            <Button onClick={handleRescore} disabled={loadingRescore}>
              {loadingRescore ? "🤖 Comparing original vs improved resume..." : "📊 Check New ATS Score"}
            </Button>

            {newAnalysis && oldScore !== null && newScore !== null && (
              <div className="mt-5">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-xs text-gray-400">📄 Original</div>
                    <div className="text-xl font-bold text-gray-100">{oldScore}/100</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-xs text-gray-400">✨ Improved</div>
                    <div className="text-xl font-bold text-gray-100">{newScore}/100</div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="text-xs text-gray-400">📈 Change</div>
                    <div className="text-xl font-bold text-lime">
                      {newScore - oldScore >= 0 ? "+" : ""}
                      {newScore - oldScore} pts
                    </div>
                  </div>
                </div>
                <pre className="whitespace-pre-wrap text-sm mt-4 text-gray-200">{newAnalysis}</pre>
              </div>
            )}
          </Card>

          <Card className="mt-6">
            <h2 className="text-lg font-bold text-gray-100 mb-3">📥 Download Improved Resume</h2>
            <div className="flex gap-3">
              <Button className="flex-1" onClick={() => downloadTxt(improved, "improved_resume.txt")}>📄 Download as TXT</Button>
              <Button variant="primary" className="flex-1" onClick={downloadPdf}>📑 Download as PDF</Button>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
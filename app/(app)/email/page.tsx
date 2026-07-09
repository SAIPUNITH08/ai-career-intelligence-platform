"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

const EMAIL_TYPES = [
  "Cold Outreach", "Follow Up", "Referral Request", "Thank You After Interview",
  "Job Offer Acceptance", "Offer Decline", "Internship Request", "Networking",
];
const TONES = ["Professional", "Friendly & Warm", "Confident & Bold", "Humble & Eager", "Formal"];

function downloadTxt(text: string, filename: string) {
  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function EmailPage() {
  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-extrabold text-gray-50">✉️ AI Email Generator</h1>
      <p className="text-gray-500 mt-1">Generate professional, personalized emails that actually get replies!</p>

      <Tabs defaultValue="generate" className="mt-6">
        <TabsList>
          <TabsTrigger value="generate">✉️ Email Generator</TabsTrigger>
          <TabsTrigger value="analyze">📊 Email Analyzer</TabsTrigger>
          <TabsTrigger value="linkedin">💼 LinkedIn Message</TabsTrigger>
        </TabsList>

        <TabsContent value="generate"><GenerateTab /></TabsContent>
        <TabsContent value="analyze"><AnalyzeTab /></TabsContent>
        <TabsContent value="linkedin"><LinkedInTab /></TabsContent>
      </Tabs>
    </div>
  );
}

function GenerateTab() {
  const [yourName, setYourName] = useState("");
  const [yourSkills, setYourSkills] = useState("");
  const [yourExperience, setYourExperience] = useState("");
  const [recruiterName, setRecruiterName] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [emailType, setEmailType] = useState(EMAIL_TYPES[0]);
  const [tone, setTone] = useState(TONES[0]);
  const [wordLimit, setWordLimit] = useState(180);
  const [versions, setVersions] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emails, setEmails] = useState<string[]>([]);

  async function handleGenerate() {
    setError("");
    if (![yourName, yourSkills, recruiterName, company, role].every(Boolean)) {
      return setError("⚠️ Please fill in all fields!");
    }
    setLoading(true);
    setEmails([]);
    try {
      const res = await fetch("/api/email/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recruiterName, role, company, yourName, yourSkills, yourExperience, emailType, tone, wordLimit, versions }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate.");
      setEmails(data.emails);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Card>
        <h3 className="font-bold text-gray-100 mb-3">👤 Your Details</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div><Label>Your Full Name</Label><Input placeholder="e.g. Rahul Sharma" value={yourName} onChange={(e) => setYourName(e.target.value)} /></div>
          <div><Label>Your Top Skills</Label><Input placeholder="e.g. Python, React, Machine Learning" value={yourSkills} onChange={(e) => setYourSkills(e.target.value)} /></div>
          <div className="md:col-span-2"><Label>Your Experience</Label><Input placeholder="e.g. 2 years in full stack development" value={yourExperience} onChange={(e) => setYourExperience(e.target.value)} /></div>
        </div>

        <h3 className="font-bold text-gray-100 mt-6 mb-3">🎯 Target Details</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div><Label>Recruiter / HR Name</Label><Input placeholder="e.g. Priya Mehta" value={recruiterName} onChange={(e) => setRecruiterName(e.target.value)} /></div>
          <div><Label>Company Name</Label><Input placeholder="e.g. Google India" value={company} onChange={(e) => setCompany(e.target.value)} /></div>
          <div><Label>Job Role</Label><Input placeholder="e.g. Senior Python Developer" value={role} onChange={(e) => setRole(e.target.value)} /></div>
        </div>

        <h3 className="font-bold text-gray-100 mt-6 mb-3">⚙️ Email Settings</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <Label>Email Type</Label>
            <Select value={emailType} onChange={(e) => setEmailType(e.target.value)}>
              {EMAIL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </div>
          <div>
            <Label>Tone</Label>
            <Select value={tone} onChange={(e) => setTone(e.target.value)}>
              {TONES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </div>
          <div>
            <Label>Word Limit: {wordLimit}</Label>
            <Slider min={100} max={300} step={20} value={wordLimit} onChange={(e) => setWordLimit(Number(e.target.value))} />
          </div>
        </div>

        <div className="mt-4">
          <Label>How many versions?</Label>
          <div className="flex gap-2 mt-1">
            {[1, 2, 3].map((v) => (
              <button
                key={v}
                onClick={() => setVersions(v)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold border ${versions === v ? "bg-lime/15 border-lime text-lime" : "border-white/10 text-gray-400"}`}
              >
                {v} Version{v > 1 ? "s" : ""}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="mt-4 text-sm rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-2">{error}</div>}

        <Button variant="primary" full className="mt-5" onClick={handleGenerate} disabled={loading}>
          {loading ? `🤖 Writing ${versions} version(s) of your email...` : "✨ Generate Email"}
        </Button>
      </Card>

      {emails.length > 0 && (
        <div className="mt-6 flex flex-col gap-4">
          <div className="text-lime font-semibold">✅ {emails.length} email(s) generated!</div>
          {emails.map((email, i) => (
            <Card key={i}>
              <h4 className="font-bold text-gray-100 mb-3">
                {emails.length > 1 ? `📧 Version ${i + 1}` : `📧 Your ${emailType} Email`}
              </h4>
              <pre className="whitespace-pre-wrap text-sm bg-white/5 border-l-4 border-violet rounded-lg p-5 text-gray-200 font-sans">{email}</pre>
              <Button className="mt-3" onClick={() => downloadTxt(email, `email_v${i + 1}.txt`)}>📥 Download Version {i + 1}</Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function AnalyzeTab() {
  const [emailText, setEmailText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState("");

  async function handleAnalyze() {
    setError("");
    if (!emailText) return setError("Please paste an email to analyze!");
    setLoading(true);
    setAnalysis("");
    try {
      const res = await fetch("/api/email/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to analyze.");
      setAnalysis(data.analysis);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Card>
        <h3 className="font-bold text-gray-100 mb-1">📊 Email Quality Analyzer</h3>
        <p className="text-gray-500 text-sm mb-3">Paste any email below and get an AI score with feedback!</p>
        <Textarea rows={10} placeholder="Paste your email here to analyze it..." value={emailText} onChange={(e) => setEmailText(e.target.value)} />
        {error && <div className="mt-4 text-sm rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-2">{error}</div>}
        <Button variant="primary" full className="mt-4" onClick={handleAnalyze} disabled={loading}>
          {loading ? "🤖 Analyzing your email..." : "🔍 Analyze Email"}
        </Button>
      </Card>

      {analysis && (
        <Card className="mt-6">
          <div className="text-lime font-semibold mb-3">✅ Analysis Complete!</div>
          <pre className="whitespace-pre-wrap text-sm text-gray-200 font-sans">{analysis}</pre>
        </Card>
      )}
    </div>
  );
}

function LinkedInTab() {
  const [yourName, setYourName] = useState("");
  const [skills, setSkills] = useState("");
  const [recruiter, setRecruiter] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleGenerate() {
    setError("");
    if (![yourName, skills, recruiter, company, role].every(Boolean)) return setError("Please fill all fields!");
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/email/linkedin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: recruiter, role, company, yourName, yourSkills: skills }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate.");
      setMessage(data.message);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Card>
        <h3 className="font-bold text-gray-100 mb-1">💼 LinkedIn Connection Message</h3>
        <p className="text-gray-500 text-sm mb-4">Generate a short punchy message for LinkedIn connection requests!</p>
        <div className="grid md:grid-cols-2 gap-4">
          <div><Label>Your Name</Label><Input placeholder="Rahul Sharma" value={yourName} onChange={(e) => setYourName(e.target.value)} /></div>
          <div><Label>Your Skills</Label><Input placeholder="Python, ML" value={skills} onChange={(e) => setSkills(e.target.value)} /></div>
          <div><Label>Recruiter Name</Label><Input placeholder="Priya Mehta" value={recruiter} onChange={(e) => setRecruiter(e.target.value)} /></div>
          <div><Label>Company</Label><Input placeholder="Google India" value={company} onChange={(e) => setCompany(e.target.value)} /></div>
        </div>
        <div className="mt-4"><Label>Role You Want</Label><Input placeholder="Python Developer" value={role} onChange={(e) => setRole(e.target.value)} /></div>
        {error && <div className="mt-4 text-sm rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-2">{error}</div>}
        <Button variant="primary" full className="mt-4" onClick={handleGenerate} disabled={loading}>
          {loading ? "Writing your LinkedIn message..." : "💼 Generate LinkedIn Message"}
        </Button>
      </Card>

      {message && (
        <Card className="mt-6">
          <div className="text-lime font-semibold mb-3">✅ LinkedIn Message Ready!</div>
          <div className="bg-white/5 border-l-4 border-[#0077b5] rounded-lg p-5 text-[15px] text-gray-200">{message}</div>
          <div className={`mt-2 text-sm font-semibold ${message.length <= 300 ? "text-emerald-400" : "text-red-400"}`}>
            Character count: {message.length}/300
          </div>
          <Button className="mt-3" onClick={() => downloadTxt(message, "linkedin_message.txt")}>📥 Download Message</Button>
        </Card>
      )}
    </div>
  );
}
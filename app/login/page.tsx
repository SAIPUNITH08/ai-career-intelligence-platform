"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [signupSuccess, setSignupSuccess] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [name, setName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) return setError("Please fill in all fields.");
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error || !data.user) return setError(error?.message || "Invalid email or password.");
    router.push("/home");
    router.refresh();
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name || !newEmail || !newPassword) return setError("Please fill in all fields.");
    if (newPassword !== confirmPassword) return setError("Passwords do not match.");
    if (newPassword.length < 6) return setError("Password must be at least 6 characters.");
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: newEmail,
      password: newPassword,
      options: { data: { display_name: name } },
    });
    setLoading(false);
    if (error || !data.user) return setError(error?.message || "Sign-up failed. Try a different email.");
    setEmail(newEmail);
    setSignupSuccess(true);
    setTab("signin");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 rounded-2xl gradient-brand items-center justify-center text-gray-900 shadow-[0_0_24px_rgba(184,255,61,.25)] mb-3">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="7" width="20" height="14" rx="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              <path d="M2 13h20" />
            </svg>
          </div>
          <div className="text-2xl font-extrabold text-gray-50">AI Career Platform</div>
          <div className="text-gray-500 text-sm mt-1">Your personalized AI-powered career assistant</div>
        </div>

        {tab === "signin" ? (
          <form onSubmit={handleSignIn} className="bg-panel border border-white/8 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-100">🔑 Sign In</h2>
            {signupSuccess && (
              <div className="text-sm rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-3 py-2">
                ✅ Account created! Sign in to continue.
              </div>
            )}
            {error && (
              <div className="text-sm rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-2">
                {error}
              </div>
            )}
            <div>
              <Label>Email</Label>
              <Input type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <Label>Password</Label>
              <Input type="password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <div className="text-right mt-1.5">
                <a href="/auth/forgot-password" className="text-xs text-gray-400 hover:text-gray-200 transition-colors">
                  Forgot password?
                </a>
              </div>
            </div>
            <Button type="submit" variant="primary" full disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
            <Button type="button" variant="ghost" full onClick={() => { setError(""); setTab("signup"); }}>
              Don&apos;t have an account? Create one →
            </Button>
          </form>
        ) : (
          <form onSubmit={handleSignUp} className="bg-panel border border-white/8 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-100">✨ Create Account</h2>
            {error && (
              <div className="text-sm rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 px-3 py-2">
                {error}
              </div>
            )}
            <div>
              <Label>Your Name</Label>
              <Input placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" placeholder="Enter your email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
            </div>
            <div>
              <Label>Password</Label>
              <Input type="password" placeholder="Min 6 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </div>
            <div>
              <Label>Confirm Password</Label>
              <Input type="password" placeholder="Repeat password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
            <Button type="submit" variant="primary" full disabled={loading}>
              {loading ? "Creating your account..." : "Create Account"}
            </Button>
            <Button type="button" variant="ghost" full onClick={() => { setError(""); setTab("signin"); }}>
              Already have an account? Sign In →
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
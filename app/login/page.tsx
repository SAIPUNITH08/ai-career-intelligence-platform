"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [tab, setTab] = useState<"signin" | "signup">(
    searchParams.get("tab") === "signup" ? "signup" : "signin"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [signupSuccess, setSignupSuccess] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (searchParams.get("tab") === "signup") setTab("signup");
  }, [searchParams]);

  const resetForm = () => {
    setEmail(""); setPassword(""); setName("");
    setNewEmail(""); setNewPassword(""); setConfirmPassword("");
    setError(""); setSignupSuccess(false);
  };

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) return setError("Please fill in all fields.");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      if (error.message.includes("Invalid login credentials"))
        return setError("Incorrect email or password. Please try again.");
      if (error.message.includes("Email not confirmed"))
        return setError("Please confirm your email first. Check your inbox and spam folder.");
      if (error.message.includes("rate limit"))
        return setError("Too many attempts. Please wait a few minutes.");
      return setError(error.message);
    }
    router.push("/home");
    router.refresh();
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name || !newEmail || !newPassword || !confirmPassword)
      return setError("Please fill in all fields.");
    if (!emailRegex.test(newEmail))
      return setError("Please enter a valid email address.");
    if (newPassword.length < 6)
      return setError("Password must be at least 6 characters.");
    if (newPassword !== confirmPassword)
      return setError("Passwords do not match.");
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: newEmail,
      password: newPassword,
      options: {
        data: { full_name: name },
        emailRedirectTo: `https://aicareer-intelligence-platform.vercel.app/auth/callback`,
      },
    });
    setLoading(false);
    if (error) {
      if (error.message.includes("already registered") || error.message.includes("User already registered"))
        return setError("An account with this email already exists. Please sign in instead.");
      if (error.message.includes("rate limit"))
        return setError("Too many attempts. Please wait a few minutes.");
      return setError(error.message);
    }
    if (data?.user && data.user.identities?.length === 0)
      return setError("An account with this email already exists. Please sign in or check your inbox for the confirmation link.");
    setSignupSuccess(true);
    setTab("signin");
  }

  const inp: React.CSSProperties = {
    width: "100%", padding: "0.72rem 1rem",
    background: "#0d0d0d", border: "1px solid #232323",
    borderRadius: 10, color: "#f5f3ff", fontSize: "0.88rem",
    outline: "none", fontFamily: "inherit",
  };
  const lbl: React.CSSProperties = {
    fontSize: "0.75rem", color: "#6b6b75",
    fontWeight: 600, display: "block", marginBottom: "0.4rem",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: "linear-gradient(135deg,#1a1530,#2d1f4d)", border: "1.5px solid #7c5cff", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 0.9rem", boxShadow: "0 0 18px rgba(124,92,255,0.25)" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 900, color: "#a78bfa", fontFamily: "monospace" }}>AI</span>
          </div>
          <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#f5f3ff" }}>AI Career Platform</div>
          <div style={{ fontSize: "0.82rem", color: "#6b6b75", marginTop: "0.3rem" }}>Your AI-powered career intelligence hub</div>
        </div>

        <div style={{ background: "#131313", border: "1px solid #232323", borderRadius: 18, padding: "2rem", boxShadow: "0 20px 60px rgba(0,0,0,0.4)" }}>

          {/* Tabs */}
          <div style={{ display: "flex", background: "#0d0d0d", borderRadius: 10, padding: "0.28rem", marginBottom: "1.75rem" }}>
            {(["signin", "signup"] as const).map(t => (
              <button key={t} onClick={() => { setTab(t); resetForm(); }} style={{
                flex: 1, padding: "0.6rem", borderRadius: 8, border: "none", cursor: "pointer",
                background: tab === t ? "#7c5cff" : "transparent",
                color: tab === t ? "#fff" : "#6b6b75",
                fontSize: "0.85rem", fontWeight: tab === t ? 700 : 400, transition: "all 0.2s",
              }}>{t === "signin" ? "Sign In" : "Create Account"}</button>
            ))}
          </div>

          {signupSuccess && (
            <div style={{ padding: "0.85rem 1rem", background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.2)", borderRadius: 10, color: "#4ade80", fontSize: "0.82rem", marginBottom: "1.25rem", lineHeight: 1.5 }}>
              ✅ Account created! Check your email (and spam folder) to confirm your account, then sign in.
            </div>
          )}

          {error && (
            <div style={{ padding: "0.85rem 1rem", background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.25)", borderRadius: 10, color: "#f87171", fontSize: "0.82rem", marginBottom: "1.25rem", lineHeight: 1.5 }}>
              ❌ {error}
            </div>
          )}

          {tab === "signin" ? (
            <form onSubmit={handleSignIn} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div><label style={lbl}>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" style={inp} /></div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                  <label style={{ ...lbl, marginBottom: 0 }}>Password</label>
                  <a href="/auth/forgot-password" style={{ fontSize: "0.75rem", color: "#7c5cff", textDecoration: "none" }}>Forgot password?</a>
                </div>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" style={inp} />
              </div>
              <button type="submit" disabled={loading} style={{ width: "100%", padding: "0.88rem", borderRadius: 11, border: "none", background: loading ? "#2a2a2a" : "#7c5cff", color: loading ? "#6b6b75" : "#fff", fontSize: "0.92rem", fontWeight: 700, cursor: "pointer", marginTop: "0.25rem" }}>
                {loading ? "Signing in..." : "Sign In →"}
              </button>
              <p style={{ textAlign: "center", fontSize: "0.82rem", color: "#6b6b75", marginTop: "0.25rem" }}>
                Don&apos;t have an account?{" "}
                <button type="button" onClick={() => { setTab("signup"); resetForm(); }} style={{ background: "none", border: "none", color: "#7c5cff", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600 }}>Sign up free</button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignUp} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div><label style={lbl}>Your Name</label><input value={name} onChange={e => setName(e.target.value)} placeholder="Sai Punith" style={inp} /></div>
              <div><label style={lbl}>Email</label><input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="you@example.com" style={inp} /></div>
              <div><label style={lbl}>Password</label><input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min 6 characters" style={inp} /></div>
              <div><label style={lbl}>Confirm Password</label><input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat password" style={inp} /></div>
              <button type="submit" disabled={loading} style={{ width: "100%", padding: "0.88rem", borderRadius: 11, border: "none", background: loading ? "#2a2a2a" : "#7c5cff", color: loading ? "#6b6b75" : "#fff", fontSize: "0.92rem", fontWeight: 700, cursor: "pointer", marginTop: "0.25rem" }}>
                {loading ? "Creating account..." : "Create Account →"}
              </button>
              <p style={{ textAlign: "center", fontSize: "0.82rem", color: "#6b6b75", marginTop: "0.25rem" }}>
                Already have an account?{" "}
                <button type="button" onClick={() => { setTab("signin"); resetForm(); }} style={{ background: "none", border: "none", color: "#7c5cff", cursor: "pointer", fontSize: "0.82rem", fontWeight: 600 }}>Sign in</button>
              </p>
            </form>
          )}
        </div>

        <p style={{ textAlign: "center", marginTop: "1.25rem", fontSize: "0.72rem", color: "#3a3a3a" }}>
          © 2026 AI Career Intelligence Platform
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
"use client";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleSubmit = async () => {
    if (!email) return;
    setLoading(true);
    setError("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `https://aicareer-intelligence-platform.vercel.app/auth/callback?next=/auth/reset-password`,
    });

    if (error) {
      if (error.message.includes("rate limit")) {
        setError("Too many requests. Please wait a few minutes and try again.");
      } else {
        setError(error.message);
      }
    } else {
      // Always show sent — Supabase doesn't reveal if email exists (security)
      setSent(true);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: 420, background: "#131313", border: "1px solid #232323", borderRadius: 16, padding: "2.5rem" }}>

        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🔑</div>
          <h1 style={{ fontSize: "1.4rem", fontWeight: 700, color: "#f5f3ff", marginBottom: "0.4rem" }}>Forgot Password?</h1>
          <p style={{ fontSize: "0.85rem", color: "#6b6b75" }}>Enter your email and we'll send you a reset link</p>
        </div>

        {sent ? (
          <div style={{ textAlign: "center", padding: "1.5rem", background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.2)", borderRadius: 12 }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>📧</div>
            <p style={{ color: "#4ade80", fontWeight: 600, marginBottom: "0.4rem" }}>Reset link sent!</p>
            <p style={{ fontSize: "0.82rem", color: "#a0a0aa" }}>Check your email <strong style={{ color: "#f5f3ff" }}>{email}</strong> and click the link to reset your password.</p>
          </div>
        ) : (
          <>
            {error && (
              <div style={{ padding: "0.85rem", background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.25)", borderRadius: 10, color: "#f87171", fontSize: "0.83rem", marginBottom: "1.25rem" }}>
                ❌ {error}
              </div>
            )}

            <div style={{ marginBottom: "1.25rem" }}>
              <label style={{ fontSize: "0.78rem", color: "#6b6b75", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSubmit()}
                placeholder="you@example.com"
                style={{ width: "100%", padding: "0.75rem 1rem", background: "#0d0d0d", border: "1px solid #232323", borderRadius: 10, color: "#f5f3ff", fontSize: "0.88rem", outline: "none" }}
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading || !email}
              style={{ width: "100%", padding: "0.85rem", borderRadius: 10, border: "none", background: loading || !email ? "#2a2a2a" : "#7c5cff", color: loading || !email ? "#6b6b75" : "#fff", fontSize: "0.9rem", fontWeight: 700, cursor: loading || !email ? "not-allowed" : "pointer" }}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

            <div style={{ textAlign: "center", marginTop: "1.25rem" }}>
              <a href="/auth/login" style={{ fontSize: "0.82rem", color: "#7c5cff", textDecoration: "none" }}>← Back to Login</a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
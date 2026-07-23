"use client";
import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleReset = async () => {
    setError("");
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
      setTimeout(() => router.push("/home"), 2500);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: 420, background: "#131313", border: "1px solid #232323", borderRadius: 16, padding: "2.5rem" }}>

        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🔒</div>
          <h1 style={{ fontSize: "1.4rem", fontWeight: 700, color: "#f5f3ff", marginBottom: "0.4rem" }}>Set New Password</h1>
          <p style={{ fontSize: "0.85rem", color: "#6b6b75" }}>Choose a strong password for your account</p>
        </div>

        {success ? (
          <div style={{ textAlign: "center", padding: "1.5rem", background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.2)", borderRadius: 12 }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>✅</div>
            <p style={{ color: "#4ade80", fontWeight: 600, marginBottom: "0.4rem" }}>Password updated!</p>
            <p style={{ fontSize: "0.82rem", color: "#a0a0aa" }}>Redirecting you to the app...</p>
          </div>
        ) : (
          <>
            {error && (
              <div style={{ padding: "0.85rem", background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.25)", borderRadius: 10, color: "#f87171", fontSize: "0.83rem", marginBottom: "1.25rem" }}>
                ❌ {error}
              </div>
            )}

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.78rem", color: "#6b6b75", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>New Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                style={{ width: "100%", padding: "0.75rem 1rem", background: "#0d0d0d", border: "1px solid #232323", borderRadius: 10, color: "#f5f3ff", fontSize: "0.88rem", outline: "none" }}
              />
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ fontSize: "0.78rem", color: "#6b6b75", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}>Confirm Password</label>
              <input
                type="password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleReset()}
                placeholder="Re-enter password"
                style={{ width: "100%", padding: "0.75rem 1rem", background: "#0d0d0d", border: "1px solid #232323", borderRadius: 10, color: "#f5f3ff", fontSize: "0.88rem", outline: "none" }}
              />
            </div>

            <button
              onClick={handleReset}
              disabled={loading || !password || !confirm}
              style={{ width: "100%", padding: "0.85rem", borderRadius: 10, border: "none", background: loading || !password || !confirm ? "#2a2a2a" : "#7c5cff", color: loading || !password || !confirm ? "#6b6b75" : "#fff", fontSize: "0.9rem", fontWeight: 700, cursor: "pointer" }}
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
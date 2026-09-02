"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import {
  FileSearch, Briefcase, Mail, BarChart3,
  Home, User, LogOut, ChevronDown, Menu, X
} from "lucide-react";

interface AppShellProps {
  children: React.ReactNode;
  name: string | null;
  email: string | null;
}

const navItems = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/resume", label: "Resume Analyzer", icon: FileSearch },
  { href: "/jobs", label: "Job Finder", icon: Briefcase },
  { href: "/email", label: "Email Generator", icon: Mail },
  { href: "/dashboard", label: "Market Dashboard", icon: BarChart3 },
];

export function AppShell({ children, name, email }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const initials = name
    ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", display: "flex", flexDirection: "column" }}>

      {/* ── HEADER ─────────────────────────────────────────── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "rgba(10,10,10,0.95)", backdropFilter: "blur(14px)",
        borderBottom: "1px solid #1f1f1f",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 1.5rem", height: 56, gap: "1rem",
      }}>

        {/* Logo */}
        <Link href="/home" style={{ display: "flex", alignItems: "center", gap: "0.6rem", textDecoration: "none", flexShrink: 0 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: "linear-gradient(135deg, #1a1530, #2d1f4d)",
            border: "1.5px solid #7c5cff",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 0 10px rgba(124,92,255,0.25)",
          }}>
            <span style={{ fontSize: "0.68rem", fontWeight: 900, color: "#a78bfa", fontFamily: "monospace" }}>AI</span>
          </div>
          <span style={{ fontSize: "0.92rem", fontWeight: 800, color: "#f5f3ff", letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
            Career Platform
          </span>
        </Link>

        {/* Desktop Nav — center */}
        <nav style={{ display: "flex", gap: "0.15rem", alignItems: "center", flex: 1, justifyContent: "center" }}>
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} style={{
                display: "flex", alignItems: "center", gap: "0.35rem",
                padding: "0.4rem 0.75rem", borderRadius: 8,
                fontSize: "0.8rem", fontWeight: active ? 600 : 400,
                color: active ? "#a78bfa" : "#6b6b75",
                background: active ? "rgba(124,92,255,0.1)" : "transparent",
                textDecoration: "none", transition: "all 0.15s", whiteSpace: "nowrap",
              }}>
                <Icon size={13} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right — Auth */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexShrink: 0 }}>
          {name ? (
            <div style={{ position: "relative" }}>
              <button onClick={() => setUserMenuOpen(v => !v)} style={{
                display: "flex", alignItems: "center", gap: "0.45rem",
                padding: "0.32rem 0.7rem 0.32rem 0.35rem",
                borderRadius: 20, border: "1px solid #2a2a2a",
                background: "#1a1a1a", cursor: "pointer",
              }}>
                <div style={{
                  width: 24, height: 24, borderRadius: "50%",
                  background: "linear-gradient(135deg, #7c5cff, #a78bfa)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.62rem", fontWeight: 800, color: "#fff",
                }}>{initials}</div>
                <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#f5f3ff" }}>{name.split(" ")[0]}</span>
                <ChevronDown size={12} color="#6b6b75" />
              </button>

              {userMenuOpen && (
                <>
                  <div onClick={() => setUserMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 40 }} />
                  <div style={{
                    position: "absolute", top: "calc(100% + 8px)", right: 0,
                    width: 210, background: "#131313", border: "1px solid #232323",
                    borderRadius: 12, overflow: "hidden", zIndex: 50,
                    boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
                  }}>
                    <div style={{ padding: "0.75rem 1rem", borderBottom: "1px solid #1f1f1f" }}>
                      <div style={{ fontSize: "0.83rem", fontWeight: 600, color: "#f5f3ff" }}>{name}</div>
                      <div style={{ fontSize: "0.7rem", color: "#6b6b75", marginTop: "0.1rem" }}>{email}</div>
                    </div>
                    <Link href="/profile" onClick={() => setUserMenuOpen(false)} style={{
                      display: "flex", alignItems: "center", gap: "0.6rem",
                      padding: "0.7rem 1rem", fontSize: "0.82rem", color: "#a0a0aa",
                      textDecoration: "none",
                    }}>
                      <User size={14} /> My Profile
                    </Link>
                    <button onClick={handleSignOut} style={{
                      width: "100%", display: "flex", alignItems: "center", gap: "0.6rem",
                      padding: "0.7rem 1rem", fontSize: "0.82rem", color: "#f87171",
                      background: "transparent", border: "none", cursor: "pointer", textAlign: "left",
                    }}>
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Link href="/login" style={{
                padding: "0.4rem 1rem", borderRadius: 20,
                border: "1px solid #2a2a2a", background: "transparent",
                fontSize: "0.8rem", fontWeight: 600, color: "#a0a0aa",
                textDecoration: "none",
              }}>Sign In</Link>
              <Link href="/login?tab=signup" style={{
                padding: "0.4rem 1rem", borderRadius: 20,
                border: "none", background: "#7c5cff",
                fontSize: "0.8rem", fontWeight: 700, color: "#fff",
                textDecoration: "none",
              }}>Get Started</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(v => !v)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#6b6b75", display: "none" }}
            id="mobile-menu-btn"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div style={{
          position: "fixed", top: 56, left: 0, right: 0, zIndex: 90,
          background: "#0d0d0d", borderBottom: "1px solid #1f1f1f",
          padding: "0.75rem",
        }}>
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={() => setMobileMenuOpen(false)} style={{
              display: "flex", alignItems: "center", gap: "0.75rem",
              padding: "0.7rem 1rem", borderRadius: 10,
              fontSize: "0.88rem", fontWeight: pathname === href ? 600 : 400,
              color: pathname === href ? "#a78bfa" : "#6b6b75",
              background: pathname === href ? "rgba(124,92,255,0.1)" : "transparent",
              textDecoration: "none", marginBottom: "0.2rem",
            }}>
              <Icon size={16} /> {label}
            </Link>
          ))}
        </div>
      )}

      {/* ── MAIN CONTENT — no sidebar ──────────────────────── */}
      <main style={{ flex: 1, maxWidth: 1100, width: "100%", margin: "0 auto", padding: "2rem 1.5rem" }}>
        {children}
      </main>

      <style>{`
        @media (max-width: 768px) {
          #mobile-menu-btn { display: flex !important; }
          nav { display: none !important; }
        }
      `}</style>
    </div>
  );
}
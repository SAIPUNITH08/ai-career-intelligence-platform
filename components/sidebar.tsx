"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const PAGES = [
  { slug: "home", href: "/home", label: "Home", icon: "🏠", description: "Overview" },
  { slug: "resume", href: "/resume", label: "Resume Analyzer", icon: "📄", description: "ATS scoring" },
  { slug: "jobs", href: "/jobs", label: "Job Scraper", icon: "🔍", description: "Live jobs" },
  { slug: "email", href: "/email", label: "Email Generator", icon: "✉️", description: "Outreach" },
  { slug: "dashboard", href: "/dashboard", label: "Dashboard", icon: "📊", description: "Market trends" },
];

export function Sidebar({
  name,
  email,
  onNavigate,
  onClose,
}: {
  name: string;
  email: string;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const avatar = (name?.[0] || "U").toUpperCase();

  async function handleSignOut() {
    await supabase.auth.signOut();
    setConfirmOpen(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="w-[260px] shrink-0 h-full bg-[#0f1115] border-r border-white/8 p-4 flex flex-col overflow-y-auto">
      <div className="flex items-center gap-3 pb-5 mb-4 border-b border-white/8 px-1">
        <div className="w-[52px] h-[52px] rounded-2xl gradient-brand grid place-items-center text-gray-900 shadow-[0_0_24px_rgba(184,255,61,.22)]">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            <path d="M2 13h20" />
          </svg>
        </div>
        <div className="flex-1">
          <div className="text-gray-50 font-extrabold leading-tight">AI Career</div>
          <div className="text-[11px] font-bold tracking-widest uppercase text-gray-500 mt-0.5">Platform</div>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden text-gray-500 hover:text-gray-200 p-1" aria-label="Close menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {PAGES.map((item) => {
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.slug}
              href={item.href}
              onClick={onNavigate}
              className={
                "flex items-center gap-3 px-3.5 py-3 rounded-lg transition " +
                (active
                  ? "bg-lime/15 border border-lime/10"
                  : "border border-transparent hover:bg-white/5 hover:border-white/8")
              }
            >
              <span className="w-5 text-center text-base">{item.icon}</span>
              <span className="flex flex-col gap-0.5">
                <span className={"text-sm leading-tight " + (active ? "text-lime font-extrabold" : "text-gray-400 font-medium")}>
                  {item.label}
                </span>
                <span className={"text-xs " + (active ? "text-lime/60" : "text-gray-600")}>{item.description}</span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div>
        <hr className="border-white/8 my-3" />
        <Link
          href="/profile"
          onClick={onNavigate}
          className="w-full flex items-center gap-3 px-3.5 py-3 rounded-lg bg-white/[0.04] border border-white/8 hover:border-white/20 hover:bg-white/[0.07] transition"
        >
          <div className="w-[34px] h-[34px] rounded-full shrink-0 grid place-items-center text-white font-bold text-sm bg-gradient-to-br from-violet to-violet-light">
            {avatar}
          </div>
          <div className="min-w-0">
            <div className="text-gray-200 text-sm font-semibold leading-tight truncate">{name}</div>
            <div className="text-gray-400 text-xs truncate max-w-[155px]">{email}</div>
          </div>
        </Link>
        <Button variant="danger" full className="mt-2" onClick={() => setConfirmOpen(true)}>
          🚪 Sign Out
        </Button>
        <div className="text-gray-700 text-xs px-1 pt-2">Career tools powered by AI</div>
      </div>

      <Dialog open={confirmOpen}>
        <div className="w-16 h-16 rounded-full bg-orange-50 grid place-items-center mx-auto mb-4">
          <span className="text-3xl">↪️</span>
        </div>
        <div className="text-gray-900 text-lg font-extrabold mb-1">Confirm Logout</div>
        <div className="text-gray-500 text-sm mb-7 leading-relaxed">Are you sure you want to log out?</div>
        <div className="flex gap-3">
          <button
            onClick={() => setConfirmOpen(false)}
            className="flex-1 py-2.5 rounded-lg border-[1.5px] border-gray-200 text-gray-700 text-sm font-semibold hover:border-gray-300 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSignOut}
            className="flex-1 py-2.5 rounded-lg bg-orange-500 text-white text-sm font-bold hover:bg-orange-600"
          >
            Logout
          </button>
        </div>
      </Dialog>
    </aside>
  );
}
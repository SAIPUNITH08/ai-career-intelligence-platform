"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/sidebar";

export function AppShell({
  name,
  email,
  children,
}: {
  name: string;
  email: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the drawer automatically whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen">
      {/* Mobile top bar — hidden on lg+ where the static sidebar is visible */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center gap-3 px-4 py-3 bg-[#0f1115] border-b border-white/8">
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="text-gray-300 hover:text-white p-1.5 -ml-1.5"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
          </svg>
        </button>
        <div className="w-7 h-7 rounded-lg gradient-brand grid place-items-center text-gray-900 shrink-0">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            <path d="M2 13h20" />
          </svg>
        </div>
        <span className="text-gray-100 font-extrabold text-sm">AI Career</span>
      </header>

      <div className="flex">
        {/* Backdrop for the mobile drawer */}
        {open && (
          <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />
        )}

        {/* Sidebar: slide-in drawer on mobile, static column on lg+ */}
        <div
          className={
            "fixed lg:sticky inset-y-0 lg:top-0 left-0 z-50 h-screen transition-transform duration-200 ease-out lg:translate-x-0 " +
            (open ? "translate-x-0 shadow-2xl" : "-translate-x-full")
          }
        >
          <Sidebar name={name} email={email} onNavigate={() => setOpen(false)} onClose={() => setOpen(false)} />
        </div>

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="max-w-[1200px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
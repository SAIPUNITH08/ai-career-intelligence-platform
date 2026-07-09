"use client";
import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function Dialog({
  open,
  children,
  onClose,
  align = "center",
}: {
  open: boolean;
  children: ReactNode;
  onClose?: () => void;
  align?: "center" | "left";
}) {
  // Mount check: document.body isn't available during SSR, and portalling
  // before hydration would cause a mismatch — so we wait for the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9998] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/55" onClick={onClose} />
      <div
        className={
          "relative z-[9999] bg-white rounded-2xl w-[420px] max-w-[90vw] p-8 shadow-2xl " +
          (align === "center" ? "text-center" : "text-left")
        }
      >
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg leading-none"
          >
            ✕
          </button>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}
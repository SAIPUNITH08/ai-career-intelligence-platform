import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  full?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "secondary", full, ...props }, ref) => {
    const base =
      "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold px-4 py-2.5 transition disabled:opacity-50 disabled:cursor-not-allowed";
    const variants: Record<string, string> = {
      // primary: "gradient-brand text-gray-900 hover:brightness-105",
      primary: "gradient-brand text-white hover:opacity-90",
      secondary: "bg-white/5 border border-white/10 text-gray-200 hover:bg-white/10",
      ghost: "bg-transparent text-muted hover:text-gray-200",
      danger: "bg-transparent border border-white/10 text-muted hover:border-red-500 hover:text-red-500 hover:bg-red-500/10",
    };
    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], full && "w-full", className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

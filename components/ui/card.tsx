import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("bg-panel border border-white/8 rounded-xl p-4 sm:p-6", className)}
      {...props}
    />
  );
}
import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("bg-panel border border-white/8 rounded-xl p-6", className)}
      {...props}
    />
  );
}

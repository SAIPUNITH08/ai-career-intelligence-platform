import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-violet/15 text-violet-light border border-violet/25",
        className
      )}
      {...props}
    />
  );
}

import { InputHTMLAttributes, forwardRef } from "react";

export const Slider = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      type="range"
      className="w-full accent-lime h-2"
      {...props}
    />
  )
);
Slider.displayName = "Slider";

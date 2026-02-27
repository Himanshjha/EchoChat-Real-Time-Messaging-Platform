import * as React from "react";
import { cn } from "@/lib/utils";

function Input({
  className,
  type,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // base
        "h-10 w-full rounded-md border px-3 text-sm outline-none transition-all",

        // colors (FIXED VISIBILITY)
        "bg-white text-gray-900 placeholder:text-gray-400 border-gray-300",

        // focus
        "focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20",

        // disabled
        "disabled:opacity-50 disabled:cursor-not-allowed",

        // file input support
        "file:border-0 file:bg-transparent file:text-sm",

        className
      )}
      {...props}
    />
  );
}

export { Input };
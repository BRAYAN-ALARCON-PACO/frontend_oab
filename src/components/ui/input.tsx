import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full rounded-xl border border-marino-900/15 bg-card px-3 py-2 text-sm text-foreground shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-celeste-400 focus-visible:ring-2 focus-visible:ring-celeste-400/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-celeste-400/20",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
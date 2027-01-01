"use client";

import * as React from "react";

import { useCampoContext } from "@/components/shared/campo-context";
import { cn } from "@/lib/utils";

const inputClassName =
  "flex h-11 w-full rounded-xl border border-marino-900/15 bg-card px-3 py-2 text-sm text-foreground shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-celeste-400 focus-visible:ring-2 focus-visible:ring-celeste-400/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/30 dark:border-celeste-400/20";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  function Input({ className, type, id, "aria-describedby": ariaDescribedby, "aria-invalid": ariaInvalid, ...props }, ref) {
    const campo = useCampoContext();
    return (
      <input
        ref={ref}
        type={type}
        id={id ?? campo?.id}
        data-slot="campo-control"
        aria-describedby={ariaDescribedby ?? campo?.describedBy}
        aria-invalid={ariaInvalid ?? (campo?.invalid ? true : undefined)}
        className={cn(inputClassName, className)}
        {...props}
      />
    );
  },
);

export { Input, inputClassName };
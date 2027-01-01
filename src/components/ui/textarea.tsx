"use client";

import * as React from "react";

import { useCampoContext } from "@/components/shared/campo-context";
import { inputClassName } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(function Textarea(
  { className, id, "aria-describedby": ariaDescribedby, "aria-invalid": ariaInvalid, ...props },
  ref,
) {
  const campo = useCampoContext();
  return (
    <textarea
      ref={ref}
      id={id ?? campo?.id}
      data-slot="campo-control"
      aria-describedby={ariaDescribedby ?? campo?.describedBy}
      aria-invalid={ariaInvalid ?? (campo?.invalid ? true : undefined)}
      className={cn(
        inputClassName,
        "min-h-[6.5rem] resize-y py-3",
        className,
      )}
      {...props}
    />
  );
});

export { Textarea };
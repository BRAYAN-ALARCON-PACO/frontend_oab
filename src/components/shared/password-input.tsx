"use client";

import { Eye, EyeOff } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<"input"> & {
    leadingIcon?: React.ReactNode;
    inputClassName?: string;
    wrapClassName?: string;
  }
>(function PasswordInput(
  { className, leadingIcon, inputClassName, wrapClassName, ...props },
  ref,
) {
  const [visible, setVisible] = React.useState(false);

  return (
    <div className={cn("relative", wrapClassName, className)}>
      {leadingIcon ? (
        <span className="pointer-events-none absolute top-1/2 left-3.5 z-10 -translate-y-1/2">
          {leadingIcon}
        </span>
      ) : null}
      <Input
        ref={ref}
        type={visible ? "text" : "password"}
        className={cn(leadingIcon && "pl-11", "pr-11", inputClassName)}
        {...props}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="absolute top-1/2 right-1 size-11 min-h-11 min-w-11 -translate-y-1/2"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        tabIndex={0}
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </Button>
    </div>
  );
});
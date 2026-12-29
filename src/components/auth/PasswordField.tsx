"use client";

import { AlertCircle, Eye, EyeOff } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type PasswordFieldProps = {
  id: string;
  label: string;
  error?: string;
  className?: string;
  leadingIcon?: React.ReactNode;
  inputClassName?: string;
  errorClassName?: string;
  labelClassName?: string;
  inputWrapClassName?: string;
  errorWithIcon?: boolean;
} & React.ComponentProps<"input">;

export function PasswordField({
  id,
  label,
  error,
  className,
  leadingIcon,
  inputClassName,
  errorClassName,
  labelClassName,
  inputWrapClassName,
  errorWithIcon = false,
  ...props
}: PasswordFieldProps) {
  const [visible, setVisible] = React.useState(false);

  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className={labelClassName}>
        {label}
      </Label>
      <div className={cn("relative", inputWrapClassName)}>
        {leadingIcon ? (
          <span className="login-input-icon-slot pointer-events-none absolute top-1/2 left-3.5 z-10 -translate-y-1/2">
            {leadingIcon}
          </span>
        ) : null}
        <Input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={props.autoComplete}
          aria-invalid={!!error}
          className={cn(leadingIcon && "pl-11", "pr-11", inputClassName)}
          {...props}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute top-1/2 right-1 size-9 -translate-y-1/2"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </Button>
      </div>
      {error ? (
        <p
          role="alert"
          className={cn(
            "text-xs text-red-600 dark:text-red-400",
            errorWithIcon && "flex items-start gap-1.5",
            errorClassName,
          )}
        >
          {errorWithIcon ? (
            <>
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>{error}</span>
            </>
          ) : (
            error
          )}
        </p>
      ) : null}
    </div>
  );
}
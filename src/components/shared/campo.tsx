"use client";

import { AlertCircle } from "lucide-react";
import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  type ReactElement,
  type ReactNode,
} from "react";

import { Label } from "@/components/ui/label";
import { CampoContext } from "@/components/shared/campo-context";
import { cn } from "@/lib/utils";

export function Campo({
  etiqueta,
  htmlFor,
  requerido,
  opcional,
  ayuda,
  error,
  className,
  children,
}: {
  etiqueta: string;
  htmlFor?: string;
  requerido?: boolean;
  opcional?: boolean;
  ayuda?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  const autoId = useId();
  const id = htmlFor ?? autoId.replace(/:/g, "");
  const ayudaId = ayuda ? `${id}-ayuda` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy =
    [ayudaId, errorId].filter(Boolean).join(" ") || undefined;
  const invalid = Boolean(error);

  const child = Children.only(children);
  const control =
    isValidElement(child) && typeof child.type !== "string"
      ? cloneElement(child as ReactElement<{ id?: string }>, {
          id,
        })
      : child;

  return (
    <CampoContext.Provider value={{ id, describedBy, invalid }}>
      <div className={cn("space-y-1.5", className)}>
        <Label htmlFor={id} className="text-sm font-medium text-foreground">
          {etiqueta}
          {requerido ? (
            <span className="text-destructive" aria-hidden>
              {" "}
              *
            </span>
          ) : null}
          {opcional ? (
            <span className="font-normal text-muted-foreground"> (opcional)</span>
          ) : null}
        </Label>
        {control}
        {ayuda ? (
          <p id={ayudaId} className="text-sm text-muted-foreground">
            {ayuda}
          </p>
        ) : null}
        {error ? (
          <p
            id={errorId}
            role="alert"
            className="flex items-start gap-1.5 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    </CampoContext.Provider>
  );
}
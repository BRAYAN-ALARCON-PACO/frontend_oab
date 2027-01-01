"use client";

import { AlertTriangle } from "lucide-react";
import { useId, useRef } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  variante?: "normal" | "destructiva";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  variante = "normal",
  loading,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const baseId = useId();
  const titleId = `${baseId}-confirm-title`;
  const descId = `${baseId}-confirm-desc`;
  const cancelRef = useRef<HTMLButtonElement>(null);
  const destructiva = variante === "destructiva";

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-marino-950/50 backdrop-blur-[2px]" />
        <DialogPrimitive.Content
          aria-labelledby={titleId}
          aria-describedby={descId}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            cancelRef.current?.focus();
          }}
          className={cn(
            "fixed top-[50%] left-[50%] z-[60] w-[calc(100%-2rem)] max-w-md translate-x-[-50%] translate-y-[-50%] rounded-2xl border border-border bg-card p-5 shadow-xl",
            "max-sm:top-auto max-sm:right-0 max-sm:bottom-0 max-sm:left-0 max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:rounded-t-2xl",
          )}
        >
          {destructiva ? (
            <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="size-5" aria-hidden />
            </div>
          ) : null}
          <DialogPrimitive.Title id={titleId} className="text-lg font-semibold">
            {title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description
            id={descId}
            className="mt-2 text-sm text-muted-foreground"
          >
            {description}
          </DialogPrimitive.Description>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
            <Button
              ref={cancelRef}
              type="button"
              variant="secondary"
              onClick={onCancel}
              disabled={loading}
              className="min-h-11 w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant={destructiva ? "destructive" : "default"}
              onClick={onConfirm}
              loading={loading}
              className="min-h-11 w-full sm:w-auto"
            >
              {confirmLabel}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
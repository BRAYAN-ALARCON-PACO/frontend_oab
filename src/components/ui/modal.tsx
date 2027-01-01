"use client";

import { X } from "lucide-react";
import * as React from "react";
import { useId, useState } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  descripcion?: string;
  children: React.ReactNode;
  pie?: React.ReactNode;
  className?: string;
  wide?: boolean;
  confirmarCierre?: boolean;
};

export function Modal({
  open,
  onClose,
  title,
  descripcion,
  children,
  pie,
  className,
  wide,
  confirmarCierre,
}: ModalProps) {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descId = `${baseId}-desc`;
  const [confirmDescartar, setConfirmDescartar] = useState(false);

  const intentarCerrar = () => {
    if (confirmarCierre) {
      setConfirmDescartar(true);
      return;
    }
    onClose();
  };

  const descripcionNode = descripcion ?? (
    <span className="sr-only">Ventana de diálogo: {title}</span>
  );

  return (
    <>
      <DialogPrimitive.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) intentarCerrar();
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-marino-950/50 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <DialogPrimitive.Content
            aria-labelledby={titleId}
            aria-describedby={descId}
            className={cn(
              "fixed z-50 flex w-[calc(100%-2rem)] max-h-[90dvh] flex-col border border-border bg-card shadow-xl data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
              "top-[50%] left-[50%] max-h-[90vh] translate-x-[-50%] translate-y-[-50%] rounded-2xl",
              "max-sm:top-auto max-sm:right-0 max-sm:bottom-0 max-sm:left-0 max-sm:h-[max(100dvh,100%)] max-sm:max-h-dvh max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:rounded-t-2xl",
              wide ? "max-w-3xl" : "max-w-lg",
              className,
            )}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-border/70 px-5 py-4">
              <div className="min-w-0 pr-2">
                <DialogPrimitive.Title id={titleId} className="text-lg font-semibold">
                  {title}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description
                  id={descId}
                  className={cn(
                    descripcion ? "mt-1 text-sm text-muted-foreground" : "sr-only",
                  )}
                >
                  {descripcionNode}
                </DialogPrimitive.Description>
              </div>
              <DialogPrimitive.Close asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11 shrink-0"
                  aria-label="Cerrar"
                  onClick={(e) => {
                    e.preventDefault();
                    intentarCerrar();
                  }}
                >
                  <X className="size-4" />
                </Button>
              </DialogPrimitive.Close>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
            {pie ? (
              <div className="shrink-0 border-t border-border/70 bg-card px-5 py-4">
                {pie}
              </div>
            ) : null}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      <ConfirmDialog
        open={confirmDescartar}
        title="¿Descartar los cambios?"
        description="Los datos que escribiste no se guardarán."
        confirmLabel="Descartar"
        variante="destructiva"
        onConfirm={() => {
          setConfirmDescartar(false);
          onClose();
        }}
        onCancel={() => setConfirmDescartar(false)}
      />
    </>
  );
}
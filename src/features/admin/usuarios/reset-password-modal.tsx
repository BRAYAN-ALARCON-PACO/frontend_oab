"use client";

import { Copy } from "lucide-react";
import { avisos } from "@/lib/avisos";

import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

type ResetPasswordModalProps = {
  open: boolean;
  passwordTemporal: string | null;
  onClose: () => void;
};

export function ResetPasswordModal({
  open,
  passwordTemporal,
  onClose,
}: ResetPasswordModalProps) {
  const copiar = async () => {
    if (!passwordTemporal) return;
    try {
      await navigator.clipboard.writeText(passwordTemporal);
      avisos.exito("Copiado al portapapeles");
    } catch {
      avisos.error("No se pudo copiar");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Contraseña temporal">
      <p className="text-sm text-muted-foreground">
        Guarde esta contraseña ahora. No se volverá a mostrar. El usuario deberá
        cambiarla en su próximo ingreso.
      </p>
      <div className="mt-4 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3 font-mono text-lg tracking-wide">
        {passwordTemporal}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cerrar
        </Button>
        <Button type="button" onClick={() => void copiar()}>
          <Copy className="size-4" />
          Copiar al portapapeles
        </Button>
      </div>
    </Modal>
  );
}
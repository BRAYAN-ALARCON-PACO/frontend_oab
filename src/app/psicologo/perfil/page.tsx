"use client";

import { useAuthStore } from "@/stores/auth.store";
import { nombreCompleto } from "@/lib/usuario-display";

export default function PsicologoPerfilPage() {
  const usuario = useAuthStore((s) => s.usuario);

  if (!usuario?.psicologo) {
    return (
      <p className="text-sm text-muted-foreground">No hay datos de perfil.</p>
    );
  }

  return (
    <div className="max-w-lg space-y-3 rounded-2xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold">{nombreCompleto(usuario)}</h2>
      <p className="text-sm text-muted-foreground">@{usuario.username}</p>
      <p className="text-sm">
        <span className="font-medium">Especialidad:</span>{" "}
        {usuario.psicologo.especialidad}
      </p>
    </div>
  );
}
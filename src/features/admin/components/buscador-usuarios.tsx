"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

import { AvatarUsuario } from "@/components/layout/avatar-usuario";
import { BuscadorGlobal } from "@/components/layout/buscador-global";
import { API_ROUTES } from "@/constants/api";
import { resultadosBusquedaUsuariosSchema } from "@/schemas/busqueda.schema";
import { api } from "@/services/api";
import { cn } from "@/lib/utils";

type ItemUsuario = {
  idUsuario: number;
  nombre: string;
  paterno: string;
  materno: string | null;
  username: string;
  rol: string | null;
  estado?: boolean;
};

export function BuscadorUsuarios({ className }: { className?: string }) {
  const router = useRouter();

  const buscar = useCallback(
    async (termino: string, signal: AbortSignal) => {
      const { data } = await api.get<unknown>(
        API_ROUTES.usuario.buscar(termino, 8),
        { signal },
      );
      return resultadosBusquedaUsuariosSchema.parse(data);
    },
    [],
  );

  return (
    <BuscadorGlobal<ItemUsuario>
      className={cn("w-full min-w-[12rem] max-w-md sm:w-72", className)}
      placeholder="Buscar persona por nombre, usuario o CI…"
      ejemploAyuda="Pérez, mperez, 1234567"
      ariaLabel="Buscar usuarios del colegio"
      buscar={buscar}
      getKey={(u) => u.idUsuario}
      onSeleccionar={(u) => {
        const q = encodeURIComponent(
          [u.paterno, u.materno, u.nombre].filter(Boolean).join(" "),
        );
        router.push(`/admin/usuarios?q=${q}&ref=${u.idUsuario}`);
      }}
      renderOpcion={(u) => {
        const nombre = [u.paterno, u.materno, u.nombre].filter(Boolean).join(" ");
        const activo = u.estado !== false;
        return (
          <div className="flex items-center gap-3">
            <AvatarUsuario
              usuario={{
                idUsuario: u.idUsuario,
                nombre: u.nombre,
                paterno: u.paterno,
              }}
              size="sm"
              soloDecorativo
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{nombre}</span>
              <span className="block truncate text-xs text-muted-foreground sm:text-sm">
                {u.rol ?? "Sin rol"} · {activo ? "Activo" : "Inactivo"}
              </span>
            </span>
          </div>
        );
      }}
    />
  );
}
"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

import { AvatarUsuario } from "@/components/layout/avatar-usuario";
import { BuscadorGlobal } from "@/components/layout/buscador-global";
import { API_ROUTES } from "@/constants/api";
import { resultadosBusquedaEstudiantesSchema } from "@/schemas/busqueda.schema";
import { api } from "@/services/api";
import { cn } from "@/lib/utils";

type ItemEst = {
  idUsuarioEstudiante: number;
  nombre: string;
  paterno: string;
  materno: string | null;
  idGrado: number;
  idParalelo: number;
  grado: string;
  paralelo: string;
};

export function BuscadorEstudiantes({ className }: { className?: string }) {
  const router = useRouter();

  const buscar = useCallback(
    async (termino: string, signal: AbortSignal) => {
      const { data } = await api.get<unknown>(
        API_ROUTES.docente.buscarEstudiantes(termino, 8),
        { signal },
      );
      return resultadosBusquedaEstudiantesSchema.parse(data);
    },
    [],
  );

  return (
    <BuscadorGlobal<ItemEst>
      className={cn("w-full min-w-[12rem] max-w-md sm:w-72", className)}
      placeholder="Buscar estudiante de mis cursos…"
      textoAyuda="Escribe al menos 2 letras del nombre o apellido"
      ejemploAyuda="Ana Pérez"
      ariaLabel="Buscar estudiantes de mis cursos"
      buscar={buscar}
      getKey={(e) => e.idUsuarioEstudiante}
      onSeleccionar={(e) => {
        router.push(
          `/docente/cursos?vista=estudiantes&curso=${e.idGrado}-${e.idParalelo}&ref=${e.idUsuarioEstudiante}`,
        );
      }}
      renderOpcion={(e, activa) => {
        const nombre = [e.nombre, e.paterno, e.materno].filter(Boolean).join(" ");
        return (
          <div className="flex items-center gap-3">
            <AvatarUsuario
              usuario={{
                idUsuario: e.idUsuarioEstudiante,
                nombre: e.nombre,
                paterno: e.paterno,
              }}
              size="sm"
              soloDecorativo
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{nombre}</span>
              <span className="block truncate text-xs text-muted-foreground sm:text-sm">
                {e.grado} {e.paralelo}
                {activa ? (
                  <span className="ml-2 text-foreground">↵</span>
                ) : null}
              </span>
            </span>
          </div>
        );
      }}
    />
  );
}
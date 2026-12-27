"use client";

import { ROLES, type NombreRol } from "@/constants/roles";
import { BuscadorUsuarios } from "@/features/admin/components/buscador-usuarios";
import { IndicadorNivel } from "@/features/admin/components/indicador-nivel";
import { BuscadorEstudiantes } from "@/features/docente/components/buscador-estudiantes";
import { FiltroCursoDocente } from "@/features/docente/components/filtro-curso-docente";
import { SelectorEstudiante } from "@/features/tutor/components/selector-estudiante";
import { useAdminContextoSync } from "@/hooks/use-admin-contexto-sync";
import { useContextoDocente } from "@/hooks/use-contexto-docente";

export function PanelRolTopbar({ rol }: { rol: NombreRol }) {
  if (rol === ROLES.ADMINISTRADOR) {
    return <AdminTopbar />;
  }
  if (rol === ROLES.DOCENTE) {
    return <DocenteTopbar />;
  }
  if (rol === ROLES.TUTOR) {
    return (
      <div className="flex w-full min-w-0 items-center gap-2">
        <SelectorEstudiante />
      </div>
    );
  }
  return null;
}

function AdminTopbar() {
  useAdminContextoSync();
  return (
    <div className="flex w-full min-w-0 flex-wrap items-center justify-end gap-2 lg:justify-start">
      <IndicadorNivel />
      <BuscadorUsuarios className="w-full min-w-[10rem] max-w-xs sm:w-auto" />
    </div>
  );
}

function DocenteTopbar() {
  useContextoDocente();
  return (
    <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:justify-end lg:justify-start">
      <FiltroCursoDocente />
      <BuscadorEstudiantes className="w-full min-w-[10rem] max-w-xs sm:ml-auto sm:w-auto lg:ml-0" />
    </div>
  );
}
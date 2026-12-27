"use client";

import type { ReactNode } from "react";

import { PanelShell } from "@/components/layout/panel-shell";
import { ROLES } from "@/constants/roles";

export function AdminShell({
  children,
  titulo,
}: {
  children: ReactNode;
  titulo?: string;
}) {
  return (
    <PanelShell
      rol={ROLES.ADMINISTRADOR}
      titulo={titulo}
      tituloPorDefecto="Administración"
    >
      {children}
    </PanelShell>
  );
}
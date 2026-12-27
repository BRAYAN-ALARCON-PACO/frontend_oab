"use client";

import type { ReactNode } from "react";

import { PanelShell } from "@/components/layout/panel-shell";
import type { NombreRol } from "@/constants/roles";

export function DashboardShell({
  rol,
  titulo,
  children,
}: {
  rol: NombreRol;
  titulo?: string;
  children: ReactNode;
}) {
  return (
    <PanelShell rol={rol} titulo={titulo} tituloPorDefecto="Panel">
      {children}
    </PanelShell>
  );
}
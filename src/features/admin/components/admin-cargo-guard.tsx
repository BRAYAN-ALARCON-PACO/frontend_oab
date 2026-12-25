"use client";

import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { puedeVer, type Cargo } from "@/features/admin/lib/cargos";
import { useAuthStore } from "@/stores/auth.store";

export function AdminCargoGuard({
  cargos,
  children,
}: {
  cargos?: Cargo[];
  children: ReactNode;
}) {
  const usuario = useAuthStore((s) => s.usuario);
  if (!puedeVer(cargos, usuario)) {
    notFound();
  }
  return children;
}
"use client";

import { notFound } from "next/navigation";

import { TutorPermisosPanel } from "@/features/tutor/components/tutor-permisos-panel";
import { parseIdEstudianteRuta } from "@/features/tutor/lib/parse-id-estudiante";

export function TutorPermisosPanelCliente({ idParam }: { idParam: string }) {
  const id = parseIdEstudianteRuta(idParam);
  if (!id) notFound();
  return <TutorPermisosPanel idEstudiante={id} />;
}
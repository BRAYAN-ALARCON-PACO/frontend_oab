"use client";

import { notFound } from "next/navigation";

import { TutorNotasPanel } from "@/features/tutor/components/tutor-notas-panel";
import { parseIdEstudianteRuta } from "@/features/tutor/lib/parse-id-estudiante";

export function TutorNotasPanelCliente({ idParam }: { idParam: string }) {
  const id = parseIdEstudianteRuta(idParam);
  if (!id) notFound();
  return <TutorNotasPanel idEstudiante={id} />;
}
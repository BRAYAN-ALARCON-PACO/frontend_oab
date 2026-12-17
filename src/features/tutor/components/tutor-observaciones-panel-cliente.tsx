"use client";

import { notFound } from "next/navigation";

import { TutorObservacionesPanel } from "@/features/tutor/components/tutor-observaciones-panel";
import { parseIdEstudianteRuta } from "@/features/tutor/lib/parse-id-estudiante";

export function TutorObservacionesPanelCliente({ idParam }: { idParam: string }) {
  const id = parseIdEstudianteRuta(idParam);
  if (!id) notFound();
  return <TutorObservacionesPanel idEstudiante={id} />;
}
"use client";

import { notFound } from "next/navigation";

import { TutorAsistenciaPanel } from "@/features/tutor/components/tutor-asistencia-panel";
import { parseIdEstudianteRuta } from "@/features/tutor/lib/parse-id-estudiante";

export function TutorAsistenciaPanelCliente({ idParam }: { idParam: string }) {
  const id = parseIdEstudianteRuta(idParam);
  if (!id) notFound();
  return <TutorAsistenciaPanel idEstudiante={id} />;
}
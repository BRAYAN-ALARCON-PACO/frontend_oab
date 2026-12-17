"use client";

import { notFound } from "next/navigation";

import { TutorCitacionesPanel } from "@/features/tutor/components/tutor-citaciones-panel";
import { parseIdEstudianteRuta } from "@/features/tutor/lib/parse-id-estudiante";

export function TutorCitacionesPanelCliente({ idParam }: { idParam: string }) {
  const id = parseIdEstudianteRuta(idParam);
  if (!id) notFound();
  return <TutorCitacionesPanel idEstudiante={id} />;
}
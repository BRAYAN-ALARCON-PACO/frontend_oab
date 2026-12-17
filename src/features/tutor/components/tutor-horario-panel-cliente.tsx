"use client";

import { notFound } from "next/navigation";

import { TutorHorarioPanel } from "@/features/tutor/components/tutor-horario-panel";
import { parseIdEstudianteRuta } from "@/features/tutor/lib/parse-id-estudiante";

export function TutorHorarioPanelCliente({ idParam }: { idParam: string }) {
  const id = parseIdEstudianteRuta(idParam);
  if (!id) notFound();
  return <TutorHorarioPanel idEstudiante={id} />;
}
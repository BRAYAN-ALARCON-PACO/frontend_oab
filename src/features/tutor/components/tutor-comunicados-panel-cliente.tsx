"use client";

import { notFound } from "next/navigation";

import { TutorComunicadosPanel } from "@/features/tutor/components/tutor-comunicados-panel";
import { parseIdEstudianteRuta } from "@/features/tutor/lib/parse-id-estudiante";

export function TutorComunicadosPanelCliente({ idParam }: { idParam: string }) {
  const id = parseIdEstudianteRuta(idParam);
  if (!id) notFound();
  return <TutorComunicadosPanel idEstudiante={id} />;
}
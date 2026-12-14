"use client";

import { useParams } from "next/navigation";

import { parseIdEstudianteRuta } from "@/features/tutor/lib/parse-id-estudiante";
import { useTutorStore } from "@/stores/tutor.store";

export function useEstudianteActivo() {
  const params = useParams();
  const idParam = params?.idEstudiante;
  const idRuta = parseIdEstudianteRuta(
    typeof idParam === "string" ? idParam : idParam?.[0],
  );
  const estudianteActivo = useTutorStore((s) => s.estudianteActivo);
  const estudiantes = useTutorStore((s) => s.estudiantes);

  const coincide =
    idRuta != null &&
    estudianteActivo != null &&
    estudianteActivo.idEstudiante === idRuta;

  const desdeLista =
    idRuta != null
      ? estudiantes.find((e) => e.idEstudiante === idRuta)
      : undefined;

  return {
    idRuta,
    estudiante: coincide ? estudianteActivo : (desdeLista ?? estudianteActivo),
  };
}
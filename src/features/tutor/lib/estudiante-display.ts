import type { EstudianteSupervisado } from "@/schemas/tutor.schema";

export function nombreCompletoEstudiante(estudiante: EstudianteSupervisado) {
  return [estudiante.nombre, estudiante.paterno, estudiante.materno]
    .filter(Boolean)
    .join(" ");
}

export function nombreCompletoPersona(persona: {
  nombre: string;
  paterno: string;
  materno: string;
}) {
  return [persona.nombre, persona.paterno, persona.materno]
    .filter(Boolean)
    .join(" ");
}

export function etiquetaCursoEstudiante(estudiante: EstudianteSupervisado) {
  const curso = estudiante.curso;
  if (!curso) return null;
  return `${curso.grado} ${curso.paralelo}`;
}
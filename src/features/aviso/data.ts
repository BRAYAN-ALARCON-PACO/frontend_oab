import type { AvisoPublico } from "./types";

const AVISOS_EJEMPLO: readonly AvisoPublico[] = [
  {
    id: "aviso-1",
    titulo: "Inicio del primer trimestre 2026",
    resumen:
      "La gestión escolar comienza el 2 de febrero. Las familias pueden consultar el portal para el paralelo y el turno de cada estudiante.",
    fecha: "2026-01-20",
    fechaLabel: "20/01/2026",
    categoria: "Calendario",
  },
  {
    id: "aviso-2",
    titulo: "Reunión de tutores — primaria",
    resumen:
      "Convocatoria a madres, padres y tutores de primaria. El detalle por paralelo se publicará en el portal. [ejemplo]",
    fecha: "2026-03-04",
    fechaLabel: "04/03/2026",
    categoria: "Comunidad",
  },
  {
    id: "aviso-3",
    titulo: "Orientación vocacional para sexto",
    resumen:
      "Los estudiantes de sexto de secundaria podrán rendir el test vocacional en el portal. El informe se publica cuando el psicólogo lo aprueba.",
    fecha: "2026-04-10",
    fechaLabel: "10/04/2026",
    categoria: "Orientación",
  },
];

export function getAvisosRecientes(limit = 3): AvisoPublico[] {
  return AVISOS_EJEMPLO.slice(0, limit);
}

import { z } from "zod";

const estadoCitacionSchema = z.enum([
  "PROGRAMADA",
  "ASISTIO",
  "NO_ASISTIO",
  "CANCELADO",
]);

const docenteNombreSchema = z.object({
  nombre: z.string(),
  paterno: z.string(),
  materno: z.string(),
});

export const citacionTutorItemSchema = z.object({
  idCitacion: z.number().int().positive(),
  objetivo: z.string(),
  motivo: z.string(),
  fechaEmision: z.string(),
  fechaCita: z.string(),
  estado: estadoCitacionSchema,
  docente: docenteNombreSchema,
});

export const citacionesTutorSchema = z.object({
  items: z.array(citacionTutorItemSchema),
});

export type CitacionTutor = z.infer<typeof citacionTutorItemSchema>;
export type CitacionesTutor = z.infer<typeof citacionesTutorSchema>;
import { z } from "zod";

const docenteNombreSchema = z.object({
  nombre: z.string(),
  paterno: z.string(),
  materno: z.string(),
});

const tipoObservacionSchema = z.enum(["FELICITACION", "LEVE", "GRAVE"]);

export const observacionTutorItemSchema = z.object({
  idObservacion: z.number().int().positive(),
  fecha: z.string(),
  tipo: tipoObservacionSchema,
  motivo: z.string(),
  descripcion: z.string(),
  materia: z.object({
    idMateria: z.number().int().positive(),
    nombre: z.string(),
  }),
  docente: docenteNombreSchema,
});

export const observacionesTutorSchema = z.object({
  materias: z.array(
    z.object({
      idMateria: z.number().int().positive(),
      nombre: z.string(),
    }),
  ),
  items: z.array(observacionTutorItemSchema),
});

export type TipoObservacionTutor = z.infer<typeof tipoObservacionSchema>;
export type ObservacionesTutor = z.infer<typeof observacionesTutorSchema>;
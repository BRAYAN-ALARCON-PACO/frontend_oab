import { z } from "zod";

const docenteNombreSchema = z.object({
  nombre: z.string(),
  paterno: z.string(),
  materno: z.string(),
});

export const comunicadoTutorItemSchema = z.object({
  idComunicado: z.number().int().positive(),
  titulo: z.string(),
  descripcion: z.string(),
  fechaEvento: z.string(),
  horaEvento: z.string(),
  materia: z.object({
    idMateria: z.number().int().positive(),
    nombre: z.string(),
  }),
  docente: docenteNombreSchema,
});

export const comunicadosTutorSchema = z.object({
  materias: z.array(
    z.object({
      idMateria: z.number().int().positive(),
      nombre: z.string(),
    }),
  ),
  items: z.array(comunicadoTutorItemSchema),
});

export type ComunicadosTutor = z.infer<typeof comunicadosTutorSchema>;
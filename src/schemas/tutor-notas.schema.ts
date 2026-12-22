import { z } from "zod";

import { cursoEstudianteSupervisadoSchema } from "@/schemas/tutor.schema";

const prioridadActividadSchema = z.enum(["ALTA", "MEDIA", "BAJA"]);

export const trimestreNotasTutorSchema = z.object({
  idTrimestre: z.number().int().positive(),
  numero: z.number().int().positive(),
  fechaIni: z.string(),
  fechaFin: z.string(),
  estado: z.boolean(),
});

export const actividadNotaTutorSchema = z.object({
  idActividad: z.number().int().positive(),
  descripcion: z.string(),
  prioridad: prioridadActividadSchema,
  fecha: z.string(),
  puntajeMax: z.number(),
  pesoPorcentaje: z.number(),
  nota: z.number().nullable(),
});

export const categoriaNotaTutorSchema = z.object({
  idCategoria: z.number().int().positive(),
  nombre: z.string(),
  puntajeMax: z.number(),
  aporte: z.number(),
  actividades: z.array(actividadNotaTutorSchema),
});

export const materiaNotaTutorSchema = z.object({
  idMateria: z.number().int().positive(),
  nombre: z.string(),
  notaTrimestre: z.number(),
  categorias: z.array(categoriaNotaTutorSchema),
});

export const notasTutorSchema = z.object({
  curso: cursoEstudianteSupervisadoSchema.nullable(),
  trimestres: z.array(trimestreNotasTutorSchema),
  idTrimestreSeleccionado: z.number().int().positive().nullable(),
  promedioGeneral: z.number().nullable(),
  materiasEvaluadas: z.number().int().nonnegative(),
  materias: z.array(materiaNotaTutorSchema),
});

export type TrimestreNotasTutor = z.infer<typeof trimestreNotasTutorSchema>;
export type ActividadNotaTutor = z.infer<typeof actividadNotaTutorSchema>;
export type CategoriaNotaTutor = z.infer<typeof categoriaNotaTutorSchema>;
export type MateriaNotaTutor = z.infer<typeof materiaNotaTutorSchema>;
export type NotasTutor = z.infer<typeof notasTutorSchema>;
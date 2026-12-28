import { z } from "zod";

const preguntaCatalogoSchema = z.object({
  idPregunta: z.number(),
  enunciado: z.string(),
  esInvertida: z.boolean(),
  orden: z.number(),
  idDimension: z.number(),
});

const dimensionCatalogoSchema = z.object({
  idDimension: z.number(),
  codigo: z.string(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  idTest: z.number(),
  preguntas: z.array(preguntaCatalogoSchema),
});

const testCatalogoSchema = z.object({
  idTest: z.number(),
  nombre: z.string(),
  tipo: z.string(),
  descripcion: z.string().nullable(),
  dimensiones: z.array(dimensionCatalogoSchema),
});

export const catalogoOrientacionSchema = z.object({
  tests: z.array(testCatalogoSchema),
});

export const estadoOrientacionSchema = z.object({
  finalizado: z.boolean(),
  idInforme: z.number().int().positive().optional(),
  estadoInforme: z.string().optional(),
  puedeRepetir: z.boolean().optional(),
});

export const misRespuestasOrientacionSchema = z.object({
  items: z.array(
    z.object({
      idPregunta: z.number(),
      valor: z.number(),
    }),
  ),
});

export const dimensionResultadoSchema = z.object({
  idDimension: z.number(),
  puntaje: z.number().nullable(),
  completa: z.boolean(),
  preguntasActivas: z.number(),
  preguntasRespondidas: z.number(),
  codigo: z.string(),
  nombre: z.string(),
  idTest: z.number(),
  nombreTest: z.string(),
});

export const resultadosOrientacionSchema = z.object({
  dimensiones: z.array(dimensionResultadoSchema),
  materias: z.array(
    z.object({
      idMateria: z.number(),
      puntaje: z.number(),
      nombre: z.string(),
    }),
  ),
  carreras: z.array(
    z.object({
      idCarrera: z.number(),
      puntaje: z.number(),
      nombre: z.string(),
      descripcion: z.string().nullable(),
    }),
  ),
  progreso: z.array(
    z.object({
      idTest: z.number(),
      nombreTest: z.string(),
      total: z.number(),
      respondidas: z.number(),
      porcentaje: z.number(),
    }),
  ),
});

export const informeVocacionalEstudianteSchema = z.object({
  idInforme: z.number(),
  fecha: z.string(),
  fechaAprobacion: z.string().nullable(),
  estado: z.string(),
  resultados: z.unknown().nullable(),
  contenido: z.string().nullable(),
  urlPdf: z.string().nullable(),
  idUsuarioEstudiante: z.number(),
  idUsuarioPsicologo: z.number().nullable(),
});

export const miInformeVocacionalSchema = z.object({
  informe: informeVocacionalEstudianteSchema.nullable(),
  estadoPendiente: z.enum(["EN_REVISION", "RECHAZADO"]).optional(),
});

export type EstadoOrientacion = z.infer<typeof estadoOrientacionSchema>;
export type CatalogoOrientacion = z.infer<typeof catalogoOrientacionSchema>;
export type MisRespuestasOrientacion = z.infer<
  typeof misRespuestasOrientacionSchema
>;
export type ResultadosOrientacion = z.infer<typeof resultadosOrientacionSchema>;
export type MiInformeVocacional = z.infer<typeof miInformeVocacionalSchema>;
import { z } from "zod";

import { dimensionResultadoSchema } from "@/schemas/orientacion-estudiante.schema";

export const estadoTestSchema = z.enum(["COMPLETO", "PARCIAL", "SIN_INICIAR"]);

const progresoTestSchema = z.object({
  idTest: z.number(),
  nombreTest: z.string(),
  total: z.number(),
  respondidas: z.number(),
  porcentaje: z.number(),
});

const informeResumenSchema = z.object({
  idInforme: z.number(),
  estado: z.string(),
  fecha: z.string(),
});

export const estudianteOrientacionAdminSchema = z.object({
  idInscripcion: z.number(),
  idUsuarioEstudiante: z.number(),
  nombre: z.string(),
  rude: z.string(),
  paralelo: z.string(),
  idParalelo: z.number(),
  estadoTest: estadoTestSchema,
  progresoGeneral: z.number(),
  progreso: z.array(progresoTestSchema),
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
  informe: informeResumenSchema.nullable(),
});

export const adminOrientacionPanelSchema = z.object({
  gestion: z.number(),
  idGrado: z.number(),
  etiquetaGrado: z.string(),
  paralelos: z.array(
    z.object({
      idParalelo: z.number(),
      nombre: z.string(),
    }),
  ),
  resumen: z.object({
    total: z.number(),
    completaron: z.number(),
    pendientes: z.number(),
    parciales: z.number(),
    sinIniciar: z.number(),
    informesEnRevision: z.number(),
  }),
  estudiantes: z.array(estudianteOrientacionAdminSchema),
});

export const adminOrientacionCitacionesSchema = z.object({
  gestion: z.number(),
  citaciones: z.array(
    z.object({
      idCitacion: z.number(),
      objetivo: z.string(),
      motivo: z.string(),
      fechaEmision: z.string(),
      fechaCita: z.string(),
      estado: z.string(),
      idInscripcion: z.number(),
      nombreEstudiante: z.string(),
      paralelo: z.string(),
      docenteCitador: z.string(),
    }),
  ),
});

export type AdminOrientacionPanel = z.infer<typeof adminOrientacionPanelSchema>;
export type EstudianteOrientacionAdmin = z.infer<
  typeof estudianteOrientacionAdminSchema
>;
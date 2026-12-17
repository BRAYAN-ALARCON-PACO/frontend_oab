import { z } from "zod";

import { cursoEstudianteSupervisadoSchema } from "@/schemas/tutor.schema";

const docenteNombreSchema = z.object({
  nombre: z.string(),
  paterno: z.string(),
  materno: z.string(),
});

export const bloqueHorarioSchema = z.object({
  idDia: z.number().int().positive(),
  dia: z.string(),
  horaIni: z.string(),
  horaFin: z.string(),
  materia: z.object({
    idMateria: z.number().int().positive(),
    nombre: z.string(),
    cargaHoraria: z.number().int().nonnegative(),
  }),
  docente: docenteNombreSchema,
});

export const horarioTutorSchema = z.object({
  curso: cursoEstudianteSupervisadoSchema.nullable(),
  bloques: z.array(bloqueHorarioSchema),
});

export const resumenDashboardSchema = z.object({
  curso: cursoEstudianteSupervisadoSchema.nullable(),
  trimestreVigente: z
    .object({
      idTrimestre: z.number().int().positive(),
      numero: z.number().int().positive(),
      fechaIni: z.string(),
      fechaFin: z.string(),
      estado: z.boolean(),
    })
    .nullable(),
  promedioGeneral: z.number().nullable(),
  resumenAsistencia: z.object({
    presentes: z.number().int().nonnegative(),
    atrasos: z.number().int().nonnegative(),
    faltas: z.number().int().nonnegative(),
    permisos: z.number().int().nonnegative(),
    total: z.number().int().nonnegative(),
    porcentajeAsistencia: z.number(),
  }),
  alertasActivas: z.array(
    z.object({
      idAlerta: z.number().int().positive(),
      nivel: z.number().int(),
      fecha: z.string(),
      motivo: z.string(),
    }),
  ),
  proximaCitacion: z
    .object({
      idCitacion: z.number().int().positive(),
      objetivo: z.string(),
      motivo: z.string(),
      fechaEmision: z.string(),
      fechaCita: z.string(),
      estado: z.string(),
      docente: docenteNombreSchema,
    })
    .nullable(),
  ultimaObservacion: z
    .object({
      idObservacion: z.number().int().positive(),
      fecha: z.string(),
      tipo: z.string(),
      motivo: z.string(),
      descripcion: z.string(),
      materia: z.object({
        idMateria: z.number().int().positive(),
        nombre: z.string(),
      }),
      docente: docenteNombreSchema,
    })
    .nullable(),
  horarioHoy: z.array(bloqueHorarioSchema),
});

export type HorarioTutor = z.infer<typeof horarioTutorSchema>;
export type ResumenDashboardTutor = z.infer<typeof resumenDashboardSchema>;
export type BloqueHorario = z.infer<typeof bloqueHorarioSchema>;
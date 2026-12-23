import { z } from "zod";

const cursoSchema = z.object({
  idGrado: z.number(),
  idParalelo: z.number(),
  grado: z.string(),
  paralelo: z.string(),
  nivel: z.string(),
  turno: z.string(),
  esAsesor: z.boolean(),
  materias: z.array(
    z.object({
      idMateria: z.number(),
      nombre: z.string(),
    }),
  ),
});

export const docenteContextoSchema = z.object({
  gestionConsultada: z.number(),
  gestionActual: z.number(),
  gestionesDisponibles: z.array(z.number()),
  cursos: z.array(cursoSchema),
  trimestresGestion: z.array(
    z.object({
      idTrimestre: z.number(),
      numero: z.number(),
      fechaIni: z.string(),
      fechaFin: z.string(),
      estado: z.boolean(),
    }),
  ),
});

export type DocenteContexto = z.infer<typeof docenteContextoSchema>;

export const docenteInicioSchema = z.object({
  gestionConsultada: z.number(),
  clasesHoy: z.array(z.unknown()).default([]),
  proximasCitaciones: z.array(z.unknown()).default([]),
  alertasRecientes: z.array(z.unknown()).default([]),
});

const bloqueHorarioSchema = z.object({
  idDia: z.number(),
  dia: z.string(),
  horaIni: z.string(),
  horaFin: z.string(),
  materia: z.object({
    idMateria: z.number().optional(),
    nombre: z.string(),
  }),
  curso: z
    .object({
      idGrado: z.number(),
      idParalelo: z.number(),
      grado: z.string(),
      paralelo: z.string(),
    })
    .optional(),
});

export const docenteHorarioSchema = z.object({
  gestionConsultada: z.number(),
  bloques: z.array(bloqueHorarioSchema),
});

export const docenteEstudiantesCursoSchema = z.object({
  gestionConsultada: z.number(),
  idGrado: z.number(),
  idParalelo: z.number(),
  estudiantes: z.array(
    z.object({
      idInscripcion: z.number(),
      idUsuarioEstudiante: z.number(),
      nombre: z.string(),
      rude: z.string(),
      nombreCorto: z.string().optional(),
    }),
  ),
});

const estadoAsistenciaSchema = z.enum([
  "PRESENTE",
  "FALTA",
  "ATRASO",
  "PERMISO",
]);

export const docenteAsistenciaParaleloSchema = z.object({
  fecha: z.string(),
  gestionConsultada: z.number(),
  idGrado: z.number(),
  idParalelo: z.number(),
  estudiantes: z.array(
    z.object({
      idInscripcion: z.number(),
      idUsuarioEstudiante: z.number(),
      nombre: z.string(),
      rude: z.string(),
      registro: z
        .object({
          idAsistencia: z.number(),
          estado: estadoAsistenciaSchema,
        })
        .nullable(),
    }),
  ),
});

export type DocenteAsistenciaParalelo = z.infer<
  typeof docenteAsistenciaParaleloSchema
>;

const numericRecord = z.record(
  z.string(),
  z.union([z.number(), z.null()]),
);

export const docenteLibretaTrimestreSchema = z.object({
  gestion: z.number(),
  trimestre: z.object({ idTrimestre: z.number(), numero: z.number() }),
  materia: z.object({ idMateria: z.number(), nombre: z.string() }),
  curso: z.object({
    idGrado: z.number(),
    idParalelo: z.number(),
    grado: z.string(),
    paralelo: z.string(),
    nivel: z.string(),
  }),
  categorias: z.array(
    z.object({
      idCategoria: z.number(),
      nombre: z.string(),
      puntajeMax: z.number(),
      actividades: z.array(
        z.object({
          idActividad: z.number(),
          descripcion: z.string(),
          puntajeMax: z.number(),
          pesoPorcentaje: z.number(),
        }),
      ),
    }),
  ),
  filas: z.array(
    z.object({
      idInscripcion: z.number(),
      nombre: z.string(),
      rude: z.string(),
      notas: numericRecord,
      aportes: z.record(z.string(), z.number()),
      notaTrimestre: z.number(),
      cualitativo: z.string().nullable(),
    }),
  ),
});

export type DocenteLibretaTrimestre = z.infer<
  typeof docenteLibretaTrimestreSchema
>;

export const docenteBoletinMateriaSchema = z.object({
  gestion: z.number(),
  encabezado: z.object({
    docente: z.string(),
    materia: z.string(),
    grado: z.string(),
    paralelo: z.string(),
    nivel: z.string(),
  }),
  trimestres: z.array(
    z.object({ idTrimestre: z.number(), numero: z.number() }),
  ),
  estadisticas: z.array(
    z.object({
      idTrimestre: z.number(),
      numero: z.number(),
      total: z.number(),
      aprobados: z.number(),
      reprobados: z.number(),
      aprobadosPct: z.number(),
      reprobadosPct: z.number(),
    }),
  ),
  filas: z.array(
    z.object({
      idInscripcion: z.number(),
      nombre: z.string(),
      rude: z.string(),
      notasTrimestre: z.array(z.number().nullable()),
      notaAnual: z.number().nullable(),
      estadoAnual: z.enum(["PROMOVIDO", "REPROBADO"]).nullable(),
    }),
  ),
});

export type DocenteBoletinMateria = z.infer<typeof docenteBoletinMateriaSchema>;

export const docenteEstudiantesMateriaSchema = z.object({
  gestionConsultada: z.number(),
  idMateria: z.number(),
  estudiantes: z.array(
    z.object({
      idInscripcion: z.number(),
      idUsuarioEstudiante: z.number(),
      nombre: z.string(),
      rude: z.string(),
      curso: z.object({
        idGrado: z.number(),
        idParalelo: z.number(),
        grado: z.string(),
        paralelo: z.string(),
      }),
    }),
  ),
});

export type DocenteEstudiantesMateria = z.infer<
  typeof docenteEstudiantesMateriaSchema
>;

export const docenteAlertasMateriaSchema = z.object({
  gestionConsultada: z.number(),
  items: z.array(
    z.object({
      idAlerta: z.number(),
      nivel: z.number(),
      fecha: z.string(),
      motivo: z.string(),
      idInscripcion: z.number(),
    }),
  ),
});
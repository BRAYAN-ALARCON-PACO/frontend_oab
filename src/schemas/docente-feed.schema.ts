import { z } from "zod";

const perfilSchema = z.object({
  nombre: z.string(),
  paterno: z.string(),
  materno: z.string().optional(),
});

export const observacionDocenteSchema = z.object({
  idObservacion: z.number(),
  descripcion: z.string(),
  motivo: z.string(),
  tipo: z.string(),
  fecha: z.string(),
  idUsuarioEstudiante: z.number(),
  estudiante: z
    .object({
      usuario: perfilSchema.optional(),
    })
    .optional(),
  materia: z.object({ nombre: z.string() }).optional(),
});

export const citacionDocenteSchema = z.object({
  idCitacion: z.number(),
  objetivo: z.string(),
  motivo: z.string(),
  fechaEmision: z.string(),
  fechaCita: z.string(),
  estado: z.string(),
  inscripcion: z
    .object({
      estudiante: z
        .object({
          usuario: z
            .object({
              nombre: z.string(),
              paterno: z.string(),
              materno: z.string().optional(),
            })
            .optional(),
        })
        .optional(),
      paralelo: z
        .object({
          nombre: z.string(),
          grado: z.object({ nombre: z.string() }).optional(),
        })
        .optional(),
    })
    .optional(),
});

export const comunicadoDocenteSchema = z.object({
  idComunicado: z.number(),
  titulo: z.string(),
  descripcion: z.string(),
  fechaEvento: z.string(),
  horaEvento: z.string().optional(),
});

export const alertaDocenteSchema = z.object({
  idAlerta: z.number(),
  nivel: z.number(),
  motivo: z.string(),
  fecha: z.string(),
  idInscripcion: z.number().optional(),
});

export const consejoDocenteSchema = z.object({
  reportes: z.array(
    z.object({
      idConsejoReporte: z.number(),
      gestion: z.number(),
      fechaGeneracion: z.string(),
      trimestre: z
        .object({ numero: z.number(), fechaIni: z.string(), fechaFin: z.string() })
        .optional(),
    }),
  ),
  detalles: z.array(z.unknown()).optional(),
  casos: z
    .array(
      z.object({
        idConsejoReporte: z.number(),
        idInscripcion: z.number(),
        estudiante: z.string(),
        curso: z
          .object({
            grado: z.string(),
            paralelo: z.string(),
          })
          .nullable(),
        tutorPrincipal: z
          .object({
            nombre: z.string(),
            parentesco: z.string(),
            telefono: z.string(),
            direccion: z.string(),
          })
          .nullable(),
        materiasBajas: z.array(
          z.object({
            materia: z.string(),
            promedio: z.number(),
            docente: z.string(),
          }),
        ),
      }),
    )
    .optional()
    .default([]),
});
import { z } from "zod";

export const adminContextoSchema = z.object({
  gestionConsultada: z.number(),
  gestionesDisponibles: z.array(z.number()).optional(),
  miNivel: z
    .object({
      idNivel: z.number(),
      nombre: z.string(),
      turno: z.string(),
    })
    .nullable()
    .optional(),
  niveles: z.array(
    z.object({
      idNivel: z.number(),
      nombre: z.string(),
      turno: z.string(),
      grados: z.array(
        z.object({
          idGrado: z.number(),
          nombre: z.string(),
          numero: z.number(),
          paralelos: z.array(
            z.object({
              idGrado: z.number(),
              idParalelo: z.number(),
              nombre: z.string(),
            }),
          ),
        }),
      ),
    }),
  ),
  trimestresGestion: z.array(
    z.object({
      idTrimestre: z.number(),
      numero: z.number(),
      fechaIni: z.string(),
      fechaFin: z.string(),
      estado: z.boolean(),
      observacion: z.string().nullable(),
    }),
  ),
});

export const adminInicioSchema = z.object({
  cargo: z.string().optional(),
  gestion: z.number(),
  trimestreVigente: z
    .object({
      idTrimestre: z.number(),
      numero: z.number(),
      fechaFin: z.string(),
    })
    .nullable()
    .optional(),
  permisosPendientes: z.number().optional(),
  informesEnRevision: z.number().optional(),
  alertasActivas: z.number().optional(),
});

export const adminLogSchema = z.object({
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
  items: z.array(
    z.object({
      idLogActividad: z.number(),
      accion: z.string(),
      detalle: z.string().nullable(),
      entidad: z.string().nullable(),
      idEntidad: z.number().nullable(),
      fecha: z.coerce.date(),
      idUsuario: z.number(),
      usuario: z
        .object({
          username: z.string(),
          nombre: z.string(),
          paterno: z.string(),
          materno: z.string().nullable(),
        })
        .nullable(),
    }),
  ),
});
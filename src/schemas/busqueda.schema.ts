import { z } from "zod";

export const resultadoBusquedaUsuarioSchema = z.object({
  idUsuario: z.number(),
  nombre: z.string(),
  paterno: z.string(),
  materno: z.string().nullable(),
  username: z.string(),
  rol: z.string().nullable(),
  estado: z.boolean().optional(),
});

export const resultadosBusquedaUsuariosSchema = z.array(
  resultadoBusquedaUsuarioSchema,
);

export const resultadoBusquedaEstudianteSchema = z.object({
  idUsuarioEstudiante: z.number(),
  nombre: z.string(),
  paterno: z.string(),
  materno: z.string().nullable(),
  idGrado: z.number(),
  idParalelo: z.number(),
  grado: z.string(),
  paralelo: z.string(),
});

export const resultadosBusquedaEstudiantesSchema = z.array(
  resultadoBusquedaEstudianteSchema,
);
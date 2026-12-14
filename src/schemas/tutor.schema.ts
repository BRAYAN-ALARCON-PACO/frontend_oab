import { z } from "zod";

export const cursoEstudianteSupervisadoSchema = z.object({
  idGrado: z.number().int().positive(),
  idParalelo: z.number().int().positive(),
  grado: z.string(),
  paralelo: z.string(),
  nivel: z.string(),
  turno: z.string(),
});

export const estudianteSupervisadoSchema = z.object({
  idEstudiante: z.number().int().positive(),
  nombre: z.string(),
  paterno: z.string(),
  materno: z.string(),
  parentesco: z.string(),
  esPrincipal: z.boolean(),
  curso: cursoEstudianteSupervisadoSchema.nullable(),
});

export const listaEstudiantesSupervisadosSchema = z.array(
  estudianteSupervisadoSchema,
);

export type CursoEstudianteSupervisado = z.infer<
  typeof cursoEstudianteSupervisadoSchema
>;
export type EstudianteSupervisado = z.infer<typeof estudianteSupervisadoSchema>;
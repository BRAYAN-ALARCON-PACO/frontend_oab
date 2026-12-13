import { z } from "zod";

import { ROL_NOMBRE_VALIDO } from "@/constants/auth";

export const crearRolSchema = z.object({
  nombre: z
    .string()
    .trim()
    .regex(
      ROL_NOMBRE_VALIDO,
      "Entre 3 y 50 caracteres: letras, números, guion o guion bajo",
    ),
  activo: z.boolean().optional(),
  descripcion: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres")
    .optional()
    .or(z.literal("")),
});

export const actualizarRolSchema = z.object({
  nombre: z
    .string()
    .trim()
    .regex(
      ROL_NOMBRE_VALIDO,
      "Entre 3 y 50 caracteres: letras, números, guion o guion bajo",
    )
    .optional()
    .or(z.literal("")),
  activo: z.boolean().optional(),
  descripcion: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres")
    .optional()
    .or(z.literal("")),
});

export type CrearRolFormValues = z.infer<typeof crearRolSchema>;
export type ActualizarRolFormValues = z.infer<typeof actualizarRolSchema>;
import { z } from "zod";

import {
  CI_VALIDO,
  PASSWORD_FUERTE,
  RUDE_VALIDO,
  TELEFONO_VALIDO,
  USERNAME_VALIDO,
} from "@/constants/auth";
import { CARGOS } from "@/features/admin/lib/cargos";
import { ROLES } from "@/constants/roles";

const cargoEnum = z.enum([CARGOS.DIRECCION, CARGOS.SECRETARIA], {
  message: "Seleccione un cargo válido",
});

const trimString = (msg: string) =>
  z.string().trim().min(1, msg).max(100, "Máximo 100 caracteres");

const maternoOpcional = z
  .string()
  .trim()
  .max(100, "Máximo 100 caracteres")
  .optional()
  .or(z.literal(""));

const baseUsuarioCampos = {
  nombre: trimString("El nombre es obligatorio"),
  paterno: trimString("El apellido paterno es obligatorio"),
  materno: maternoOpcional,
  username: z
    .string()
    .trim()
    .regex(
      USERNAME_VALIDO,
      "Entre 4 y 50 caracteres: letras, números, punto o guion bajo",
    ),
  ci: z
    .string()
    .trim()
    .regex(CI_VALIDO, "El CI no tiene un formato válido"),
};

export const registroAdministradorSchema = z.object({
  ...baseUsuarioCampos,
  cargo: cargoEnum,
  descripcion: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres")
    .optional()
    .or(z.literal("")),
});

export const registroDocenteSchema = z.object({
  ...baseUsuarioCampos,
  titulo: z.string().trim().min(1, "El título es obligatorio").max(150),
  especialidad: z
    .string()
    .trim()
    .min(1, "La especialidad es obligatoria")
    .max(150),
});

export const registroEstudianteSchema = z.object({
  ...baseUsuarioCampos,
  fecNaci: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato YYYY-MM-DD"),
  direccion: z.string().trim().min(1, "La dirección es obligatoria").max(255),
  rude: z.string().trim().regex(RUDE_VALIDO, "Entre 6 y 20 dígitos"),
});

export const registroPsicologoSchema = z.object({
  ...baseUsuarioCampos,
  especialidad: z
    .string()
    .trim()
    .min(1, "La especialidad es obligatoria")
    .max(150),
});

export const registroTutorSchema = z.object({
  ...baseUsuarioCampos,
  telefono: z
    .string()
    .trim()
    .regex(TELEFONO_VALIDO, "Teléfono no válido"),
  direccion: z.string().trim().min(1, "La dirección es obligatoria").max(255),
  contactoAdicional: z
    .string()
    .trim()
    .max(255)
    .optional()
    .or(z.literal("")),
});

export const registroSchemas = {
  [ROLES.ADMINISTRADOR]: registroAdministradorSchema,
  [ROLES.DOCENTE]: registroDocenteSchema,
  [ROLES.ESTUDIANTE]: registroEstudianteSchema,
  [ROLES.TUTOR]: registroTutorSchema,
  [ROLES.PSICOLOGO]: registroPsicologoSchema,
};

export const edicionAdministradorSchema = z.object({
  ...baseUsuarioCampos,
  cargo: cargoEnum,
  descripcion: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal("")),
});

export const edicionDocenteSchema = z.object({
  ...baseUsuarioCampos,
  titulo: z.string().trim().min(1, "El título es obligatorio").max(150),
  especialidad: z
    .string()
    .trim()
    .min(1, "La especialidad es obligatoria")
    .max(150),
});

export const edicionEstudianteSchema = z.object({
  ...baseUsuarioCampos,
  fecNaci: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Formato YYYY-MM-DD"),
  direccion: z.string().trim().min(1, "La dirección es obligatoria").max(255),
  rude: z.string().trim().regex(RUDE_VALIDO, "Entre 6 y 20 dígitos"),
});

export const edicionTutorSchema = z.object({
  ...baseUsuarioCampos,
  telefono: z.string().trim().regex(TELEFONO_VALIDO, "Teléfono no válido"),
  direccion: z.string().trim().min(1, "La dirección es obligatoria").max(255),
  contactoAdicional: z
    .string()
    .trim()
    .max(255)
    .optional()
    .or(z.literal("")),
});

export const edicionPsicologoSchema = z.object({
  ...baseUsuarioCampos,
  especialidad: z
    .string()
    .trim()
    .min(1, "La especialidad es obligatoria")
    .max(150),
});

export const edicionSchemas = {
  [ROLES.ADMINISTRADOR]: edicionAdministradorSchema,
  [ROLES.DOCENTE]: edicionDocenteSchema,
  [ROLES.ESTUDIANTE]: edicionEstudianteSchema,
  [ROLES.TUTOR]: edicionTutorSchema,
  [ROLES.PSICOLOGO]: edicionPsicologoSchema,
};

export type RegistroFormValues =
  | z.infer<typeof registroAdministradorSchema>
  | z.infer<typeof registroDocenteSchema>
  | z.infer<typeof registroEstudianteSchema>
  | z.infer<typeof registroTutorSchema>
  | z.infer<typeof registroPsicologoSchema>;

export type EdicionFormValues =
  | z.infer<typeof edicionAdministradorSchema>
  | z.infer<typeof edicionDocenteSchema>
  | z.infer<typeof edicionEstudianteSchema>
  | z.infer<typeof edicionTutorSchema>
  | z.infer<typeof edicionPsicologoSchema>;
import { TELEFONO_VALIDO } from "@/constants/auth";
import { z } from "zod";

export const mensajes = {
  requerido: "Este campo es obligatorio",
  seleccion: "Seleccione una opción",
  ci: "Ingrese un carnet de identidad válido",
  telefono: "Ingrese un teléfono válido",
  username: "El usuario no es válido",
  fecha: "Ingrese una fecha válida",
  minLongitud: (n: number) => `Debe tener al menos ${n} caracteres`,
  maxLongitud: (n: number) => `Debe tener como máximo ${n} caracteres`,
};

export function zCadenaRequerida(msg = mensajes.requerido) {
  return z.string().trim().min(1, msg);
}

export function zTelefonoOpcional() {
  return z
    .string()
    .trim()
    .regex(TELEFONO_VALIDO, mensajes.telefono)
    .optional()
    .or(z.literal(""));
}

export function zSeleccionPositiva(msg = mensajes.seleccion) {
  return z.number().int().positive(msg);
}
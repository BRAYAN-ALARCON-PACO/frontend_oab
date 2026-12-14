"use server";

import { cookies } from "next/headers";

import {
  COOKIE_ULTIMO_ESTUDIANTE,
  COOKIE_ULTIMO_ESTUDIANTE_PATH,
  opcionesCookieUltimoEstudiante,
} from "@/features/tutor/lib/ultimo-estudiante-cookie";

export async function guardarUltimoEstudiante(idEstudiante: number) {
  if (!Number.isInteger(idEstudiante) || idEstudiante <= 0) {
    return;
  }
  const jar = await cookies();
  jar.set(
    COOKIE_ULTIMO_ESTUDIANTE,
    String(idEstudiante),
    opcionesCookieUltimoEstudiante(),
  );
}

export async function obtenerUltimoEstudiante(): Promise<number | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE_ULTIMO_ESTUDIANTE)?.value;
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

export async function limpiarUltimoEstudiante() {
  const jar = await cookies();
  jar.delete({
    name: COOKIE_ULTIMO_ESTUDIANTE,
    path: COOKIE_ULTIMO_ESTUDIANTE_PATH,
  });
}
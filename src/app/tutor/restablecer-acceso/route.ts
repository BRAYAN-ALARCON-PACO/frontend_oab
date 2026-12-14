import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import {
  COOKIE_ULTIMO_ESTUDIANTE,
  COOKIE_ULTIMO_ESTUDIANTE_PATH,
} from "@/features/tutor/lib/ultimo-estudiante-cookie";

/**
 * Route Handler: único lugar válido (además de Server Actions) para borrar la cookie
 * cuando el layout detecta acceso inválido a un estudiante.
 */
export async function GET(request: NextRequest) {
  const desdeParam = request.nextUrl.searchParams.get("desde");
  const desde = desdeParam ? Number(desdeParam) : NaN;
  const jar = await cookies();
  const guardado = jar.get(COOKIE_ULTIMO_ESTUDIANTE)?.value;

  if (
    Number.isInteger(desde) &&
    desde > 0 &&
    guardado === String(desde)
  ) {
    jar.delete({
      name: COOKIE_ULTIMO_ESTUDIANTE,
      path: COOKIE_ULTIMO_ESTUDIANTE_PATH,
    });
  }

  redirect("/tutor");
}
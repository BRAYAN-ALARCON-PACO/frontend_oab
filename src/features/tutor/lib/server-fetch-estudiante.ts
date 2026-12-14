import { cookies } from "next/headers";

import { API_BASE_URL, API_ROUTES } from "@/constants/api";
import { ACCESS_TOKEN_COOKIE } from "@/constants/auth";
import {
  estudianteSupervisadoSchema,
  type EstudianteSupervisado,
} from "@/schemas/tutor.schema";

export type ResultadoEstudianteServidor =
  | { ok: true; estudiante: EstudianteSupervisado }
  | { ok: false; status: number };

export async function fetchEstudianteSupervisadoServidor(
  idEstudiante: number,
): Promise<ResultadoEstudianteServidor> {
  const jar = await cookies();
  const token = jar.get(ACCESS_TOKEN_COOKIE)?.value;
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(
    `${API_BASE_URL}${API_ROUTES.supervisa.estudianteSupervisado(idEstudiante)}`,
    {
      method: "GET",
      headers,
      credentials: "include",
      cache: "no-store",
    },
  );

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const json: unknown = await response.json();
  return {
    ok: true,
    estudiante: estudianteSupervisadoSchema.parse(json),
  };
}
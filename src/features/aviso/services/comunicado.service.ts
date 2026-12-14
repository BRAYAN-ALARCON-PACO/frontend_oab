import { API_ROUTES } from "@/constants/api";
import { api } from "@/services/api";

import type { ComunicadoPublico } from "../types/comunicado";

export function listarComunicadosPorParalelo(
  idGrado: number,
  idParalelo: number,
) {
  return api
    .get<ComunicadoPublico[]>(
      API_ROUTES.comunicado.paralelo(idGrado, idParalelo),
    )
    .then((res) => res.data);
}

export function listarComunicados() {
  return api
    .get<ComunicadoPublico[]>(API_ROUTES.comunicado.list)
    .then((res) => res.data);
}
import { API_ROUTES } from "@/constants/api";
import { apiGet } from "@/lib/api-fetch";

import type { AnuncioPublico } from "../types/anuncio";

export type ListarAnunciosResult = {
  items: AnuncioPublico[];
  failed: boolean;
};

export async function listarAnunciosPublicos(): Promise<ListarAnunciosResult> {
  const raw = await apiGet<unknown>(
    `${API_ROUTES.anuncio.list}?periodo=proximos&limit=50`,
    { revalidate: 120 },
  );
  if (raw === null) {
    return { items: [], failed: true };
  }
  if (typeof raw === "object" && raw !== null && "items" in raw) {
    const paginado = raw as { items: AnuncioPublico[] };
    return { items: paginado.items, failed: false };
  }
  if (Array.isArray(raw)) {
    return { items: raw as AnuncioPublico[], failed: false };
  }
  return { items: [], failed: true };
}
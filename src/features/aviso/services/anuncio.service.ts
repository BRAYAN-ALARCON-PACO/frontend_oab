import { API_ROUTES } from "@/constants/api";
import { apiGet } from "@/lib/api-fetch";

import type { AnuncioPublico } from "../types/anuncio";

export type ListarAnunciosResult = {
  items: AnuncioPublico[];
  failed: boolean;
};

export async function listarAnunciosPublicos(): Promise<ListarAnunciosResult> {
  const items = await apiGet<AnuncioPublico[]>(API_ROUTES.anuncio.list, {
    revalidate: 120,
  });
  if (items === null) {
    return { items: [], failed: true };
  }
  return { items, failed: false };
}
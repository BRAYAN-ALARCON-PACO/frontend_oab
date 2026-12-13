import { API_BASE_URL } from "@/constants/api";

import type { AnuncioPublico } from "../types/anuncio";

export type ListarAnunciosResult = {
  items: AnuncioPublico[];
  failed: boolean;
};

export async function listarAnunciosPublicos(): Promise<ListarAnunciosResult> {
  try {
    const res = await fetch(`${API_BASE_URL}/anuncio`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 120 },
    });
    if (!res.ok) {
      return { items: [], failed: true };
    }
    const items = (await res.json()) as AnuncioPublico[];
    return { items, failed: false };
  } catch {
    return { items: [], failed: true };
  }
}
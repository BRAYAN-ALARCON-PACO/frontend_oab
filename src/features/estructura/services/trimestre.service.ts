import { API_BASE_URL } from "@/constants/api";

import type { TrimestrePublico } from "../types/trimestre";

export type ListarTrimestresResult = {
  items: TrimestrePublico[];
  failed: boolean;
};

export async function listarTrimestresPublicos(): Promise<ListarTrimestresResult> {
  try {
    const res = await fetch(`${API_BASE_URL}/trimestre`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 120 },
    });
    if (!res.ok) {
      return { items: [], failed: true };
    }
    const items = (await res.json()) as TrimestrePublico[];
    return { items, failed: false };
  } catch {
    return { items: [], failed: true };
  }
}
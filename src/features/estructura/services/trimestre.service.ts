import { API_ROUTES } from "@/constants/api";
import { apiGet } from "@/lib/api-fetch";

import type { TrimestrePublico } from "../types/trimestre";

export type ListarTrimestresResult = {
  items: TrimestrePublico[];
  failed: boolean;
};

export async function listarTrimestresPublicos(): Promise<ListarTrimestresResult> {
  const items = await apiGet<TrimestrePublico[]>(API_ROUTES.trimestre.list, {
    revalidate: 120,
  });
  if (items === null) {
    return { items: [], failed: true };
  }
  return { items, failed: false };
}
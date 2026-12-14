/** Lecturas públicas en Server Components. Para rutas autenticadas en cliente use `src/services/api.ts`. */
import { API_BASE_URL } from "@/constants/api";

type ApiGetOptions = {
  revalidate?: number | false;
};

export async function apiGet<T>(
  path: string,
  options: ApiGetOptions = {},
): Promise<T | null> {
  const { revalidate = 120 } = options;

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      ...(revalidate === false
        ? { cache: "no-store" as const }
        : { next: { revalidate } }),
    });

    if (!res.ok) {
      return null;
    }

    return (await res.json()) as T;
  } catch {
    return null;
  }
}
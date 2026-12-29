import { API_ROUTES } from "@/constants/api";
import { periodoActualSchema, type PeriodoActual } from "@/schemas/periodo.schema";
import { api } from "@/services/api";

export async function fetchPeriodoActual(): Promise<PeriodoActual> {
  const { data } = await api.get<unknown>(API_ROUTES.periodo.actual);
  const parsed = periodoActualSchema.safeParse(data);
  if (!parsed.success) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[periodo] No se pudo validar /periodo/actual:",
        parsed.error.flatten(),
      );
    }
    throw parsed.error;
  }
  return parsed.data;
}
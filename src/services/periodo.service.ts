import { API_ROUTES } from "@/constants/api";
import { periodoActualSchema, type PeriodoActual } from "@/schemas/periodo.schema";
import { api } from "@/services/api";

export async function fetchPeriodoActual(): Promise<PeriodoActual> {
  const data = await api.get<unknown>(API_ROUTES.periodo.actual);
  return periodoActualSchema.parse(data);
}
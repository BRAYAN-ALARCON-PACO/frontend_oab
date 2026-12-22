import { API_ROUTES } from "@/constants/api";
import {
  catalogoOrientacionSchema,
  miInformeVocacionalSchema,
  misRespuestasOrientacionSchema,
  resultadosOrientacionSchema,
  type CatalogoOrientacion,
  type MiInformeVocacional,
  type MisRespuestasOrientacion,
  type ResultadosOrientacion,
} from "@/schemas/orientacion-estudiante.schema";
import { api } from "./api";

export const orientacionEstudianteService = {
  async catalogo(): Promise<CatalogoOrientacion> {
    const { data } = await api.get<unknown>(
      API_ROUTES.estudiante.orientacion.catalogo,
    );
    return catalogoOrientacionSchema.parse(data);
  },

  async misRespuestas(): Promise<MisRespuestasOrientacion> {
    const { data } = await api.get<unknown>(
      API_ROUTES.estudiante.orientacion.misRespuestas,
    );
    return misRespuestasOrientacionSchema.parse(data);
  },

  async guardarRespuestas(
    items: Array<{ idPregunta: number; valor: number }>,
    fecha?: string,
  ): Promise<MisRespuestasOrientacion> {
    const { data } = await api.post<unknown>(
      API_ROUTES.estudiante.orientacion.respuestas,
      { items, ...(fecha ? { fecha } : {}) },
    );
    return misRespuestasOrientacionSchema.parse(data);
  },

  async resultados(): Promise<ResultadosOrientacion> {
    const { data } = await api.get<unknown>(
      API_ROUTES.estudiante.orientacion.resultados,
    );
    return resultadosOrientacionSchema.parse(data);
  },

  async miInformeVocacional(): Promise<MiInformeVocacional> {
    const { data } = await api.get<unknown>(
      API_ROUTES.estudiante.miInformeVocacional,
    );
    return miInformeVocacionalSchema.parse(data);
  },
};
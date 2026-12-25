import { API_ROUTES } from "@/constants/api";
import {
  contadorNotificacionesSchema,
  listaNotificacionesMiasSchema,
  listaNotificacionesPaginadaSchema,
  notificacionMiaSchema,
  type NotificacionMia,
  type TipoNotificacion,
} from "@/schemas/notificacion.schema";
import { api } from "@/services/api";

type ListarOpciones = {
  limit?: number;
  tipo?: TipoNotificacion;
  soloNoLeidas?: boolean;
};

function parsearLista(data: unknown): NotificacionMia[] {
  const comoArray = listaNotificacionesMiasSchema.safeParse(data);
  if (comoArray.success) {
    return comoArray.data;
  }
  const paginada = listaNotificacionesPaginadaSchema.safeParse(data);
  if (paginada.success) {
    return paginada.data.items;
  }
  return [];
}

export const notificacionService = {
  async contador(): Promise<number> {
    const { data } = await api.get<unknown>(API_ROUTES.notificacion.contador);
    return contadorNotificacionesSchema.parse(data).noLeidas;
  },

  async listarMias(opciones: ListarOpciones = {}): Promise<NotificacionMia[]> {
    const { data } = await api.get<unknown>(
      API_ROUTES.notificacion.list({
        limit: opciones.limit,
        tipo: opciones.tipo,
        soloNoLeidas: opciones.soloNoLeidas,
      }),
    );
    return parsearLista(data);
  },

  async marcarLeida(id: number): Promise<NotificacionMia> {
    const { data } = await api.patch<unknown>(
      API_ROUTES.notificacion.marcarLeida(id),
      {},
    );
    return notificacionMiaSchema.parse(data);
  },

  async leerTodas(): Promise<{ actualizadas: number }> {
    const { data } = await api.patch<unknown>(
      API_ROUTES.notificacion.leerTodas,
      {},
    );
    const parsed = data as { actualizadas?: number };
    return { actualizadas: parsed.actualizadas ?? 0 };
  },
};
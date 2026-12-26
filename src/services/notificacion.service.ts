import { API_ROUTES } from "@/constants/api";
import {
  contadorNotificacionesSchema,
  listaNotificacionesMiasSchema,
  notificacionMiaSchema,
  type NotificacionMia,
  type TipoNotificacion,
} from "@/schemas/notificacion.schema";
import { api } from "@/services/api";

type ListarOpciones = {
  limit?: number;
  tipo?: TipoNotificacion;
  soloNoLeidas?: boolean;
  antesDeId?: number;
};

function parsearLista(data: unknown): NotificacionMia[] {
  const parsed = listaNotificacionesMiasSchema.safeParse(data);
  if (parsed.success) {
    return parsed.data;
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
        antesDeId: opciones.antesDeId,
      }),
    );
    return parsearLista(data);
  },

  async listarMas(
    opciones: ListarOpciones & { antesDeId: number },
  ): Promise<NotificacionMia[]> {
    return this.listarMias(opciones);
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
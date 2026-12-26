import { API_ROUTES } from "@/constants/api";
import {
  contadorNotificacionesSchema,
  marcarLeidaRespSchema,
  notificacionMiaSchema,
  type MarcarLeidaResp,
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
  if (!Array.isArray(data)) {
    throw new Error("La respuesta de notificaciones no es un arreglo");
  }
  const resultado: NotificacionMia[] = [];
  for (const item of data) {
    const parsed = notificacionMiaSchema.safeParse(item);
    if (parsed.success) {
      resultado.push(parsed.data);
    } else if (process.env.NODE_ENV !== "production") {
      console.warn(
        "[notificaciones] ítem omitido",
        parsed.error.flatten(),
      );
    }
  }
  return resultado;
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

  async marcarLeida(id: number): Promise<MarcarLeidaResp> {
    const { data } = await api.patch<unknown>(
      API_ROUTES.notificacion.marcarLeida(id),
      {},
    );
    const parsed = marcarLeidaRespSchema.safeParse(data);
    if (parsed.success) {
      return parsed.data;
    }
    if (process.env.NODE_ENV !== "production") {
      console.warn("[notificaciones] respuesta marcarLeida no esperada", parsed.error.flatten());
    }
    return { idNotificacion: id, esLeida: true };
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
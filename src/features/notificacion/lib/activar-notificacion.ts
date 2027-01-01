import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { avisos } from "@/lib/avisos";

import type { NombreRol } from "@/constants/roles";
import { rutaDesdeNotificacion } from "@/features/notificacion/lib/ruta-notificacion";
import { ApiClientError, mensajeDesdeApi } from "@/lib/api-error";
import type { NotificacionMia } from "@/schemas/notificacion.schema";
import { notificacionService } from "@/services/notificacion.service";

export type ContextoActivarNotificacion = {
  rol: NombreRol;
  router: AppRouterInstance;
  ajustarNoLeidas: (delta: number) => void;
  sincronizarContador: () => void;
  marcarLeidaOptimista: (idNotificacion: number) => void;
  revertirLeidaOptimista: (idNotificacion: number) => void;
  onCerrarPanel?: () => void;
};

function esErrorRedOHttp(err: unknown): boolean {
  if (err instanceof ApiClientError) return true;
  if (err instanceof TypeError) return true;
  return false;
}

export async function activarNotificacion(
  notificacion: NotificacionMia,
  ctx: ContextoActivarNotificacion,
): Promise<void> {
  const destino = rutaDesdeNotificacion(notificacion, ctx.rol);
  const sinLeer = notificacion.esLeida !== true;

  if (sinLeer) {
    ctx.ajustarNoLeidas(-1);
    ctx.marcarLeidaOptimista(notificacion.idNotificacion);
  }

  ctx.onCerrarPanel?.();
  ctx.router.push(destino);

  if (sinLeer) {
    try {
      await notificacionService.marcarLeida(notificacion.idNotificacion);
    } catch (err) {
      if (!esErrorRedOHttp(err)) return;
      ctx.revertirLeidaOptimista(notificacion.idNotificacion);
      ctx.ajustarNoLeidas(1);
      void ctx.sincronizarContador();
      avisos.error(mensajeDesdeApi(err));
    }
  }
}
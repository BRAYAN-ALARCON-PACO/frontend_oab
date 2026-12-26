import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import toast from "react-hot-toast";

import type { NombreRol } from "@/constants/roles";
import { rutaDesdeNotificacion } from "@/features/notificacion/lib/ruta-notificacion";
import { mensajeDesdeApi } from "@/lib/api-error";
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
      ctx.revertirLeidaOptimista(notificacion.idNotificacion);
      ctx.ajustarNoLeidas(1);
      void ctx.sincronizarContador();
      toast.error(mensajeDesdeApi(err));
    }
  }
}
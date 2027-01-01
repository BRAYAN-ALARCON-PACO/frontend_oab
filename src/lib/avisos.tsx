import toast from "react-hot-toast";

import { mensajeDesdeApi } from "@/lib/api-error";

const DURACION = {
  exito: 3000,
  info: 4000,
  advertencia: 5000,
  error: 6000,
} as const;

type TipoAviso = keyof typeof DURACION;

function idEstable(tipo: TipoAviso, mensaje: string) {
  return `${tipo}:${mensaje}`;
}

const bordePorTipo: Record<TipoAviso, string> = {
  exito: "border-l-emerald-500",
  info: "border-l-celeste-500",
  advertencia: "border-l-amber-500",
  error: "border-l-destructive",
};

function claseToast(tipo: TipoAviso) {
  return `text-sm! bg-card! text-foreground! border! border-border! shadow-lg! border-l-4! ${bordePorTipo[tipo]}!`;
}

function mostrar(
  tipo: TipoAviso,
  mensaje: string,
  opts?: { reintentar?: () => void },
) {
  const id = idEstable(tipo, mensaje);
  const duration = DURACION[tipo];

  if (tipo === "error" && opts?.reintentar) {
    return toast.error(
      (t) => (
        <span className="flex flex-col gap-2">
          <span>{mensaje}</span>
          <button
            type="button"
            className="self-start rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-semibold"
            onClick={() => {
              toast.dismiss(t.id);
              opts.reintentar?.();
            }}
          >
            Reintentar
          </button>
        </span>
      ),
      { id, duration, className: claseToast(tipo) },
    );
  }

  if (tipo === "exito") {
    return toast.success(mensaje, { id, duration, className: claseToast(tipo) });
  }
  if (tipo === "advertencia") {
    return toast(mensaje, {
      id,
      duration,
      className: claseToast(tipo),
      icon: "⚠️",
    });
  }
  if (tipo === "info") {
    return toast(mensaje, {
      id,
      duration,
      className: claseToast(tipo),
      icon: "ℹ️",
    });
  }
  return toast.error(mensaje, { id, duration, className: claseToast(tipo) });
}

export const avisos = {
  exito: (msg: string) => mostrar("exito", msg),
  error: (errorOMensaje: unknown, opts?: { reintentar?: () => void }) => {
    const msg =
      typeof errorOMensaje === "string"
        ? errorOMensaje
        : mensajeDesdeApi(errorOMensaje);
    return mostrar("error", msg, opts);
  },
  advertencia: (msg: string) => mostrar("advertencia", msg),
  info: (msg: string) => mostrar("info", msg),
  promesa: <T,>(
    p: Promise<T>,
    mensajes: { cargando: string; exito: string; error?: string },
  ) =>
    toast.promise(
      p,
      {
        loading: mensajes.cargando,
        success: mensajes.exito,
        error: mensajes.error ?? "No se pudo completar la operación",
      },
      {
        className: claseToast("info"),
        success: { className: claseToast("exito"), duration: DURACION.exito },
        error: { className: claseToast("error"), duration: DURACION.error },
      },
    ),
};
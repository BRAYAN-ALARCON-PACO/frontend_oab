"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  fechaCortaAbsoluta,
  fechaExacta,
  fechaRelativa,
} from "@/features/notificacion/lib/fecha-relativa";
import {
  useAhoraMinuto,
  useClienteHidratado,
} from "@/features/notificacion/hooks/use-ahora-minuto";

type Props = {
  fecha: string;
  className?: string;
};

export function NotificacionFechaRelativa({ fecha, className }: Props) {
  const ahoraMs = useAhoraMinuto();
  const hidratado = useClienteHidratado();
  const texto = hidratado ? fechaRelativa(fecha, ahoraMs) : fechaCortaAbsoluta(fecha);
  const exacta = fechaExacta(fecha);
  const dateTime = fecha.trim().slice(0, 10);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <time dateTime={dateTime} className={className}>
          {texto}
        </time>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-xs text-xs">
        {exacta}
      </TooltipContent>
    </Tooltip>
  );
}
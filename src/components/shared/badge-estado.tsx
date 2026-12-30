import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type TipoBadgeEstado =
  | "usuario"
  | "contrasena"
  | "permiso"
  | "citacion"
  | "alerta"
  | "asistencia"
  | "informe";

type BadgeEstadoProps = {
  tipo: TipoBadgeEstado;
  valor: string | number | boolean;
  className?: string;
};

function etiquetaCitacion(estado: string): string {
  switch (estado) {
    case "PROGRAMADA":
      return "Programada";
    case "ASISTIO":
      return "Asistió";
    case "NO_ASISTIO":
      return "No asistió";
    case "CANCELADA":
      return "Cancelada";
    default:
      return estado.replaceAll("_", " ");
  }
}

function etiquetaAsistencia(estado: string): string {
  switch (estado.toUpperCase()) {
    case "PRESENTE":
      return "Presente";
    case "ATRASO":
      return "Atraso";
    case "FALTA":
      return "Falta";
    case "PERMISO":
      return "Permiso";
    default:
      return estado;
  }
}

function etiquetaInforme(estado: string): string {
  switch (estado.toUpperCase()) {
    case "EN_REVISION":
    case "REVISION":
      return "En revisión";
    case "APROBADO":
      return "Aprobado";
    case "RECHAZADO":
      return "Rechazado";
    default:
      return estado.replaceAll("_", " ");
  }
}

export function BadgeEstado({ tipo, valor, className }: BadgeEstadoProps) {
  if (tipo === "usuario") {
    const activo = valor === true || valor === "activo";
    return (
      <Badge variant={activo ? "success" : "muted"} className={className}>
        {activo ? "Activo" : "Inactivo"}
      </Badge>
    );
  }

  if (tipo === "contrasena") {
    const pendiente = valor === true || valor === "pendiente";
    return (
      <Badge variant={pendiente ? "warning" : "success"} className={className}>
        {pendiente ? "Cambio pendiente" : "Al día"}
      </Badge>
    );
  }

  if (tipo === "permiso") {
    const e = String(valor).toUpperCase();
    if (e === "PENDIENTE") {
      return (
        <Badge variant="warning" className={className}>
          Pendiente
        </Badge>
      );
    }
    if (e === "APROBADO") {
      return (
        <Badge variant="success" className={className}>
          Aprobado
        </Badge>
      );
    }
    if (e === "RECHAZADO") {
      return (
        <Badge variant="muted" className={className}>
          Rechazado
        </Badge>
      );
    }
    return (
      <Badge variant="default" className={className}>
        {String(valor)}
      </Badge>
    );
  }

  if (tipo === "citacion") {
    const e = String(valor);
    const variant =
      e === "PROGRAMADA"
        ? "default"
        : e === "ASISTIO"
          ? "success"
          : e === "NO_ASISTIO"
            ? "warning"
            : "muted";
    return (
      <Badge variant={variant} className={className}>
        {etiquetaCitacion(e)}
      </Badge>
    );
  }

  if (tipo === "alerta") {
    const nivel = Number(valor);
    const advertencia = nivel >= 3;
    return (
      <Badge
        variant={advertencia ? "warning" : "muted"}
        className={cn("tabular-nums", className)}
      >
        Nivel {nivel}
      </Badge>
    );
  }

  if (tipo === "asistencia") {
    const e = String(valor).toUpperCase();
    const variant =
      e === "PRESENTE"
        ? "success"
        : e === "ATRASO"
          ? "warning"
          : e === "PERMISO"
            ? "default"
            : "muted";
    return (
      <Badge variant={variant} className={className}>
        {etiquetaAsistencia(e)}
      </Badge>
    );
  }

  if (tipo === "informe") {
    const e = String(valor).toUpperCase();
    const variant =
      e === "APROBADO" ? "success" : e === "RECHAZADO" ? "muted" : "warning";
    return (
      <Badge variant={variant} className={className}>
        {etiquetaInforme(String(valor))}
      </Badge>
    );
  }

  return (
    <Badge variant="default" className={className}>
      {String(valor)}
    </Badge>
  );
}
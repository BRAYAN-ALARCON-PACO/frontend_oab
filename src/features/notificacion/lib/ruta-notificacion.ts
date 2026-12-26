import { ROLES, type NombreRol } from "@/constants/roles";
import type { NotificacionMia, TipoNotificacion } from "@/schemas/notificacion.schema";

function segmentoRol(rol: NombreRol): string {
  if (rol === ROLES.ADMINISTRADOR) return "admin";
  return rol;
}

function rutaTutorConEstudiante(
  idUsuarioEstudiante: number,
  tipo: TipoNotificacion,
): string {
  const base = `/tutor/${idUsuarioEstudiante}`;
  switch (tipo) {
    case "ALERTA":
      return `${base}`;
    case "CITACION":
      return `${base}/citaciones`;
    case "COMUNICADO":
      return `${base}/comunicados`;
    case "PERMISO":
      return `${base}/permisos`;
    case "ASISTENCIA":
      return `${base}/asistencia`;
    case "CALIFICACION":
      return `${base}/notas`;
    case "OBSERVACION":
      return `${base}/observaciones`;
    case "INFORME":
      return `${base}`;
    case "ANUNCIO":
      return "/tutor/notificaciones";
    case "SISTEMA":
    default:
      return "/tutor/notificaciones";
  }
}

function rutaPorRolEstudiante(tipo: TipoNotificacion): string {
  switch (tipo) {
    case "ALERTA":
      return "/estudiante/alertas";
    case "CITACION":
      return "/estudiante/citaciones";
    case "COMUNICADO":
      return "/estudiante/comunicados";
    case "ASISTENCIA":
      return "/estudiante/asistencia";
    case "OBSERVACION":
      return "/estudiante/observaciones";
    case "CALIFICACION":
      return "/estudiante/notas";
    case "INFORME":
      return "/estudiante/orientacion";
    case "ANUNCIO":
      return "/estudiante/dashboard";
    case "PERMISO":
      return "/estudiante/dashboard";
    case "SISTEMA":
    default:
      return "/estudiante/notificaciones";
  }
}

function rutaDocente(tipo: TipoNotificacion): string {
  switch (tipo) {
    case "ALERTA":
      return "/docente/alertas";
    case "CITACION":
      return "/docente/citaciones";
    case "COMUNICADO":
      return "/docente/comunicados";
    case "PERMISO":
      return "/docente/permisos";
    case "OBSERVACION":
      return "/docente/observaciones";
    case "ASISTENCIA":
    case "CALIFICACION":
      return "/docente/notas";
    case "INFORME":
      return "/docente/asesoria";
    case "ANUNCIO":
      return "/docente/dashboard";
    case "SISTEMA":
    default:
      return "/docente/notificaciones";
  }
}

function rutaPsicologo(tipo: TipoNotificacion): string {
  switch (tipo) {
    case "CITACION":
      return "/psicologo/citaciones";
    case "INFORME":
      return "/psicologo/orientacion";
    default:
      return "/psicologo/notificaciones";
  }
}

function rutaAdmin(tipo: TipoNotificacion): string {
  switch (tipo) {
    case "ANUNCIO":
      return "/admin/dashboard";
    case "PERMISO":
      return "/admin/permisos";
    case "CITACION":
      return "/admin/citaciones";
    default:
      return "/admin/notificaciones";
  }
}

function usaRefEnRuta(rol: NombreRol, tipo: TipoNotificacion): boolean {
  if (rol === ROLES.ESTUDIANTE) {
    return tipo === "ALERTA" || tipo === "CITACION" || tipo === "COMUNICADO";
  }
  if (rol === ROLES.TUTOR) {
    return tipo === "CITACION" || tipo === "COMUNICADO" || tipo === "PERMISO";
  }
  if (rol === ROLES.DOCENTE) {
    return (
      tipo === "ALERTA" ||
      tipo === "CITACION" ||
      tipo === "COMUNICADO" ||
      tipo === "PERMISO"
    );
  }
  if (rol === ROLES.ADMINISTRADOR) {
    return tipo === "PERMISO" || tipo === "CITACION";
  }
  if (rol === ROLES.PSICOLOGO) {
    return tipo === "CITACION" || tipo === "INFORME";
  }
  return false;
}

function adjuntarRef(
  path: string,
  idReferencia: number | null | undefined,
  conRef: boolean,
): string {
  if (!conRef || idReferencia == null || idReferencia <= 0) return path;
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}ref=${idReferencia}`;
}

export function paginaNotificacionesPorRol(rol: NombreRol): string {
  return `/${segmentoRol(rol)}/notificaciones`;
}

export function rutaDesdeNotificacion(
  notificacion: Pick<
    NotificacionMia,
    "tipo" | "idUsuarioEstudiante" | "idReferencia"
  >,
  rol: NombreRol,
): string {
  const tipo = notificacion.tipo;
  const idEst = notificacion.idUsuarioEstudiante;
  const idRef = notificacion.idReferencia;
  const conRef = usaRefEnRuta(rol, tipo);

  let path: string;

  if (rol === ROLES.TUTOR) {
    if (idEst != null) {
      path = rutaTutorConEstudiante(idEst, tipo);
    } else {
      path = paginaNotificacionesPorRol(rol);
    }
  } else if (rol === ROLES.ESTUDIANTE) {
    path = rutaPorRolEstudiante(tipo);
  } else if (rol === ROLES.DOCENTE) {
    path = rutaDocente(tipo);
  } else if (rol === ROLES.PSICOLOGO) {
    path = rutaPsicologo(tipo);
  } else if (rol === ROLES.ADMINISTRADOR) {
    path = rutaAdmin(tipo);
  } else {
    path = paginaNotificacionesPorRol(rol);
  }

  return adjuntarRef(path, idRef, conRef);
}
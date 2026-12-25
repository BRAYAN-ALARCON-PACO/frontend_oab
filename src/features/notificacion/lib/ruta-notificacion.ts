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
    case "INFORME":
      return "/psicologo/orientacion";
    default:
      return "/psicologo/notificaciones";
  }
}

function rutaAdmin(tipo: TipoNotificacion): string {
  if (tipo === "ANUNCIO") return "/admin/dashboard";
  return "/admin/notificaciones";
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

  if (rol === ROLES.TUTOR) {
    if (idEst != null) {
      return rutaTutorConEstudiante(idEst, tipo);
    }
    return paginaNotificacionesPorRol(rol);
  }

  if (rol === ROLES.ESTUDIANTE) {
    return rutaPorRolEstudiante(tipo);
  }

  if (rol === ROLES.DOCENTE) {
    return rutaDocente(tipo);
  }

  if (rol === ROLES.PSICOLOGO) {
    return rutaPsicologo(tipo);
  }

  if (rol === ROLES.ADMINISTRADOR) {
    return rutaAdmin(tipo);
  }

  return paginaNotificacionesPorRol(rol);
}
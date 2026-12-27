import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  Compass,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  Megaphone,
  MessageSquare,
  School,
  Sparkles,
  TriangleAlert,
  UserCircle,
  Users,
} from "lucide-react";

import { ROLES, type NombreRol } from "@/constants/roles";
import { puedeVer } from "@/features/admin/lib/cargos";
import { CARGOS } from "@/features/admin/lib/cargos";
import { SECCIONES_ADMIN } from "@/features/admin/lib/secciones";
import type { SeccionAdmin } from "@/features/admin/lib/secciones";
import { SECCIONES_ESTUDIANTE } from "@/features/estudiante/lib/secciones";
import type { EstudianteSupervisado } from "@/schemas/tutor.schema";
import type { UsuarioPublico } from "@/types/auth";

export type ItemNav = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export type GrupoNav = {
  id: string;
  label: string;
  icon?: LucideIcon;
  href?: string;
  items?: ItemNav[];
};

export type PieNav = {
  notificaciones: ItemNav;
  /** Href de la tarjeta de usuario en la cabecera del sidebar (no se lista en el pie). */
  perfil: ItemNav;
};

export type ContextoNav = {
  usuario: UsuarioPublico | null;
  estudianteActivo: EstudianteSupervisado | null;
  esAsesorVisible: boolean | null;
};

function item(
  href: string,
  label: string,
  icon: LucideIcon,
): ItemNav {
  return { href, label, icon };
}

const RUTAS_INDICE_EXACTAS = new Set([
  "/tutor",
  "/psicologo",
  "/admin/dashboard",
  "/estudiante/dashboard",
  "/docente/dashboard",
]);

export function esRutaActiva(href: string, pathname: string): boolean {
  if (RUTAS_INDICE_EXACTAS.has(href)) {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function grupoContieneRuta(grupo: GrupoNav, pathname: string): boolean {
  if (grupo.href) return esRutaActiva(grupo.href, pathname);
  return (grupo.items ?? []).some((i) => esRutaActiva(i.href, pathname));
}

function adminSeccionVisible(s: SeccionAdmin, usuario: UsuarioPublico | null) {
  if (s.href === "/admin/dashboard") return true;
  if (s.href === "/admin/notificaciones") return false;
  return puedeVer(s.cargos, usuario);
}

function adminItemFromSeccion(s: SeccionAdmin): ItemNav {
  return { href: s.href, label: s.label, icon: s.icon };
}

function se(href: string) {
  return SECCIONES_ESTUDIANTE.find((s) => s.href === href)!;
}

function navegacionEstudiante(): GrupoNav[] {
  return [
    {
      id: "inicio",
      label: "Inicio",
      icon: LayoutDashboard,
      href: "/estudiante/dashboard",
    },
    {
      id: "academico",
      label: "Académico",
      icon: ClipboardList,
      items: [
        item(se("/estudiante/notas").href, se("/estudiante/notas").label, se("/estudiante/notas").icon),
        item(se("/estudiante/asistencia").href, se("/estudiante/asistencia").label, CalendarCheck),
        item(se("/estudiante/horario").href, se("/estudiante/horario").label, CalendarDays),
        item(se("/estudiante/observaciones").href, se("/estudiante/observaciones").label, se("/estudiante/observaciones").icon),
      ],
    },
    {
      id: "seguimiento",
      label: "Seguimiento",
      icon: TriangleAlert,
      items: [
        item("/estudiante/alertas", "Alertas", TriangleAlert),
        item("/estudiante/citaciones", "Citaciones", CalendarClock),
        item("/estudiante/comunicados", "Comunicados", Megaphone),
      ],
    },
    {
      id: "orientacion",
      label: "Orientación vocacional",
      icon: Compass,
      href: "/estudiante/orientacion",
    },
  ];
}

function navegacionDocente(esAsesorVisible: boolean | null): GrupoNav[] {
  const seguimiento: ItemNav[] = [
    item("/docente/alertas", "Alertas", TriangleAlert),
    item("/docente/citaciones", "Citaciones", CalendarClock),
    item("/docente/permisos", "Permisos", FileCheck2),
    item("/docente/consejo", "Consejo", ClipboardList),
  ];
  if (esAsesorVisible === true) {
    seguimiento.push(item("/docente/asesoria", "Asesoría", Sparkles));
  }

  return [
    {
      id: "inicio",
      label: "Inicio",
      icon: LayoutDashboard,
      href: "/docente/dashboard",
    },
    {
      id: "mis-clases",
      label: "Mis clases",
      icon: School,
      items: [
        item("/docente/horario", "Horario", CalendarDays),
        item("/docente/cursos", "Mis cursos", BookOpen),
        item("/docente/observaciones", "Observaciones", MessageSquare),
        item("/docente/actividades", "Actividades", ListChecks),
        item("/docente/notas", "Notas", ClipboardList),
      ],
    },
    {
      id: "seguimiento",
      label: "Seguimiento",
      icon: TriangleAlert,
      items: seguimiento,
    },
    {
      id: "comunicacion",
      label: "Comunicación",
      icon: Megaphone,
      items: [item("/docente/comunicados", "Comunicados", Megaphone)],
    },
  ];
}

function navegacionTutor(estudiante: EstudianteSupervisado | null): GrupoNav[] {
  const grupos: GrupoNav[] = [
    {
      id: "inicio",
      label: "Inicio",
      icon: LayoutDashboard,
      href: "/tutor",
    },
    {
      id: "estudiantes",
      label: "Estudiantes a cargo",
      icon: GraduationCap,
      href: "/tutor/estudiantes",
    },
  ];

  if (estudiante) {
    const id = estudiante.idEstudiante;
    const base = `/tutor/${id}`;
    const nombre = [estudiante.paterno, estudiante.materno, estudiante.nombre]
      .filter(Boolean)
      .join(" ")
      .trim();
    grupos.push({
      id: "estudiante-activo",
      label: `Estudiante activo: ${nombre || "Estudiante"}`,
      icon: UserCircle,
      items: [
        item(base, "Resumen", LayoutDashboard),
        item(`${base}/notas`, "Notas", ClipboardList),
        item(`${base}/asistencia`, "Asistencia", CalendarCheck),
        item(`${base}/horario`, "Horario", CalendarDays),
        item(`${base}/citaciones`, "Citaciones", CalendarClock),
        item(`${base}/comunicados`, "Comunicados", Megaphone),
        item(`${base}/permisos`, "Permisos", FileCheck2),
        item(`${base}/observaciones`, "Observaciones", MessageSquare),
      ],
    });
  }

  return grupos;
}

function navegacionPsicologo(): GrupoNav[] {
  return [
    {
      id: "orientacion",
      label: "Orientación vocacional",
      icon: Compass,
      href: "/psicologo/orientacion",
    },
    {
      id: "citaciones",
      label: "Citaciones",
      icon: CalendarClock,
      href: "/psicologo/citaciones",
    },
  ];
}

function navegacionAdmin(usuario: UsuarioPublico | null): GrupoNav[] {
  const mapa = new Map(
    SECCIONES_ADMIN.filter((s) => adminSeccionVisible(s, usuario)).map((s) => [
      s.href,
      adminItemFromSeccion(s),
    ]),
  );

  const extraGestión: ItemNav[] = [];
  if (puedeVer([CARGOS.DIRECCION, CARGOS.SECRETARIA], usuario)) {
    extraGestión.push(
      item("/admin/orientacion", "Orientación", Compass),
      item("/admin/citaciones", "Citaciones", CalendarClock),
    );
  }

  const personaItems: ItemNav[] = [];
  const gestionItems: ItemNav[] = [];
  const comunicacionItems: ItemNav[] = [];
  const analisisItems: ItemNav[] = [];

  const push = (href: string, target: ItemNav[]) => {
    const m = mapa.get(href);
    if (m) target.push(m);
  };

  push("/admin/usuarios", personaItems);
  push("/admin/importacion", personaItems);
  push("/admin/roles", personaItems);

  push("/admin/academico", gestionItems);
  push("/admin/asistencia", gestionItems);
  push("/admin/supervision", gestionItems);
  push("/admin/consejo", gestionItems);
  const perm = mapa.get("/admin/permisos");
  if (perm) {
    gestionItems.push({ ...perm, icon: FileCheck2 });
  }
  gestionItems.push(...extraGestión);

  push("/admin/comunicacion", comunicacionItems);

  push("/admin/reportes", analisisItems);
  push("/admin/auditoria", analisisItems);

  const inicio = mapa.get("/admin/dashboard");

  const grupos: GrupoNav[] = [];
  if (inicio) {
    grupos.push({
      id: "inicio",
      label: inicio.label,
      icon: LayoutDashboard,
      href: inicio.href,
    });
  }
  if (personaItems.length) {
    grupos.push({
      id: "personas",
      label: "Personas",
      icon: Users,
      items: personaItems,
    });
  }
  if (gestionItems.length) {
    grupos.push({
      id: "gestion-escolar",
      label: "Gestión escolar",
      icon: BookOpen,
      items: gestionItems,
    });
  }
  if (comunicacionItems.length) {
    grupos.push({
      id: "comunicacion",
      label: "Comunicación",
      icon: MessageSquare,
      items: comunicacionItems,
    });
  }
  if (analisisItems.length) {
    grupos.push({
      id: "analisis",
      label: "Análisis",
      icon: BarChart3,
      items: analisisItems,
    });
  }

  return grupos;
}

export function construirNavegacion(
  rol: NombreRol,
  ctx: ContextoNav,
): GrupoNav[] {
  switch (rol) {
    case ROLES.ESTUDIANTE:
      return navegacionEstudiante();
    case ROLES.DOCENTE:
      return navegacionDocente(ctx.esAsesorVisible);
    case ROLES.TUTOR:
      return navegacionTutor(ctx.estudianteActivo);
    case ROLES.PSICOLOGO:
      return navegacionPsicologo();
    case ROLES.ADMINISTRADOR:
      return navegacionAdmin(ctx.usuario);
    default:
      return [];
  }
}

export function construirPie(rol: NombreRol): PieNav {
  const prefijo =
    rol === ROLES.ADMINISTRADOR
      ? "admin"
      : rol === ROLES.PSICOLOGO
        ? "psicologo"
        : rol;

  return {
    notificaciones: item(
      `/${prefijo}/notificaciones`,
      "Notificaciones",
      Bell,
    ),
    perfil: item(`/${prefijo}/perfil`, "Mi perfil", UserCircle),
  };
}

function recorrerEtiquetas(
  grupos: GrupoNav[],
  pie: PieNav,
  pathname: string,
): string | null {
  for (const g of grupos) {
    if (g.href && esRutaActiva(g.href, pathname)) return g.label;
    for (const i of g.items ?? []) {
      if (esRutaActiva(i.href, pathname)) return i.label;
    }
  }
  if (esRutaActiva(pie.notificaciones.href, pathname)) {
    return pie.notificaciones.label;
  }
  if (esRutaActiva(pie.perfil.href, pathname)) return pie.perfil.label;
  return null;
}

export function etiquetaDesdeRuta(
  pathname: string,
  rol: NombreRol,
  ctx: ContextoNav,
): string | null {
  const grupos = construirNavegacion(rol, ctx);
  const pie = construirPie(rol);
  return recorrerEtiquetas(grupos, pie, pathname);
}

export function idsGruposAbiertosPorRuta(
  grupos: GrupoNav[],
  pathname: string,
): string[] {
  return grupos
    .filter((g) => g.items && g.items.length > 0 && grupoContieneRuta(g, pathname))
    .map((g) => g.id);
}
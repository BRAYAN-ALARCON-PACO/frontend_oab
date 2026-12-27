import {
  construirNavegacion,
  construirPie,
  esRutaActiva,
  grupoContieneRuta,
  type ContextoNav,
} from "@/config/navegacion";
import { ROLES, type NombreRol } from "@/constants/roles";

export type Miga = {
  href?: string;
  label: string;
};

function raizPorRol(rol: NombreRol): Miga {
  switch (rol) {
    case ROLES.ADMINISTRADOR:
      return { href: "/admin/dashboard", label: "Inicio" };
    case ROLES.DOCENTE:
      return { href: "/docente/dashboard", label: "Inicio" };
    case ROLES.ESTUDIANTE:
      return { href: "/estudiante/dashboard", label: "Inicio" };
    case ROLES.TUTOR:
      return { href: "/tutor", label: "Inicio" };
    case ROLES.PSICOLOGO:
      return { href: "/psicologo/orientacion", label: "Inicio" };
    default:
      return { label: "Panel" };
  }
}

function etiquetaSegmento(
  segmento: string,
  dinamicas: Record<string, string>,
): string {
  return dinamicas[segmento] ?? segmento;
}

export function migasDesdeRuta(
  pathname: string,
  rol: NombreRol,
  ctx: ContextoNav,
  dinamicas: Record<string, string> = {},
): Miga[] {
  const raiz = raizPorRol(rol);
  if (pathname === raiz.href) {
    return [{ label: raiz.label }];
  }

  const grupos = construirNavegacion(rol, ctx);
  const pie = construirPie(rol);

  for (const g of grupos) {
    if (g.href && esRutaActiva(g.href, pathname)) {
      return [raiz, { label: g.label }];
    }
    for (const item of g.items ?? []) {
      if (esRutaActiva(item.href, pathname)) {
        return [
          raiz,
          { label: g.label },
          { href: item.href, label: item.label },
        ];
      }
    }
    if (g.items && grupoContieneRuta(g, pathname)) {
      const partes = pathname.split("/").filter(Boolean);
      const ultimo = partes[partes.length - 1] ?? "";
      return [
        raiz,
        { label: g.label },
        { label: etiquetaSegmento(ultimo, dinamicas) },
      ];
    }
  }

  if (esRutaActiva(pie.perfil.href, pathname)) {
    return [raiz, { label: pie.perfil.label }];
  }
  if (esRutaActiva(pie.notificaciones.href, pathname)) {
    return [raiz, { label: pie.notificaciones.label }];
  }

  const partes = pathname.split("/").filter(Boolean);
  const ultimo = partes[partes.length - 1];
  if (ultimo) {
    return [raiz, { label: etiquetaSegmento(ultimo, dinamicas) }];
  }
  return [raiz];
}
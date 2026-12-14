import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from "@/constants/auth";

const UNIDADES: Record<string, number> = {
  s: 1000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
};

function tiempoExpiracionMs(valor: string): number {
  const match = /^(\d+)([smhd])$/.exec(valor.trim());
  if (!match) {
    return 15 * 60 * 1000;
  }
  return Number(match[1]) * UNIDADES[match[2]];
}

const secure =
  process.env.NODE_ENV === "production" ||
  process.env.NEXT_PUBLIC_COOKIE_SECURE === "true";

export function opcionesCookieAccess() {
  const expira =
    process.env.NEXT_PUBLIC_JWT_ACCESS_EXPIRES_IN ??
    process.env.JWT_ACCESS_EXPIRES_IN ??
    "15m";
  return {
    name: ACCESS_TOKEN_COOKIE,
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: Math.floor(tiempoExpiracionMs(expira) / 1000),
  };
}

export function opcionesCookieRefresh() {
  const expira =
    process.env.NEXT_PUBLIC_JWT_REFRESH_EXPIRES_IN ??
    process.env.JWT_REFRESH_EXPIRES_IN ??
    "7d";
  return {
    name: REFRESH_TOKEN_COOKIE,
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: Math.floor(tiempoExpiracionMs(expira) / 1000),
  };
}

export function opcionesLimpiarCookie(nombre: string) {
  return {
    name: nombre,
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}
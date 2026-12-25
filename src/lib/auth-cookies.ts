import type { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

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

export function cookieSecure(): boolean {
  const explícito = process.env.COOKIE_SECURE?.trim();
  if (explícito !== undefined && explícito !== "") {
    return explícito === "true" || explícito === "1";
  }
  return process.env.NODE_ENV === "production";
}

function cookieDomain(): string | undefined {
  const domain = process.env.COOKIE_DOMAIN?.trim();
  return domain && domain.length > 0 ? domain : undefined;
}

export function opcionesCookieAccess(): ResponseCookie {
  const expira = process.env.JWT_ACCESS_EXPIRES_IN ?? "15m";
  return {
    name: ACCESS_TOKEN_COOKIE,
    value: "",
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "lax",
    path: "/",
    domain: cookieDomain(),
    maxAge: Math.floor(tiempoExpiracionMs(expira) / 1000),
  };
}

export function opcionesCookieRefresh(): ResponseCookie {
  const expira = process.env.JWT_REFRESH_EXPIRES_IN ?? "7d";
  return {
    name: REFRESH_TOKEN_COOKIE,
    value: "",
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "lax",
    path: "/api/auth",
    domain: cookieDomain(),
    maxAge: Math.floor(tiempoExpiracionMs(expira) / 1000),
  };
}

export function limpiarCookieAccess(): ResponseCookie {
  const base = opcionesCookieAccess();
  return { ...base, value: "", maxAge: 0 };
}

export function limpiarCookieRefresh(): ResponseCookie {
  const base = opcionesCookieRefresh();
  return { ...base, value: "", maxAge: 0 };
}
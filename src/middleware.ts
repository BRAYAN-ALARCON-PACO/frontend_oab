import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from "@/constants/auth";

const RUTAS_PRIVADAS = [
  "/admin",
  "/docente",
  "/estudiante",
  "/tutor",
  "/psicologo",
  "/cambiar-password",
] as const;

function esRutaPrivada(pathname: string) {
  return RUTAS_PRIVADAS.some(
    (base) => pathname === base || pathname.startsWith(`${base}/`),
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/_next")
  ) {
    return NextResponse.next();
  }

  if (!esRutaPrivada(pathname)) {
    return NextResponse.next();
  }

  const access = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  if (!access && !refresh) {
    const destino = request.nextUrl.clone();
    const nextRuta =
      request.nextUrl.pathname + request.nextUrl.search;
    destino.pathname = "/login";
    destino.search = "";
    if (pathname !== "/login") {
      destino.searchParams.set("next", nextRuta);
    }
    return NextResponse.redirect(destino);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/docente/:path*",
    "/estudiante/:path*",
    "/tutor/:path*",
    "/psicologo/:path*",
    "/cambiar-password",
  ],
};
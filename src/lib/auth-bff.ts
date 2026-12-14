import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { API_BASE_URL, API_ROUTES } from "@/constants/api";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from "@/constants/auth";
import type { AuthResponse } from "@/types";
import {
  opcionesCookieAccess,
  opcionesCookieRefresh,
  opcionesLimpiarCookie,
} from "@/lib/auth-cookies";
import { parsearCuerpoJson } from "@/lib/api-error";

function encabezadosUpstream(req: NextRequest): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const partes: string[] = [];
  const refresh = req.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  const access = req.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  if (refresh) partes.push(`${REFRESH_TOKEN_COOKIE}=${refresh}`);
  if (access) partes.push(`${ACCESS_TOKEN_COOKIE}=${access}`);
  if (partes.length > 0) {
    headers.Cookie = partes.join("; ");
  }
  if (access) {
    headers.Authorization = `Bearer ${access}`;
  }
  return headers;
}

function aplicarCookiesSesion(
  response: NextResponse,
  data: AuthResponse,
): NextResponse {
  response.cookies.set({
    ...opcionesCookieAccess(),
    value: data.accessToken,
  });
  response.cookies.set({
    ...opcionesCookieRefresh(),
    value: data.refreshToken,
  });
  return response;
}

export async function postAuthBff(
  req: NextRequest,
  rutaApi: string,
  body: unknown,
): Promise<NextResponse> {
  const headers = encabezadosUpstream(req);

  const upstream = await fetch(`${API_BASE_URL}${rutaApi}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body ?? {}),
    cache: "no-store",
  });

  const json = await parsearCuerpoJson<AuthResponse | { message?: string }>(
    upstream,
  );

  if (!upstream.ok) {
    return NextResponse.json(json ?? { message: "Error de autenticación" }, {
      status: upstream.status,
    });
  }

  const data = json as AuthResponse;
  const response = NextResponse.json(data, { status: upstream.status });
  if (data.accessToken && data.refreshToken) {
    aplicarCookiesSesion(response, data);
  }
  return response;
}

export async function getMeBff(req: NextRequest): Promise<NextResponse> {
  const headers = encabezadosUpstream(req);

  const upstream = await fetch(`${API_BASE_URL}${API_ROUTES.auth.me}`, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  const json = await parsearCuerpoJson(upstream);
  return NextResponse.json(json ?? {}, { status: upstream.status });
}

export function responseLogoutBff(): NextResponse {
  const response = NextResponse.json({ message: "Sesión cerrada" });
  response.cookies.set({
    ...opcionesLimpiarCookie(ACCESS_TOKEN_COOKIE),
    value: "",
  });
  response.cookies.set({
    ...opcionesLimpiarCookie(REFRESH_TOKEN_COOKIE),
    value: "",
  });
  return response;
}
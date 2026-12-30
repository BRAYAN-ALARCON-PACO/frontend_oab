import { NextRequest, NextResponse } from "next/server";

import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from "@/constants/auth";
import { parsearCuerpoError, parsearCuerpoJson } from "@/lib/api-error";
import { getApiBaseUrlServer } from "@/lib/api-url";
import {
  limpiarCookieAccess,
  limpiarCookieRefresh,
  opcionesCookieAccess,
  opcionesCookieRefresh,
} from "@/lib/auth-cookies";
import type { AuthResponse } from "@/types/auth";

type AuthJson = AuthResponse & { message?: string };

function ipCliente(request: NextRequest): string | undefined {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const primera = xff.split(",")[0]?.trim();
    if (primera) return primera;
  }
  const real = request.headers.get("x-real-ip");
  return real?.trim() || undefined;
}

function headersAlBackend(
  request: NextRequest,
  extra?: Record<string, string>,
): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...extra,
  };
  const ip = ipCliente(request);
  if (ip) {
    const cadena = request.headers.get("x-forwarded-for");
    headers["X-Forwarded-For"] = cadena ? `${cadena}, ${ip}` : ip;
  }
  return headers;
}

function cabeceraCookie(
  request: NextRequest,
  nombres: string[],
): string | undefined {
  const partes: string[] = [];
  for (const nombre of nombres) {
    const valor = request.cookies.get(nombre)?.value;
    if (valor) {
      partes.push(`${nombre}=${valor}`);
    }
  }
  return partes.length > 0 ? partes.join("; ") : undefined;
}

async function solicitudAuth(
  request: NextRequest,
  method: string,
  ruta: string,
  opciones?: {
    body?: unknown;
    cookieNames?: string[];
    bearer?: string;
  },
): Promise<Response> {
  const headers = headersAlBackend(request, {
    "Content-Type": "application/json",
  });
  const cookieHeader = opciones?.cookieNames
    ? cabeceraCookie(request, opciones.cookieNames)
    : undefined;
  if (cookieHeader) {
    headers.Cookie = cookieHeader;
  }
  if (opciones?.bearer) {
    headers.Authorization = `Bearer ${opciones.bearer}`;
  }

  const tieneBody = opciones?.body !== undefined;
  return fetch(`${getApiBaseUrlServer()}${ruta}`, {
    method,
    headers,
    body: tieneBody
      ? JSON.stringify(opciones.body)
      : method === "POST"
        ? "{}"
        : undefined,
    cache: "no-store",
  });
}

function fijarTokensEnRespuesta(
  response: NextResponse,
  json: AuthJson,
): void {
  if (json.accessToken) {
    response.cookies.set({
      ...opcionesCookieAccess(),
      value: json.accessToken,
    });
  }
  if (json.refreshToken) {
    response.cookies.set({
      ...opcionesCookieRefresh(),
      value: json.refreshToken,
    });
  }
}

function limpiarSesionCookies(response: NextResponse): void {
  response.cookies.set(limpiarCookieAccess());
  response.cookies.set(limpiarCookieRefresh());
}

async function responderDesdeBackend(
  request: NextRequest,
  backendRes: Response,
  opciones?: { limpiarSiOk?: boolean; fijarTokens?: boolean },
): Promise<NextResponse> {
  if (backendRes.ok) {
    const json = (await parsearCuerpoJson<AuthJson>(backendRes)) as AuthJson;
    const response = NextResponse.json(json, { status: backendRes.status });
    if (opciones?.fijarTokens) {
      fijarTokensEnRespuesta(response, json);
    }
    if (opciones?.limpiarSiOk) {
      limpiarSesionCookies(response);
    }
    return response;
  }

  const errorBody = await parsearCuerpoError(backendRes);
  return NextResponse.json(errorBody, { status: backendRes.status });
}

function bearerDesdeRequest(request: NextRequest): string | undefined {
  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  return request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
}

export async function manejarLogin(request: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Cuerpo de solicitud inválido" },
      { status: 400 },
    );
  }
  const backendRes = await solicitudAuth(request, "POST", "/auth/login", {
    body,
  });
  return responderDesdeBackend(request, backendRes, { fijarTokens: true });
}

export async function manejarRefresh(
  request: NextRequest,
): Promise<NextResponse> {
  if (!request.cookies.get(REFRESH_TOKEN_COOKIE)?.value) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 });
  }
  const backendRes = await solicitudAuth(request, "POST", "/auth/refresh", {
    cookieNames: [REFRESH_TOKEN_COOKIE],
  });
  return responderDesdeBackend(request, backendRes, { fijarTokens: true });
}

export async function manejarLogout(
  request: NextRequest,
): Promise<NextResponse> {
  const backendRes = await solicitudAuth(request, "POST", "/auth/logout", {
    cookieNames: [ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE],
    bearer: bearerDesdeRequest(request),
  });
  const response = await responderDesdeBackend(request, backendRes, {
    limpiarSiOk: true,
  });
  if (!backendRes.ok) {
    limpiarSesionCookies(response);
  }
  return response;
}

export async function manejarMe(request: NextRequest): Promise<NextResponse> {
  const token = bearerDesdeRequest(request);
  if (!token) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 });
  }
  const backendRes = await solicitudAuth(request, "GET", "/auth/me", {
    bearer: token,
    cookieNames: [ACCESS_TOKEN_COOKIE],
  });
  if (backendRes.ok) {
    const json = await parsearCuerpoJson(backendRes);
    return NextResponse.json(json, { status: 200 });
  }
  const errorBody = await parsearCuerpoError(backendRes);
  return NextResponse.json(errorBody, { status: backendRes.status });
}

export async function manejarChangePassword(
  request: NextRequest,
): Promise<NextResponse> {
  const token = bearerDesdeRequest(request);
  if (!token) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Cuerpo de solicitud inválido" },
      { status: 400 },
    );
  }
  const backendRes = await solicitudAuth(
    request,
    "POST",
    "/auth/change-password",
    {
      body,
      bearer: token,
      cookieNames: [ACCESS_TOKEN_COOKIE],
    },
  );
  if (backendRes.ok) {
    const json = await parsearCuerpoJson(backendRes);
    return NextResponse.json(json, { status: 200 });
  }
  const errorBody = await parsearCuerpoError(backendRes);
  return NextResponse.json(errorBody, { status: backendRes.status });
}

export async function manejarActualizarContacto(
  request: NextRequest,
): Promise<NextResponse> {
  const token = bearerDesdeRequest(request);
  if (!token) {
    return NextResponse.json({ message: "No autorizado" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Cuerpo de solicitud inválido" },
      { status: 400 },
    );
  }
  const backendRes = await solicitudAuth(request, "PATCH", "/auth/me/contacto", {
    body,
    bearer: token,
    cookieNames: [ACCESS_TOKEN_COOKIE],
  });
  if (backendRes.ok) {
    const json = await parsearCuerpoJson(backendRes);
    return NextResponse.json(json, { status: 200 });
  }
  const errorBody = await parsearCuerpoError(backendRes);
  return NextResponse.json(errorBody, { status: backendRes.status });
}
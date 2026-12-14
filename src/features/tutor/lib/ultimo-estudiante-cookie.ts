export const COOKIE_ULTIMO_ESTUDIANTE = "ultimo_estudiante";
export const COOKIE_ULTIMO_ESTUDIANTE_PATH = "/tutor";
export const COOKIE_ULTIMO_ESTUDIANTE_MAX_AGE = 90 * 24 * 60 * 60;

export function opcionesCookieUltimoEstudiante() {
  return {
    httpOnly: true,
    path: COOKIE_ULTIMO_ESTUDIANTE_PATH,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: COOKIE_ULTIMO_ESTUDIANTE_MAX_AGE,
  };
}
export const ACCESS_TOKEN_COOKIE = "accessToken";
export const REFRESH_TOKEN_COOKIE = "refreshToken";

export const PASSWORD_FUERTE =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/;

export const USERNAME_VALIDO = /^[A-Za-z0-9._]{4,50}$/;

export const CI_VALIDO = /^[0-9]{4,10}(-[0-9A-Za-z]{1,3})?$/;

export const ROL_NOMBRE_VALIDO = /^[A-Za-z0-9_-]{3,50}$/;

export const RUDE_VALIDO = /^[0-9]{6,20}$/;

export const TELEFONO_VALIDO = /^[0-9+\-\s]{6,20}$/;

export const MENSAJE_CAMBIO_PASSWORD_OBLIGATORIO =
  "Debe cambiar su contraseña antes de continuar";

export const MENSAJE_DEMASIADOS_INTENTOS =
  "Demasiados intentos. Espera un minuto y vuelve a intentar.";

export const MENSAJE_PASSWORD_ACTUALIZADA_LOGIN =
  "Contraseña actualizada. Ingresa con la nueva";

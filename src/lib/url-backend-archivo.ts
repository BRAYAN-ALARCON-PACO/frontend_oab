import { API_BASE_URL } from "@/constants/api";

/** Convierte rutas servidas por Nest (`/imagenes/...`) a URL absoluta en desarrollo/producción. */
export function urlBackendArchivo(ruta: string): string {
  const origen = API_BASE_URL.replace(/\/api(\/v1)?\/?$/, "");
  if (ruta.startsWith("http://") || ruta.startsWith("https://")) {
    return ruta;
  }
  return `${origen}${ruta.startsWith("/") ? ruta : `/${ruta}`}`;
}
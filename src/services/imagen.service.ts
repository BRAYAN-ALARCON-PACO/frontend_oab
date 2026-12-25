import { z } from "zod";

import { API_ROUTES } from "@/constants/api";
import { api } from "./api";

const respuestaEvidenciaSchema = z.object({
  urlEvidencia: z.string(),
  nombreArchivo: z.string(),
  mimeType: z.string(),
  tamanoBytes: z.number(),
});

const respuestaAnuncioSchema = z.object({
  urlImagen: z.string(),
  nombreArchivo: z.string(),
  mimeType: z.string(),
  tamanoBytes: z.number(),
});

export const IMAGEN_EVIDENCIA_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const IMAGEN_EVIDENCIA_MAX_BYTES = 5 * 1024 * 1024;

export function validarArchivoEvidencia(archivo: File): string | null {
  if (!IMAGEN_EVIDENCIA_MIME.includes(archivo.type as (typeof IMAGEN_EVIDENCIA_MIME)[number])) {
    return "Solo se permiten imágenes JPEG, PNG, WebP o GIF.";
  }
  if (archivo.size > IMAGEN_EVIDENCIA_MAX_BYTES) {
    return "La imagen no puede superar 5 MB.";
  }
  return null;
}

export const imagenService = {
  async subirEvidencia(archivo: File) {
    const formData = new FormData();
    formData.append("archivo", archivo);
    const { data } = await api.postFormData<unknown>(
      API_ROUTES.imagen.evidencia,
      formData,
    );
    return respuestaEvidenciaSchema.parse(data);
  },

  async subirAnuncio(archivo: File) {
    const formData = new FormData();
    formData.append("archivo", archivo);
    const { data } = await api.postFormData<unknown>(
      API_ROUTES.imagen.anuncio,
      formData,
    );
    return respuestaAnuncioSchema.parse(data);
  },
};
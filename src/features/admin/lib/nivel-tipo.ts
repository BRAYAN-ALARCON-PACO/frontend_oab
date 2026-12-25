export type TipoNivelEscolar = "primaria" | "secundaria" | "otro";

export function tipoDeNivelNombre(nombre: string): TipoNivelEscolar {
  const n = nombre.toLowerCase();
  if (n.includes("primaria")) return "primaria";
  if (n.includes("secundaria")) return "secundaria";
  return "otro";
}

export const ETIQUETA_TIPO_NIVEL: Record<TipoNivelEscolar, string> = {
  primaria: "Primaria",
  secundaria: "Secundaria",
  otro: "Otros niveles",
};
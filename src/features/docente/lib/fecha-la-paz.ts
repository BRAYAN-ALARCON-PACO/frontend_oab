const ZONA = "America/La_Paz";

/** YYYY-MM-DD en calendario de La Paz. */
export function fechaHoyLaPaz(fechaReferencia = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(fechaReferencia);
}

/** Primer y último día del mes calendario actual en La Paz. */
export function rangoMesActualLaPaz(fechaReferencia = new Date()): {
  desde: string;
  hasta: string;
} {
  const ymd = fechaHoyLaPaz(fechaReferencia);
  const [y, m] = ymd.split("-");
  const year = Number(y);
  const month = Number(m);
  const ultimoDia = new Date(year, month, 0).getDate();
  return {
    desde: `${y}-${m}-01`,
    hasta: `${y}-${m}-${String(ultimoDia).padStart(2, "0")}`,
  };
}
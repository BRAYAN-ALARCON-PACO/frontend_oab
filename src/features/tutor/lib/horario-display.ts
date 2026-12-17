export function formatearRangoHora(horaIni: string, horaFin: string) {
  const ini = horaIni.slice(0, 5);
  const fin = horaFin.slice(0, 5);
  return `${ini} - ${fin}`;
}

export function nombreDocenteCorto(docente: {
  nombre: string;
  paterno: string;
  materno: string;
}) {
  return [docente.nombre, docente.paterno].filter(Boolean).join(" ");
}

const ORDEN_DIAS = [
  "lunes",
  "martes",
  "miercoles",
  "miércoles",
  "jueves",
  "viernes",
  "sabado",
  "sábado",
];

export function indiceDiaSemana(nombreDia: string) {
  const key = nombreDia.trim().toLowerCase();
  const idx = ORDEN_DIAS.indexOf(key);
  if (idx >= 0) return idx > 4 ? 5 : idx;
  return 99;
}